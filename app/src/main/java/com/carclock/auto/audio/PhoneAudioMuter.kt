package com.carclock.auto.audio

import android.content.Context
import android.content.SharedPreferences
import android.media.AudioAttributes
import android.media.AudioDeviceInfo
import android.media.AudioManager
import android.media.AudioPlaybackConfiguration
import android.os.Build
import android.os.Handler
import android.os.Looper
import android.os.SystemClock
import androidx.annotation.RequiresApi
import com.carclock.auto.AppLog

/**
 * Smart, capture-safe phone speaker muter for `AudioPlaybackCapture` sessions.
 *
 * Key safety guarantees so media players are NEVER accidentally silenced:
 * 1. Never mutes `STREAM_MUSIC` until non-silent PCM is actually confirmed flowing through
 *    `CarAudioStreamer` ([setAudibleStreaming]).
 * 2. Never mutes `STREAM_MUSIC` while audio is routed to an external output (Bluetooth A2DP / BLE
 *    Audio / wired headphones / USB audio), since zeroing `STREAM_MUSIC` would mute Bluetooth car
 *    audio too.
 * 3. Automatically unmutes if an app declares `allowedCapturePolicy != ALLOW_CAPTURE_BY_ALL`, OR
 *    if a media player is actively playing while capture receives silence ([setCaptureBlockedBySilentMedia]).
 * 4. Self-healing guard: if muting `STREAM_MUSIC` immediately causes captured PCM to drop to
 *    silence while media is still playing, it restores volume and disables muting for the session.
 */
class PhoneAudioMuter(
    private val context: Context,
    private val isMediaActivelyPlaying: () -> Boolean = { false },
) {

    private val audioManager = context.getSystemService(AudioManager::class.java)
    private val prefs = prefs(context)
    private val main = Handler(Looper.getMainLooper())

    private var sessionActive = false
    private var audibleStreaming = false
    private var appBlocksCapture = false
    private var silentMediaBlocked = false
    private var muteBrokeCapture = false
    private var lastMutedAtMs = 0L

    private val playbackCallback by lazy {
        @RequiresApi(Build.VERSION_CODES.Q)
        object : AudioManager.AudioPlaybackCallback() {
            override fun onPlaybackConfigChanged(configs: List<AudioPlaybackConfiguration>) {
                appBlocksCapture = configs.any { blocksPlaybackCapture(it.audioAttributes) }
                evaluateMuteState()
            }
        }
    }

    private val remuteRunnable = Runnable {
        evaluateMuteState()
    }

    /** Enables or disables phone muting for an AAP audio session. Main thread. */
    fun setMuted(active: Boolean) {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.Q) return
        if (active == sessionActive) {
            if (!active) restoreVolume(audioManager, prefs, logRestore = true)
            return
        }
        sessionActive = active
        if (active) {
            muteBrokeCapture = false
            silentMediaBlocked = false
            audibleStreaming = false
            runCatching { audioManager.registerAudioPlaybackCallback(playbackCallback, main) }
            val configs = runCatching { audioManager.activePlaybackConfigurations }.getOrDefault(emptyList())
            appBlocksCapture = configs.any { blocksPlaybackCapture(it.audioAttributes) }
            // Do NOT mute immediately before non-silent PCM is confirmed flowing.
            evaluateMuteState()
        } else {
            runCatching { audioManager.unregisterAudioPlaybackCallback(playbackCallback) }
            main.removeCallbacks(remuteRunnable)
            audibleStreaming = false
            appBlocksCapture = false
            silentMediaBlocked = false
            muteBrokeCapture = false
            restoreVolume(audioManager, prefs, logRestore = true)
        }
    }

    /** Called when [CarAudioStreamer] transitions between receiving audible PCM and silence. Main thread. */
    fun setAudibleStreaming(audible: Boolean) {
        if (!sessionActive) return
        val wasAudible = audibleStreaming
        audibleStreaming = audible
        if (audible) {
            silentMediaBlocked = false
            main.removeCallbacks(remuteRunnable)
            evaluateMuteState()
        } else {
            // Self-healing guard: if muting phone volume immediately silenced capture while media
            // is still playing (e.g., Pixel offload/fast track or player checking STREAM_MUSIC == 0),
            // restore volume and stop muting for this session.
            val sinceMute = SystemClock.elapsedRealtime() - lastMutedAtMs
            if (wasAudible && prefs.contains(KEY_SAVED_VOLUME) && sinceMute in 0..MUTE_SILENCE_GUARD_MS && isMediaActivelyPlaying()) {
                muteBrokeCapture = true
                AppLog.w("Car audio: muting phone volume silenced capture — restoring phone volume for this session")
                restoreVolume(audioManager, prefs, logRestore = true)
            } else {
                main.removeCallbacks(remuteRunnable)
                main.postDelayed(remuteRunnable, UNMUTE_ON_SILENCE_DELAY_MS)
            }
        }
    }

    /**
     * Called when an external media player reports `isPlaying == true` while playback capture reads
     * only digital silence (manifest `allowAudioPlaybackCapture="false"` or DRM/offload).
     */
    fun setCaptureBlockedBySilentMedia(blocked: Boolean) {
        if (!sessionActive || silentMediaBlocked == blocked) return
        silentMediaBlocked = blocked
        if (blocked) {
            AppLog.i("Car audio: active media player blocks playback capture — keeping phone/BT audio unmuted")
        }
        evaluateMuteState()
    }

    /** Re-evaluates mute state (e.g., after the user toggles the phone-mute setting). Main thread. */
    fun refreshPolicy() {
        evaluateMuteState()
    }

    private fun evaluateMuteState() {
        if (!sessionActive) return
        val userEnabled = isMuteSpeakerEnabled(context)
        val externalOutput = isExternalMediaRouteActive(audioManager)
        val shouldMute = shouldMutePhoneSpeaker(
            sessionActive = sessionActive,
            userEnabled = userEnabled,
            audibleStreaming = audibleStreaming,
            appBlocksCapture = appBlocksCapture,
            silentMediaBlocked = silentMediaBlocked,
            muteBrokeCapture = muteBrokeCapture,
            externalOutputActive = externalOutput,
        )
        if (shouldMute) {
            mutePhone()
        } else {
            restoreVolume(audioManager, prefs, logRestore = false)
        }
    }

    private fun mutePhone() {
        if (prefs.contains(KEY_SAVED_VOLUME)) return
        val current = runCatching { audioManager.getStreamVolume(AudioManager.STREAM_MUSIC) }.getOrNull() ?: return
        if (current == 0) return
        // Persist synchronously before muting so a process crash still recovers the user's volume.
        prefs.edit().putInt(KEY_SAVED_VOLUME, current).commit()
        runCatching { audioManager.setStreamVolume(AudioManager.STREAM_MUSIC, 0, 0) }
            .onSuccess {
                lastMutedAtMs = SystemClock.elapsedRealtime()
                AppLog.i("Car audio: muted phone speaker while streaming to car (saved volume $current)")
            }
            .onFailure { e ->
                prefs.edit().remove(KEY_SAVED_VOLUME).apply()
                AppLog.w("Car audio: unable to mute phone speaker (${e.message})")
            }
    }

    companion object {
        private const val PREFS_NAME = "carclock_audio_mute"
        private const val KEY_SAVED_VOLUME = "saved_music_volume"
        private const val KEY_MUTE_ENABLED = "mute_phone_speaker_enabled"
        private const val MUTE_SILENCE_GUARD_MS = 2_000L
        private const val UNMUTE_ON_SILENCE_DELAY_MS = 1_500L

        private val CAPTURABLE_USAGES = setOf(
            AudioAttributes.USAGE_MEDIA,
            AudioAttributes.USAGE_GAME,
            AudioAttributes.USAGE_UNKNOWN,
        )

        private val EXTERNAL_MEDIA_DEVICE_TYPES = setOf(
            AudioDeviceInfo.TYPE_BLUETOOTH_A2DP,
            AudioDeviceInfo.TYPE_WIRED_HEADSET,
            AudioDeviceInfo.TYPE_WIRED_HEADPHONES,
            AudioDeviceInfo.TYPE_USB_HEADSET,
            AudioDeviceInfo.TYPE_USB_DEVICE,
            AudioDeviceInfo.TYPE_LINE_ANALOG,
            AudioDeviceInfo.TYPE_LINE_DIGITAL,
            AudioDeviceInfo.TYPE_AUX_LINE,
        )

        /** Pure decision helper for unit testing and deterministic mute policy. */
        internal fun shouldMutePhoneSpeaker(
            sessionActive: Boolean,
            userEnabled: Boolean,
            audibleStreaming: Boolean,
            appBlocksCapture: Boolean,
            silentMediaBlocked: Boolean,
            muteBrokeCapture: Boolean,
            externalOutputActive: Boolean,
        ): Boolean =
            sessionActive &&
                userEnabled &&
                audibleStreaming &&
                !appBlocksCapture &&
                !silentMediaBlocked &&
                !muteBrokeCapture &&
                !externalOutputActive

        @RequiresApi(Build.VERSION_CODES.Q)
        internal fun blocksPlaybackCapture(attrs: AudioAttributes): Boolean =
            attrs.usage in CAPTURABLE_USAGES &&
                attrs.allowedCapturePolicy != AudioAttributes.ALLOW_CAPTURE_BY_ALL

        /** Returns true when Android media output is routed to Bluetooth A2DP / BLE / wired audio. */
        fun isExternalMediaRouteActive(am: AudioManager?): Boolean {
            if (am == null) return false
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
                val mediaAttrs = AudioAttributes.Builder()
                    .setUsage(AudioAttributes.USAGE_MEDIA)
                    .setContentType(AudioAttributes.CONTENT_TYPE_MUSIC)
                    .build()
                val routed = runCatching { am.getAudioDevicesForAttributes(mediaAttrs) }.getOrNull()
                if (!routed.isNullOrEmpty()) {
                    return routed.any { isExternalDeviceType(it.type) }
                }
            }
            val outputs = runCatching { am.getDevices(AudioManager.GET_DEVICES_OUTPUTS) }.getOrNull()
            return outputs?.any { isExternalDeviceType(it.type) } == true
        }

        private fun isExternalDeviceType(type: Int): Boolean {
            if (type in EXTERNAL_MEDIA_DEVICE_TYPES) return true
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S &&
                (type == AudioDeviceInfo.TYPE_BLE_HEADSET || type == AudioDeviceInfo.TYPE_BLE_SPEAKER)
            ) {
                return true
            }
            return false
        }

        fun isMuteSpeakerEnabled(context: Context): Boolean =
            prefs(context).getBoolean(KEY_MUTE_ENABLED, true)

        fun setMuteSpeakerEnabled(context: Context, enabled: Boolean) {
            prefs(context).edit().putBoolean(KEY_MUTE_ENABLED, enabled).apply()
        }

        /** Restores phone media volume if an earlier session crashed while muted. */
        fun recover(context: Context) {
            val am = context.getSystemService(AudioManager::class.java) ?: return
            restoreVolume(am, prefs(context), logRestore = true)
        }

        private fun prefs(context: Context): SharedPreferences =
            context.applicationContext.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)

        private fun restoreVolume(am: AudioManager, prefs: SharedPreferences, logRestore: Boolean): Boolean {
            if (!prefs.contains(KEY_SAVED_VOLUME)) return false
            val saved = prefs.getInt(KEY_SAVED_VOLUME, 0)
            prefs.edit().remove(KEY_SAVED_VOLUME).apply()
            return runCatching {
                // Respect the user if they already raised the phone volume manually.
                if (am.getStreamVolume(AudioManager.STREAM_MUSIC) != 0) return@runCatching false
                am.setStreamVolume(AudioManager.STREAM_MUSIC, saved, 0)
                if (logRestore) AppLog.i("Car audio: restored phone speaker volume ($saved)")
                true
            }.getOrDefault(false)
        }
    }
}
