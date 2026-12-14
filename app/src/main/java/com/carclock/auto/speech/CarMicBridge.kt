package com.carclock.auto.speech

/**
 * Live bridge connecting an active AAP [net.prototux.aare.aap.channels.MicrophoneChannel]
 * from [com.carclock.auto.car.CarClockSession] to [GeminiNanoSpeechEngine] so in-car voice
 * dictation streams directly from the car's cabin microphone.
 */
object CarMicBridge {
    interface CarMicProvider {
        val sampleRate: Int
        fun openMic(onOpened: (Boolean) -> Unit, onData: (ByteArray, Int, Int) -> Unit)
        fun closeMic()
    }

    @Volatile
    private var provider: CarMicProvider? = null

    val isAvailable: Boolean get() = provider != null

    fun attach(carMic: CarMicProvider) {
        provider = carMic
    }

    fun detach(carMic: CarMicProvider) {
        if (provider === carMic) provider = null
    }

    internal fun current(): CarMicProvider? = provider
}
