package com.carclock.auto.audio

import aap_protobuf.service.control.message.AudioFocusNotificationOuterClass.AudioFocusNotification
import aap_protobuf.service.control.message.AudioFocusRequestTypeOuterClass.AudioFocusRequestType
import aap_protobuf.service.control.message.AudioFocusStateTypeOuterClass.AudioFocusStateType
import net.prototux.aare.aap.Priority

/**
 * Manages AAP media audio focus negotiation with the car head unit, including bounded retries
 * for head units that drop early focus requests or require a release+gain rearm.
 */
class CarAudioFocus(
    private val sendRequest: (AudioFocusRequestType, Int) -> Unit,
    private val scheduler: Scheduler,
    private val clockMs: () -> Long,
    private val onLog: (String) -> Unit = {},
) {
    interface Scheduler {
        fun postDelayed(delayMs: Long, task: Runnable)
        fun cancel(task: Runnable)
    }

    @Volatile
    var mediaGranted: Boolean = false
        private set

    private val lock = Any()
    private var mediaWanted = false
    private var retryAttempts = 0
    private var closed = false

    private val retryTask = Runnable { onRetryTimer() }

    /**
     * Asks the head unit for full media focus ([playing] = true) or releases it ([playing] = false).
     * Releases are sent at [Priority.AUDIO] so they never overtake a queued `STOP` or trailing PCM.
     */
    fun requestMedia(playing: Boolean) {
        synchronized(lock) {
            if (closed) return
            mediaWanted = playing
            scheduler.cancel(retryTask)
            if (playing) {
                retryAttempts = 0
                sendRequest(AudioFocusRequestType.AUDIO_FOCUS_GAIN, Priority.CONTROL)
                if (!mediaGranted) {
                    scheduler.postDelayed(RETRY_DELAY_MS, retryTask)
                }
            } else {
                retryAttempts = 0
                sendRequest(AudioFocusRequestType.AUDIO_FOCUS_RELEASE, Priority.AUDIO)
            }
        }
    }

    /** Handles an incoming [AudioFocusNotification] from the car head unit. */
    fun onAudioFocus(notification: AudioFocusNotification) {
        val state = notification.focusState
        val allowed = isMediaAllowed(state, unsolicited = notification.unsolicited)
        synchronized(lock) {
            mediaGranted = allowed
            scheduler.cancel(retryTask)
            if (allowed) {
                retryAttempts = 0
            }
        }
        val stateName = state.name.removePrefix("AUDIO_FOCUS_STATE_")
        val origin = if (notification.unsolicited) "car says" else "car answered"
        onLog("Audio focus: $origin $stateName (media=${if (allowed) "granted" else "paused"})")
    }

    fun close() {
        synchronized(lock) {
            closed = true
            mediaWanted = false
            mediaGranted = false
            scheduler.cancel(retryTask)
        }
    }

    private fun onRetryTimer() {
        synchronized(lock) {
            if (closed || !mediaWanted || mediaGranted) return
            retryAttempts++
            when {
                retryAttempts <= MAX_PLAIN_RETRIES -> {
                    onLog("Audio focus: retrying GAIN ($retryAttempts/$MAX_PLAIN_RETRIES)")
                    sendRequest(AudioFocusRequestType.AUDIO_FOCUS_GAIN, Priority.AUDIO)
                    scheduler.postDelayed(RETRY_DELAY_MS, retryTask)
                }

                retryAttempts == MAX_PLAIN_RETRIES + 1 -> {
                    onLog("Audio focus: rearming with RELEASE + GAIN")
                    sendRequest(AudioFocusRequestType.AUDIO_FOCUS_RELEASE, Priority.AUDIO)
                    sendRequest(AudioFocusRequestType.AUDIO_FOCUS_GAIN, Priority.AUDIO)
                    scheduler.postDelayed(RETRY_DELAY_MS, retryTask)
                }

                else -> {
                    onLog("Audio focus: head unit did not answer after $retryAttempts attempts")
                }
            }
        }
    }

    companion object {
        const val RETRY_DELAY_MS = 600L
        const val MAX_PLAIN_RETRIES = 2

        /** Whether a head unit's [AudioFocusStateType] allows our media channel to play. */
        fun isMediaAllowed(state: AudioFocusStateType, unsolicited: Boolean = false): Boolean = when (state) {
            AudioFocusStateType.AUDIO_FOCUS_STATE_GAIN,
            AudioFocusStateType.AUDIO_FOCUS_STATE_GAIN_MEDIA_ONLY,
            AudioFocusStateType.AUDIO_FOCUS_STATE_LOSS_TRANSIENT_CAN_DUCK,
            -> true

            AudioFocusStateType.AUDIO_FOCUS_STATE_GAIN_TRANSIENT -> !unsolicited
            else -> false
        }
    }
}
