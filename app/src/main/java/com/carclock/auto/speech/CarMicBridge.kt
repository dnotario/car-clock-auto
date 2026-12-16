package com.carclock.auto.speech

import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow

/**
 * Live bridge connecting an active AAP [net.prototux.aare.aap.channels.MicrophoneChannel]
 * from [com.carclock.auto.car.CarClockSession] to [GeminiNanoSpeechEngine] so in-car voice
 * dictation streams directly from the car's cabin microphone, with live diagnostics for Settings.
 */
object CarMicBridge {
    interface CarMicProvider {
        val sampleRate: Int
        val channelCount: Int get() = 1
        val bitsPerSample: Int get() = 16
        val lastResponseStatus: Int? get() = null
        fun openMic(onOpened: (Boolean) -> Unit, onData: (ByteArray, Int, Int) -> Unit)
        fun closeMic()
    }

    data class Diagnostics(
        val attached: Boolean = false,
        val sampleRate: Int = 0,
        val channelCount: Int = 0,
        val bitsPerSample: Int = 0,
        val testing: Boolean = false,
        val lastSummary: String = "Car mic not connected",
        val lastHealthy: Boolean = false,
    )

    @Volatile
    private var provider: CarMicProvider? = null

    private val _diagnostics = MutableStateFlow(Diagnostics())
    val diagnostics: StateFlow<Diagnostics> = _diagnostics.asStateFlow()

    val isAvailable: Boolean get() = provider != null

    fun attach(carMic: CarMicProvider) {
        provider = carMic
        val chLabel = if (carMic.channelCount == 2) "stereo" else "mono"
        _diagnostics.value = Diagnostics(
            attached = true,
            sampleRate = carMic.sampleRate,
            channelCount = carMic.channelCount,
            bitsPerSample = carMic.bitsPerSample,
            testing = false,
            lastSummary = "Car mic ready (${carMic.sampleRate} Hz $chLabel ${carMic.bitsPerSample}-bit)",
            lastHealthy = true,
        )
    }

    fun detach(carMic: CarMicProvider) {
        if (provider === carMic) {
            provider = null
            _diagnostics.value = Diagnostics()
        }
    }

    fun updateDiagnostics(summary: String, healthy: Boolean, testing: Boolean = false) {
        val cur = _diagnostics.value
        _diagnostics.value = cur.copy(
            testing = testing,
            lastSummary = summary,
            lastHealthy = healthy,
        )
    }

    internal fun current(): CarMicProvider? = provider
}
