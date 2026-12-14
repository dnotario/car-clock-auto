package com.carclock.auto.speech

import android.Manifest
import android.annotation.SuppressLint
import android.content.Context
import android.content.pm.PackageManager
import android.media.AudioFormat
import android.media.AudioRecord
import android.media.MediaRecorder
import androidx.core.content.ContextCompat
import com.carclock.auto.AppLog
import java.io.ByteArrayOutputStream
import java.util.concurrent.atomic.AtomicBoolean
import java.util.concurrent.atomic.AtomicReference

/**
 * Bridges an active AAP [net.prototux.aare.aap.channels.MicrophoneChannel] (car's built-in mic)
 * to [VoiceRecorder] without coupling UI directly to the AAP session.
 */
object CarMicBridge {

    interface CarMicProvider {
        val sampleRate: Int
        fun openMic(onOpened: (Boolean) -> Unit, onData: (ByteArray, Int, Int) -> Unit)
        fun closeMic()
    }

    private val providerRef = AtomicReference<CarMicProvider?>(null)

    val hasCarMic: Boolean
        get() = providerRef.get() != null

    fun attach(provider: CarMicProvider) {
        providerRef.set(provider)
    }

    fun detach(provider: CarMicProvider) {
        providerRef.compareAndSet(provider, null)
    }

    internal fun current(): CarMicProvider? = providerRef.get()
}

/**
 * Records a short voice utterance (up to 15 seconds, with automatic end-of-speech silence stop)
 * into a 16 kHz mono 16-bit WAV byte array ready for local Gemma audio inference.
 *
 * Uses the car's AAP microphone via [CarMicBridge] when connected, falling back automatically
 * to the phone's `VOICE_RECOGNITION` [AudioRecord] when previewing or when a head unit has no mic.
 */
class VoiceRecorder {

    data class CaptureResult(
        val wavBytes: ByteArray,
        val durationMs: Long,
        val sourceLabel: String,
    )

    private val recording = AtomicBoolean(false)
    private var worker: Thread? = null

    fun isRecording(): Boolean = recording.get()

    /** Starts recording asynchronously; call [finishEarly] to stop and emit captured audio immediately. */
    fun start(
        context: Context,
        onLevel: (Float) -> Unit,
        onStarted: (sourceLabel: String) -> Unit,
        onComplete: (CaptureResult) -> Unit,
        onError: (String) -> Unit,
    ) {
        if (!recording.compareAndSet(false, true)) return
        val appCtx = context.applicationContext
        val carMic = CarMicBridge.current()

        if (carMic != null) {
            recordFromCarMic(carMic, onLevel, onStarted, onComplete, onError)
        } else {
            recordFromPhoneMic(appCtx, onLevel, onStarted, onComplete, onError)
        }
    }

    /** Stops recording cleanly and finishes with the audio captured so far. */
    fun finishEarly() {
        recording.set(false)
    }

    /** Cancels recording without invoking [onComplete]. */
    fun cancel() {
        recording.set(false)
        worker?.interrupt()
        worker = null
    }

    private fun recordFromCarMic(
        carMic: CarMicBridge.CarMicProvider,
        onLevel: (Float) -> Unit,
        onStarted: (String) -> Unit,
        onComplete: (CaptureResult) -> Unit,
        onError: (String) -> Unit,
    ) {
        val pcmOut = ByteArrayOutputStream()
        val opened = AtomicBoolean(false)
        val openFailed = AtomicBoolean(false)
        val startedAtMs = System.currentTimeMillis()
        var speechDetected = false
        var lastSpeechMs = startedAtMs
        val rate = if (carMic.sampleRate > 0) carMic.sampleRate else WavEncoder.TARGET_SAMPLE_RATE

        carMic.openMic(
            onOpened = { ok ->
                if (ok) {
                    opened.set(true)
                    onStarted("Car Microphone (${rate / 1000} kHz)")
                } else {
                    openFailed.set(true)
                    recording.set(false)
                }
            },
            onData = { data, offset, length ->
                if (!recording.get()) return@openMic
                synchronized(pcmOut) {
                    pcmOut.write(data, offset, length)
                }
                val level = WavEncoder.computeNormalizedLevel(data, offset, length)
                onLevel(level)
                val now = System.currentTimeMillis()
                if (level >= SPEECH_LEVEL_THRESHOLD) {
                    speechDetected = true
                    lastSpeechMs = now
                } else if (speechDetected && now - lastSpeechMs >= SILENCE_AUTO_STOP_MS) {
                    recording.set(false)
                }
            },
        )

        worker = Thread({
            try {
                val openDeadline = System.currentTimeMillis() + 2_500L
                while (recording.get() && !opened.get() && !openFailed.get() && System.currentTimeMillis() < openDeadline) {
                    Thread.sleep(30)
                }
                if (openFailed.get() || !opened.get()) {
                    carMic.closeMic()
                    recording.set(false)
                    onError("Car microphone did not open")
                    return@Thread
                }

                val maxEnd = System.currentTimeMillis() + MAX_RECORD_MS
                while (recording.get() && System.currentTimeMillis() < maxEnd) {
                    Thread.sleep(50)
                }
                recording.set(false)
                carMic.closeMic()

                val raw = synchronized(pcmOut) { pcmOut.toByteArray() }
                emitWavResult(raw, rate, "Car Microphone", onComplete, onError)
            } catch (_: InterruptedException) {
                carMic.closeMic()
                recording.set(false)
            } catch (e: Exception) {
                carMic.closeMic()
                recording.set(false)
                onError("Car mic error: ${e.message}")
            }
        }, "carclock-car-mic-rec").apply {
            isDaemon = true
            start()
        }
    }

    @SuppressLint("MissingPermission")
    private fun recordFromPhoneMic(
        context: Context,
        onLevel: (Float) -> Unit,
        onStarted: (String) -> Unit,
        onComplete: (CaptureResult) -> Unit,
        onError: (String) -> Unit,
    ) {
        if (ContextCompat.checkSelfPermission(context, Manifest.permission.RECORD_AUDIO) !=
            PackageManager.PERMISSION_GRANTED
        ) {
            recording.set(false)
            onError("Grant Audio permission in CarClock Auto to dictate replies")
            return
        }

        worker = Thread({
            val sampleRate = WavEncoder.TARGET_SAMPLE_RATE
            val minBuf = AudioRecord.getMinBufferSize(
                sampleRate,
                AudioFormat.CHANNEL_IN_MONO,
                AudioFormat.ENCODING_PCM_16BIT,
            )
            val bufSize = maxOf(minBuf, sampleRate / 5 * 2) // >= 200ms
            var record: AudioRecord? = null
            try {
                record = AudioRecord(
                    MediaRecorder.AudioSource.VOICE_RECOGNITION,
                    sampleRate,
                    AudioFormat.CHANNEL_IN_MONO,
                    AudioFormat.ENCODING_PCM_16BIT,
                    bufSize,
                )
                if (record.state != AudioRecord.STATE_INITIALIZED) {
                    recording.set(false)
                    onError("Phone microphone unavailable")
                    return@Thread
                }
                record.startRecording()
                onStarted("Phone Microphone (16 kHz)")

                val pcmOut = ByteArrayOutputStream()
                val chunk = ByteArray(1600) // 50ms at 16 kHz mono 16-bit
                val startedAt = System.currentTimeMillis()
                var speechDetected = false
                var lastSpeechMs = startedAt

                while (recording.get() && System.currentTimeMillis() - startedAt < MAX_RECORD_MS) {
                    val n = record.read(chunk, 0, chunk.size)
                    if (n > 0) {
                        pcmOut.write(chunk, 0, n)
                        val level = WavEncoder.computeNormalizedLevel(chunk, 0, n)
                        onLevel(level)
                        val now = System.currentTimeMillis()
                        if (level >= SPEECH_LEVEL_THRESHOLD) {
                            speechDetected = true
                            lastSpeechMs = now
                        } else if (speechDetected && now - lastSpeechMs >= SILENCE_AUTO_STOP_MS) {
                            break
                        }
                    } else if (n < 0) {
                        break
                    }
                }
                recording.set(false)
                emitWavResult(pcmOut.toByteArray(), sampleRate, "Phone Microphone", onComplete, onError)
            } catch (_: InterruptedException) {
                recording.set(false)
            } catch (e: Exception) {
                recording.set(false)
                AppLog.w("Phone mic recording error: ${e.message}", e)
                onError("Microphone error: ${e.message}")
            } finally {
                runCatching { record?.stop() }
                runCatching { record?.release() }
            }
        }, "carclock-phone-mic-rec").apply {
            isDaemon = true
            start()
        }
    }

    private fun emitWavResult(
        rawPcm: ByteArray,
        inputSampleRate: Int,
        sourceLabel: String,
        onComplete: (CaptureResult) -> Unit,
        onError: (String) -> Unit,
    ) {
        if (rawPcm.size < MIN_PCM_BYTES) {
            onError("No speech captured — try speaking closer to the mic")
            return
        }
        val normalized = WavEncoder.resampleMonoPcm16(rawPcm, inputSampleRate, WavEncoder.TARGET_SAMPLE_RATE)
        val durationMs = (normalized.size.toLong() * 1_000L) / (WavEncoder.TARGET_SAMPLE_RATE * 2L)
        val wav = WavEncoder.encodePcm16ToWav(normalized, WavEncoder.TARGET_SAMPLE_RATE, WavEncoder.TARGET_CHANNELS)
        onComplete(CaptureResult(wavBytes = wav, durationMs = durationMs, sourceLabel = sourceLabel))
    }

    companion object {
        private const val MAX_RECORD_MS = 15_000L
        private const val SILENCE_AUTO_STOP_MS = 2_000L
        private const val SPEECH_LEVEL_THRESHOLD = 0.08f
        private const val MIN_PCM_BYTES = 3_200 // 100ms at 16 kHz mono 16-bit
    }
}
