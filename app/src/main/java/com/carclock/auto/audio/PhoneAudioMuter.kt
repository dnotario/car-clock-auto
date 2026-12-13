package com.carclock.auto.audio

import android.content.Context
import android.content.SharedPreferences
import android.media.AudioAttributes
import android.media.AudioManager
import android.media.AudioPlaybackConfiguration
import android.os.Build
import android.os.Handler
import android.os.Looper
import androidx.annotation.RequiresApi
import com.carclock.auto.AppLog

/**
 * Mutes the phone's `STREAM_MUSIC` speaker while `AudioPlaybackCapture` streams a copy of
 * media audio to the car head unit, and restores the saved volume when projection ends.
 *
 * `AudioPlaybackCapture` taps audio *before* phone stream volume is applied, so setting phone
 * media volume to 0 silences the phone speaker while leaving the car's audio at full level.
 * If an active app explicitly blocks playback capture (`allowedCapturePolicy != ALLOW_CAPTURE_BY_ALL`),
 * phone volume is temporarily restored so that app remains audible.
 */
class PhoneAudioMuter(context: Context) {

    private val audioManager = context.getSystemService(AudioManager::class.java)
    private val prefs = prefs(context)
    private val main = Handler(Looper.getMainLooper())

    private var active = false
    private var temporarilyUnmuted = false

    private val playbackCallback by lazy {
        @RequiresApi(Build.VERSION_CODES.Q)
        object : AudioManager.AudioPlaybackCallback() {
            override fun onPlaybackConfigChanged(configs: List<AudioPlaybackConfiguration>) {
                onConfigsUpdated(configs)
            }
        }
    }

    private val remuteRunnable = Runnable {
        if (active && temporarilyUnmuted) {
            temporarilyUnmuted = false
            mutePhone()
        }
    }

    /** Enables or disables phone media speaker muting. Must be called on the main thread. */
    fun setMuted(muted: Boolean) {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.Q) return
        if (muted == active) {
            if (!muted) restoreVolume(audioManager, prefs, logRestore = true)
            return
        }
        active = muted
        if (muted) {
            runCatching { audioManager.registerAudioPlaybackCallback(playbackCallback, main) }
            val configs = runCatching { audioManager.activePlaybackConfigurations }.getOrDefault(emptyList())
            onConfigsUpdated(configs)
        } else {
            runCatching { audioManager.unregisterAudioPlaybackCallback(playbackCallback) }
            main.removeCallbacks(remuteRunnable)
            temporarilyUnmuted = false
            restoreVolume(audioManager, prefs, logRestore = true)
        }
    }

    @RequiresApi(Build.VERSION_CODES.Q)
    private fun onConfigsUpdated(configs: List<AudioPlaybackConfiguration>) {
        if (!active) return
        if (configs.any { blocksPlaybackCapture(it.audioAttributes) }) {
            main.removeCallbacks(remuteRunnable)
            if (!temporarilyUnmuted) {
                temporarilyUnmuted = true
                if (restoreVolume(audioManager, prefs, logRestore = false)) {
                    AppLog.i("Car audio: app blocks playback capture, temporarily restoring phone volume")
                }
            }
        } else if (temporarilyUnmuted) {
            main.removeCallbacks(remuteRunnable)
            main.postDelayed(remuteRunnable, REMUTE_DELAY_MS)
        } else {
            mutePhone()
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
        private const val REMUTE_DELAY_MS = 1_500L

        private val CAPTURABLE_USAGES = setOf(
            AudioAttributes.USAGE_MEDIA,
            AudioAttributes.USAGE_GAME,
            AudioAttributes.USAGE_UNKNOWN,
        )

        @RequiresApi(Build.VERSION_CODES.Q)
        internal fun blocksPlaybackCapture(attrs: AudioAttributes): Boolean =
            attrs.usage in CAPTURABLE_USAGES &&
                attrs.allowedCapturePolicy != AudioAttributes.ALLOW_CAPTURE_BY_ALL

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
