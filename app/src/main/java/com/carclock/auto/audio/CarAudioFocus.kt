package com.carclock.auto.audio

import aap_protobuf.service.control.message.AudioFocusNotificationOuterClass.AudioFocusNotification
import aap_protobuf.service.control.message.AudioFocusRequestTypeOuterClass.AudioFocusRequestType
import aap_protobuf.service.control.message.AudioFocusStateTypeOuterClass.AudioFocusStateType
import net.prototux.aare.aap.Priority

/**
 * Manages AAP media audio focus negotiation with the car head unit, including:
 * - Bounded retries for head units that drop early focus requests,
 * - `RELEASE + GAIN` rearming when recovering from a lost/refused state,
 * - Refusal retry when a head unit temporarily answers a pending `GAIN` with `LOSS`,
 * - Callbacks for unsolicited focus losses and grants so the session can pause/resume media.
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

    @Volatile
    var lastState: AudioFocusStateType = AudioFocusStateType.AUDIO_FOCUS_STATE_LOSS
        private set

    private val lock = Any()
    private var mediaWanted = false
    private var voiceSessionActive = false
    private var awaitingAnswer = false
    private var rearmReleasePending = false
    private var retryAttempts = 0
    private var refusalRetries = 0
    private var closed = false

    private val retryTask = Runnable { onRetryTimer() }

    /**
     * Signals an AAP voice recognition session so head units that mute native FM/media and open
     * their cabin microphone ADC only during transient focus receive `AUDIO_FOCUS_GAIN_TRANSIENT`,
     * and releases focus on close if media playback is not active.
     */
    fun requestVoiceSession(active: Boolean) {
        synchronized(lock) {
            if (closed) return
            if (active) {
                if (voiceSessionActive) return
                voiceSessionActive = true
                onLog("Audio focus: requesting GAIN_TRANSIENT for car voice session")
                sendRequest(AudioFocusRequestType.AUDIO_FOCUS_GAIN_TRANSIENT, Priority.CONTROL)
            } else {
                if (!voiceSessionActive) return
                voiceSessionActive = false
                if (!mediaWanted) {
                    onLog("Audio focus: releasing transient voice focus")
                    sendRequest(AudioFocusRequestType.AUDIO_FOCUS_RELEASE, Priority.AUDIO)
                }
            }
        }
    }

    /**
     * Asks the head unit for full media focus ([playing] = true) or releases it ([playing] = false).
     *
     * When [forceRearm] is true (e.g. user explicitly tapped Play after a prior focus loss or
     * refusal), sends `RELEASE` followed by `GAIN` so head units that ignore duplicate `GAIN`
     * requests switch their audio source cleanly.
     */
    fun requestMedia(playing: Boolean, forceRearm: Boolean = false) {
        synchronized(lock) {
            if (closed) return
            mediaWanted = playing
            scheduler.cancel(retryTask)
            if (playing) {
                retryAttempts = 0
                refusalRetries = 0
                awaitingAnswer = true
                if (forceRearm && !mediaGranted) {
                    rearmReleasePending = true
                    onLog("Audio focus: requesting RELEASE + GAIN (rearm)")
                    sendRequest(AudioFocusRequestType.AUDIO_FOCUS_RELEASE, Priority.AUDIO)
                    sendRequest(AudioFocusRequestType.AUDIO_FOCUS_GAIN, Priority.AUDIO)
                } else {
                    rearmReleasePending = false
                    sendRequest(AudioFocusRequestType.AUDIO_FOCUS_GAIN, Priority.CONTROL)
                }
                if (!mediaGranted) {
                    scheduler.postDelayed(RETRY_DELAY_MS, retryTask)
                }
            } else {
                retryAttempts = 0
                refusalRetries = 0
                awaitingAnswer = false
                rearmReleasePending = false
                if (!voiceSessionActive) {
                    sendRequest(AudioFocusRequestType.AUDIO_FOCUS_RELEASE, Priority.AUDIO)
                }
            }
        }
    }

    /** Handles an incoming [AudioFocusNotification] from the car head unit. */
    fun onAudioFocus(notification: AudioFocusNotification) {
        val state = notification.focusState
        val allowed = isMediaAllowed(state, unsolicited = notification.unsolicited)
        var retryingRefusal = false
        synchronized(lock) {
            lastState = state
            // Some head units echo a LOSS in reply to the RELEASE half of a RELEASE+GAIN rearm.
            if (rearmReleasePending && !notification.unsolicited && state == AudioFocusStateType.AUDIO_FOCUS_STATE_LOSS) {
                rearmReleasePending = false
                // Keep awaitingAnswer = true and keep the retry timer running for the paired GAIN.
                return@synchronized
            }
            rearmReleasePending = false

            val refusedOurRequest = !notification.unsolicited &&
                mediaWanted &&
                awaitingAnswer &&
                state == AudioFocusStateType.AUDIO_FOCUS_STATE_LOSS

            mediaGranted = allowed
            scheduler.cancel(retryTask)
            if (allowed) {
                awaitingAnswer = false
                retryAttempts = 0
                refusalRetries = 0
            } else if (refusedOurRequest && refusalRetries < MAX_REFUSAL_RETRIES) {
                refusalRetries++
                retryingRefusal = true
                scheduler.postDelayed(REFUSAL_RETRY_DELAY_MS, retryTask)
            } else {
                awaitingAnswer = false
            }
        }
        val stateName = state.name.removePrefix("AUDIO_FOCUS_STATE_")
        val origin = if (notification.unsolicited) "car says" else "car answered"
        onLog(
            "Audio focus: $origin $stateName (media=${if (allowed) "granted" else "paused"})" +
                if (retryingRefusal) " — retrying shortly ($refusalRetries/$MAX_REFUSAL_RETRIES)" else "",
        )
    }

    fun close() {
        synchronized(lock) {
            closed = true
            mediaWanted = false
            voiceSessionActive = false
            mediaGranted = false
            awaitingAnswer = false
            rearmReleasePending = false
            scheduler.cancel(retryTask)
        }
    }

    private fun onRetryTimer() {
        synchronized(lock) {
            if (closed || !mediaWanted || mediaGranted) return
            retryAttempts++
            when {
                retryAttempts <= MAX_PLAIN_RETRIES -> {
                    awaitingAnswer = true
                    rearmReleasePending = false
                    onLog("Audio focus: retrying GAIN ($retryAttempts/$MAX_PLAIN_RETRIES)")
                    sendRequest(AudioFocusRequestType.AUDIO_FOCUS_GAIN, Priority.AUDIO)
                    scheduler.postDelayed(RETRY_DELAY_MS, retryTask)
                }

                retryAttempts == MAX_PLAIN_RETRIES + 1 -> {
                    awaitingAnswer = true
                    rearmReleasePending = true
                    onLog("Audio focus: rearming with RELEASE + GAIN")
                    sendRequest(AudioFocusRequestType.AUDIO_FOCUS_RELEASE, Priority.AUDIO)
                    sendRequest(AudioFocusRequestType.AUDIO_FOCUS_GAIN, Priority.AUDIO)
                    scheduler.postDelayed(RETRY_DELAY_MS, retryTask)
                }

                else -> {
                    awaitingAnswer = false
                    rearmReleasePending = false
                    onLog("Audio focus: head unit did not grant focus after $retryAttempts attempts")
                }
            }
        }
    }

    companion object {
        const val RETRY_DELAY_MS = 600L
        const val REFUSAL_RETRY_DELAY_MS = 900L
        const val MAX_PLAIN_RETRIES = 2
        const val MAX_REFUSAL_RETRIES = 2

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
