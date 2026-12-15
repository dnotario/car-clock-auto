package com.carclock.auto.audio

import android.content.Context
import android.content.SharedPreferences
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow

/**
 * Selects how CarClock Auto routes media audio to the car speakers while projecting.
 *
 * - [USB_AAP]: Captures playback via Android's `AudioPlaybackCapture` (`MediaProjection`) and
 *   streams 48 kHz PCM directly over the Android Auto USB/Wi-Fi AAP audio channel.
 * - [BLUETOOTH]: Leaves media audio on Android's normal Bluetooth A2DP route to the car head unit,
 *   never disconnects car A2DP, never requests AAP media audio focus, and never mutes `STREAM_MUSIC`.
 *   Works with every media app including Spotify and DRM/offload apps that opt out of
 *   `AudioPlaybackCapture`.
 */
enum class CarAudioOutputMode(
    val prefValue: String,
    val label: String,
    val shortLabel: String,
) {
    USB_AAP("usb_aap", "USB Audio", "USB"),
    BLUETOOTH("bluetooth", "Bluetooth", "BT"),
    ;

    companion object {
        fun fromPrefValue(value: String?): CarAudioOutputMode =
            entries.firstOrNull { it.prefValue == value } ?: USB_AAP
    }
}

/**
 * Persisted audio output preference and pure routing policy helpers shared by
 * [com.carclock.auto.car.CarClockSession], [com.carclock.auto.service.ProjectionService],
 * [CarBluetoothMediaManager], Cielo Settings, and the phone companion UI.
 */
object CarAudioRoutingPrefs {
    private const val PREFS_NAME = "carclock_audio_routing"
    private const val KEY_OUTPUT_MODE = "audio_output_mode"

    private val _outputMode = MutableStateFlow(CarAudioOutputMode.USB_AAP)
    val outputMode: StateFlow<CarAudioOutputMode> = _outputMode.asStateFlow()

    fun getOutputMode(context: Context): CarAudioOutputMode {
        val persisted = CarAudioOutputMode.fromPrefValue(prefs(context).getString(KEY_OUTPUT_MODE, null))
        if (_outputMode.value != persisted) {
            _outputMode.value = persisted
        }
        return persisted
    }

    fun setOutputMode(context: Context, mode: CarAudioOutputMode) {
        prefs(context).edit().putString(KEY_OUTPUT_MODE, mode.prefValue).apply()
        _outputMode.value = mode
    }

    /** Whether `CarClockSession` should start `AudioPlaybackCapture` + `CarAudioStreamer`. */
    fun shouldRunUsbAudioCapture(mode: CarAudioOutputMode): Boolean =
        mode == CarAudioOutputMode.USB_AAP

    /** Whether `CarBluetoothMediaManager` may suppress car Bluetooth A2DP during projection. */
    fun shouldSuppressCarBluetoothA2dp(mode: CarAudioOutputMode, stopBtMediaEnabled: Boolean): Boolean =
        mode == CarAudioOutputMode.USB_AAP && stopBtMediaEnabled

    /** Whether the foreground service notification should offer the 1-tap `Enable Car Audio` action. */
    fun shouldShowCaptureNotificationAction(
        mode: CarAudioOutputMode,
        connected: Boolean,
        audioCaptureAuthorized: Boolean,
    ): Boolean = mode == CarAudioOutputMode.USB_AAP && connected && !audioCaptureAuthorized

    /**
     * Whether an unsolicited AAP `AUDIO_FOCUS_STATE_LOSS*` from the head unit should pause phone media.
     * In [CarAudioOutputMode.BLUETOOTH], the car stereo switches to its own Bluetooth A2DP input and
     * legitimately revokes AAP media focus — pausing phone media would pause Bluetooth playback itself.
     */
    fun shouldPauseMediaOnUnsolicitedAapFocusLoss(mode: CarAudioOutputMode): Boolean =
        mode == CarAudioOutputMode.USB_AAP

    private fun prefs(context: Context): SharedPreferences =
        context.applicationContext.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
}
