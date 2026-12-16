package com.carclock.auto.speech

import android.Manifest
import android.content.Context
import android.content.Intent
import android.content.SharedPreferences
import android.content.pm.PackageManager
import android.media.AudioFormat
import android.os.Build
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.os.ParcelFileDescriptor
import android.os.SystemClock
import android.speech.RecognitionListener
import android.speech.RecognizerIntent
import android.speech.SpeechRecognizer as AndroidSpeechRecognizer
import androidx.core.content.ContextCompat
import androidx.core.content.pm.PackageInfoCompat
import com.carclock.auto.AppLog
import com.carclock.auto.audio.CarAudioFocusCoordinator
import com.google.mlkit.genai.common.DownloadStatus
import com.google.mlkit.genai.common.FeatureStatus
import com.google.mlkit.genai.common.audio.AudioSource
import com.google.mlkit.genai.prompt.Generation
import com.google.mlkit.genai.prompt.GenerativeModel
import com.google.mlkit.genai.prompt.TextPart
import com.google.mlkit.genai.prompt.generateContentRequest
import com.google.mlkit.genai.speechrecognition.SpeechRecognition
import com.google.mlkit.genai.speechrecognition.SpeechRecognizer
import com.google.mlkit.genai.speechrecognition.SpeechRecognizerOptions
import com.google.mlkit.genai.speechrecognition.SpeechRecognizerResponse
import com.google.mlkit.genai.speechrecognition.speechRecognizerOptions
import com.google.mlkit.genai.speechrecognition.speechRecognizerRequest
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.Job
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import kotlinx.coroutines.suspendCancellableCoroutine
import kotlinx.coroutines.sync.Mutex
import kotlinx.coroutines.sync.withLock
import java.io.OutputStream
import java.util.ArrayDeque
import java.util.Locale
import java.util.concurrent.ArrayBlockingQueue
import java.util.concurrent.TimeUnit
import java.util.concurrent.atomic.AtomicBoolean
import java.util.concurrent.atomic.AtomicInteger
import java.util.concurrent.atomic.AtomicLong
import java.util.concurrent.atomic.AtomicReference
import kotlin.coroutines.resume
import kotlin.math.roundToInt

/**
 * Rambler-style on-device speech recognition & cleanup pipeline powered by Google's
 * **ML Kit GenAI APIs (via Speech Recognition & Synthesis + Android AICore)** with
 * automatic Android platform speech fallback:
 *
 * 1. **Streaming Transcription**:
 *    - Prefers `com.google.mlkit:genai-speech-recognition` `MODE_ADVANCED` (Gemini Nano
 *      high-accuracy multilingual streaming ASR via `com.google.android.tts` + AICore).
 *    - Falls back to ML Kit `MODE_BASIC` (on-device dictation via `com.google.android.tts`,
 *      with normalized BCP-47 locale matching so Android 14+ Regional Preferences extensions
 *      like `-u-fw-mon` do not break `checkStatus()`).
 *    - Falls back automatically to Android's built-in [AndroidSpeechRecognizer] (preferring
 *      on-device recognition on Android 12+ and supporting car-mic `EXTRA_AUDIO_SOURCE`
 *      streaming on Android 13+) when ML Kit Speech Recognition is unavailable on the device
 *      (for example when `com.google.android.tts` is outdated/revoked or on devices without
 *      ML Kit ASR rollout).
 *
 * 2. **Local LLM Cleanup (`com.google.mlkit:genai-prompt` on Android AICore)**:
 *    - Runs independently of which ASR engine produced the raw transcript so devices with
 *      Android AICore installed still get local Gemini Nano filler-word & punctuation polish.
 */
object GeminiNanoSpeechEngine {

    enum class EnginePhase {
        UNCHECKED,
        PREPARING,
        READY,
        UNAVAILABLE,
        ERROR,
    }

    enum class SpeechMode(val label: String, val shortLabel: String) {
        ADVANCED("Gemini Nano (MODE_ADVANCED)", "Gemini Nano ASR"),
        BASIC("On-Device Basic (MODE_BASIC)", "Basic ASR"),
        ANDROID_ON_DEVICE("Android On-Device Speech", "Android On-Device"),
        ANDROID_PLATFORM("Android SpeechRecognizer", "Android Speech"),
        NONE("Unavailable", "ASR Unavailable"),
    }

    /** User-selectable microphone source for voice assistant, replies, and search. */
    enum class MicSourcePreference(
        val id: String,
        val label: String,
        val shortLabel: String,
        val description: String,
    ) {
        AUTO(
            id = "auto",
            label = "Auto (Car → Phone)",
            shortLabel = "Auto",
            description = "Uses the car cabin mic when connected and automatically falls back to the phone mic if the car mic fails or sends no audio.",
        ),
        PHONE_ONLY(
            id = "phone",
            label = "Phone Mic",
            shortLabel = "Phone",
            description = "Always uses the phone's built-in microphone (recommended if your car head unit does not stream mic audio).",
        ),
        CAR_ONLY(
            id = "car",
            label = "Car Mic",
            shortLabel = "Car",
            description = "Always uses the car cabin microphone when connected (shows exact car mic diagnostics on failure without falling back).",
        ),
        ;

        companion object {
            fun fromId(id: String?): MicSourcePreference =
                entries.firstOrNull { it.id.equals(id, ignoreCase = true) } ?: AUTO
        }
    }

    data class EngineStatus(
        val phase: EnginePhase = EnginePhase.UNCHECKED,
        val speechMode: SpeechMode = SpeechMode.NONE,
        val cleanupAvailable: Boolean = false,
        val detail: String = "Checking Speech Recognition & Android AICore…",
        val diagnostic: String = "",
        val downloadBytes: Long = 0L,
    )

    data class DictationResult(
        val rawText: String,
        val text: String,
        val engineLabel: String,
        val cleanedByGeminiNano: Boolean,
        val latencyMs: Long,
        val alternatives: List<String> = emptyList(),
    )

    internal data class CarMicSessionStats(
        val opened: Boolean? = null,
        val responseStatus: Int? = null,
        val packetsReceived: Int = 0,
        val bytesReceived: Long = 0L,
        val nonZeroPackets: Int = 0,
        val peakRms: Float = 0f,
        val pipeWriteErrors: Int = 0,
        val droppedQueuePackets: Int = 0,
        val speechDetected: Boolean = false,
    )

    private data class DictationAttemptResult(
        val transcript: String,
        val error: String?,
        val carMicStats: CarMicSessionStats? = null,
        val alternatives: List<String> = emptyList(),
    )

    private data class ModeProbeResult(
        val ready: Boolean,
        val summary: String,
    )

    /**
     * Pure leading-silence gate with rolling pre-roll buffer to prevent ML Kit GenAI
     * `MODE_ADVANCED` (`AudioSource.fromPfd`) from aborting with `ERROR_TYPE_INVALID_REQUEST`
     * when a live car microphone stream begins with >600 ms of silence before the driver speaks.
     */
    internal class LeadingSilenceGate(
        private val onsetRmsThreshold: Float = CAR_MIC_ONSET_RMS_THRESHOLD,
        private val maxPreRollBytes: Int = CAR_MIC_PRE_ROLL_BYTES,
    ) {
        private val preRoll = ArrayDeque<ByteArray>()
        private var preRollBytes = 0
        var opened: Boolean = false
            private set

        fun offer(pcm16k: ByteArray, rms: Float): List<ByteArray> {
            if (pcm16k.isEmpty()) return emptyList()
            if (opened) return listOf(pcm16k)
            if (rms >= onsetRmsThreshold) {
                opened = true
                val out = ArrayList<ByteArray>(preRoll.size + 1)
                while (preRoll.isNotEmpty()) {
                    out += preRoll.removeFirst()
                }
                preRollBytes = 0
                out += pcm16k
                return out
            }
            preRoll.addLast(pcm16k)
            preRollBytes += pcm16k.size
            while (preRollBytes > maxPreRollBytes && preRoll.size > 1) {
                preRollBytes -= preRoll.removeFirst().size
            }
            return emptyList()
        }

        /** Flushes buffered non-zero pre-roll audio if the user manually tapped stop before speech onset. */
        fun drainRemaining(): List<ByteArray> {
            if (opened || preRoll.isEmpty()) return emptyList()
            val out = ArrayList<ByteArray>(preRoll.size)
            while (preRoll.isNotEmpty()) {
                val chunk = preRoll.removeFirst()
                if (WavEncoder.hasNonZeroSamples(chunk)) {
                    out += chunk
                }
            }
            preRollBytes = 0
            return out
        }
    }

    private const val PREFS_NAME = "carclock_genai_speech"
    private const val KEY_CLEANUP_ENABLED = "gemini_nano_cleanup_enabled"
    private const val KEY_MIC_SOURCE = "mic_source_preference"
    private const val CAR_MIC_STARTUP_TIMEOUT_MS = 2_600L
    private const val CAR_MIC_NO_SPEECH_TIMEOUT_MS = 7_500L
    private const val MAX_CAR_MIC_DURATION_MS = 18_000L
    private const val CAR_MIC_SILENCE_STOP_MS = 2_400L
    private const val CAR_MIC_MIN_RECORD_MS = 1_400L
    private const val CAR_MIC_ONSET_RMS_THRESHOLD = 0.025f
    private const val CAR_MIC_SPEECH_RMS_THRESHOLD = 0.045f
    /** ~300 ms of 16 kHz mono 16-bit PCM (32,000 bytes/sec * 0.3 s). */
    private const val CAR_MIC_PRE_ROLL_BYTES = 9_600
    private const val CAR_MIC_QUEUE_CAPACITY = 128
    private const val LEVEL_THROTTLE_MS = 45L

    /** Minimum `com.google.android.tts` versionCode enforced by `genai-speech-recognition:1.0.0-beta1`. */
    internal const val GOOGLE_TTS_PACKAGE = "com.google.android.tts"
    internal const val GOOGLE_TTS_MIN_VERSION_CODE = 210665810L
    internal const val AICORE_PACKAGE = "com.google.android.aicore"

    private val main = Handler(Looper.getMainLooper())
    private val scope = CoroutineScope(SupervisorJob() + Dispatchers.IO)
    private val initMutex = Mutex()

    private val _status = MutableStateFlow(EngineStatus())
    val status: StateFlow<EngineStatus> = _status.asStateFlow()

    private val _micSource = MutableStateFlow(MicSourcePreference.AUTO)
    val micSource: StateFlow<MicSourcePreference> = _micSource.asStateFlow()

    @Volatile
    private var micSourceLoaded = false

    @Volatile
    private var speechClient: SpeechRecognizer? = null
    @Volatile
    private var activeSpeechMode: SpeechMode = SpeechMode.NONE
    @Volatile
    private var promptClient: GenerativeModel? = null
    @Volatile
    private var promptReady: Boolean = false
    @Volatile
    private var lastDiagnostic: String = ""

    @Volatile
    private var activeDictationJob: Job? = null
    @Volatile
    private var activeStopAction: (() -> Unit)? = null

    fun isCleanupEnabled(context: Context): Boolean =
        prefs(context).getBoolean(KEY_CLEANUP_ENABLED, true)

    fun setCleanupEnabled(context: Context, enabled: Boolean) {
        prefs(context).edit().putBoolean(KEY_CLEANUP_ENABLED, enabled).apply()
    }

    fun getMicSource(context: Context): MicSourcePreference {
        if (!micSourceLoaded) {
            val saved = MicSourcePreference.fromId(prefs(context).getString(KEY_MIC_SOURCE, MicSourcePreference.AUTO.id))
            _micSource.value = saved
            micSourceLoaded = true
        }
        return _micSource.value
    }

    fun setMicSource(context: Context, preference: MicSourcePreference) {
        _micSource.value = preference
        micSourceLoaded = true
        prefs(context).edit().putString(KEY_MIC_SOURCE, preference.id).apply()
        AppLog.i("Microphone input source set to ${preference.label}")
    }

    /**
     * Checks ML Kit GenAI Speech Recognition (`MODE_ADVANCED` with `MODE_BASIC` fallback),
     * Android built-in SpeechRecognizer fallback, and ML Kit GenAI Prompt API (Gemini Nano
     * cleanup on AICore), triggering on-device downloads automatically when `DOWNLOADABLE`.
     */
    fun prepareAsync(context: Context, forceDownload: Boolean = false) {
        val appCtx = context.applicationContext
        getMicSource(appCtx)
        scope.launch {
            ensureInitialized(
                context = appCtx,
                allowDownload = forceDownload || _status.value.phase == EnginePhase.UNCHECKED,
                forceRecheck = forceDownload,
            )
        }
    }

    /**
     * Starts a streaming dictation session using the configured [MicSourcePreference]:
     * - [MicSourcePreference.AUTO]: tries the car's AAP microphone when connected, automatically
     *   falling back to the phone's microphone if the car mic refuses, sends 0 audio, or fails.
     * - [MicSourcePreference.PHONE_ONLY]: always uses the phone's built-in microphone.
     * - [MicSourcePreference.CAR_ONLY]: uses the car's AAP microphone when connected and reports
     *   exact diagnostics if it fails.
     *
     * Pass [skipCleanup] = `true` when the caller runs its own Gemini Nano / LLM intent router
     * directly on the transcript (avoiding a redundant message-cleanup prompt round-trip).
     */
    fun startDictation(
        context: Context,
        skipCleanup: Boolean = false,
        onStarted: (sourceLabel: String, modeLabel: String) -> Unit,
        onLevel: (Float) -> Unit,
        onPartial: (String) -> Unit,
        onCleaningUp: (rawText: String) -> Unit,
        onResult: (DictationResult) -> Unit,
        onError: (String) -> Unit,
    ) {
        val appCtx = context.applicationContext
        val micPref = getMicSource(appCtx)
        val attachedCarMic = CarMicBridge.current()
        val tryCarMic = resolveEffectiveMicSource(micPref, attachedCarMic != null)
        val hasRecordAudio = ContextCompat.checkSelfPermission(appCtx, Manifest.permission.RECORD_AUDIO) ==
            PackageManager.PERMISSION_GRANTED

        if (!tryCarMic && !hasRecordAudio) {
            main.post { onError("Grant Microphone permission in Rumbo Auto first") }
            return
        }

        cancelDictation()

        // Pause music immediately and interrupt any active message TTS or nav prompt so the mic hears only the driver.
        CarAudioFocusCoordinator.acquireVoiceInput(appCtx)

        activeDictationJob = scope.launch {
            val startedMs = SystemClock.elapsedRealtime()
            val (attemptResult, mode) = try {
                val ready = ensureInitialized(appCtx, allowDownload = true, forceRecheck = false)
                val activeMode = activeSpeechMode
                val mlKitRecognizer = speechClient
                if (!ready || activeMode == SpeechMode.NONE) {
                    val msg = _status.value.detail.ifBlank { "Speech Recognition is unavailable on this device" }
                    main.post { onError(msg) }
                    return@launch
                }

                suspend fun runWithMic(
                    carMic: CarMicBridge.CarMicProvider?,
                    sourceLabelOverride: String? = null,
                ): DictationAttemptResult = when (activeMode) {
                    SpeechMode.ADVANCED, SpeechMode.BASIC -> {
                        val recognizer = mlKitRecognizer
                        if (recognizer == null) {
                            DictationAttemptResult("", "ML Kit SpeechRecognizer was not initialized")
                        } else {
                            runMlKitDictation(
                                recognizer = recognizer,
                                mode = activeMode,
                                carMic = carMic,
                                sourceLabelOverride = sourceLabelOverride,
                                onStarted = onStarted,
                                onLevel = onLevel,
                                onPartial = onPartial,
                            )
                        }
                    }

                    SpeechMode.ANDROID_ON_DEVICE, SpeechMode.ANDROID_PLATFORM -> {
                        runAndroidSpeechDictation(
                            context = appCtx,
                            mode = activeMode,
                            carMic = carMic,
                            sourceLabelOverride = sourceLabelOverride,
                            onStarted = onStarted,
                            onLevel = onLevel,
                            onPartial = onPartial,
                        )
                    }

                    SpeechMode.NONE -> DictationAttemptResult("", "Speech Recognition is unavailable on this device")
                }

                var attempt = runWithMic(if (tryCarMic) attachedCarMic else null)
                if (tryCarMic && attachedCarMic != null) {
                    val stats = attempt.carMicStats
                    if (stats != null) {
                        val carFailure = diagnoseCarMicFailure(stats)
                        val peakPct = (stats.peakRms * 100f).roundToInt()
                        AppLog.i(
                            "Car mic session: opened=${stats.opened} status=${stats.responseStatus} " +
                                "pkts=${stats.packetsReceived} nonZero=${stats.nonZeroPackets} " +
                                "bytes=${stats.bytesReceived} peak=$peakPct% writeErr=${stats.pipeWriteErrors} " +
                                "dropped=${stats.droppedQueuePackets} asrErr=${attempt.error}",
                        )
                        if (carFailure != null) {
                            CarMicBridge.updateDiagnostics(carFailure, healthy = false)
                        } else if (attempt.transcript.isNotBlank()) {
                            CarMicBridge.updateDiagnostics(
                                "Car mic OK (${stats.packetsReceived} pkts, peak $peakPct%)",
                                healthy = true,
                            )
                        } else if (!attempt.error.isNullOrBlank()) {
                            CarMicBridge.updateDiagnostics(
                                "Car mic streamed ${stats.packetsReceived} pkts (peak $peakPct%), ASR: ${attempt.error.take(42)}",
                                healthy = false,
                            )
                        }

                        if (attempt.transcript.isBlank() &&
                            micPref == MicSourcePreference.AUTO &&
                            hasRecordAudio &&
                            shouldFallbackToPhoneMic(stats, attempt.error)
                        ) {
                            val reason = carFailure ?: attempt.error ?: "car mic produced no audio"
                            AppLog.w("Car mic failed ($reason) — falling back to Phone Microphone automatically")
                            CarMicBridge.updateDiagnostics("$reason → using Phone Mic", healthy = false)
                            attempt = runWithMic(carMic = null, sourceLabelOverride = "Phone Mic (car fallback)")
                        } else if (attempt.transcript.isBlank() && carFailure != null) {
                            attempt = attempt.copy(
                                error = "$carFailure — switch Mic to Phone in Settings",
                            )
                        }
                    }
                }
                attempt to activeMode
            } finally {
                // Microphone is closed — restore music cleanly even if cancelled or errored.
                CarAudioFocusCoordinator.releaseVoiceInput()
            }

            val rawTranscript = attemptResult.transcript
            val streamError = attemptResult.error
            if (rawTranscript.isBlank()) {
                val err = streamError ?: "No speech detected — try speaking a bit louder"
                main.post { onError(err) }
                return@launch
            }

            // Step 2 (Rambler-style pipeline): polish transcript locally with Gemini Nano Prompt API
            var finalText = rawTranscript
            var cleanedByNano = false
            val shouldCleanup = !skipCleanup && isCleanupEnabled(appCtx) && promptReady && promptClient != null
            if (shouldCleanup) {
                main.post { onCleaningUp(rawTranscript) }
                val polished = runGeminiNanoCleanup(rawTranscript)
                if (!polished.isNullOrBlank()) {
                    finalText = polished
                    cleanedByNano = true
                }
            }

            val elapsedMs = (SystemClock.elapsedRealtime() - startedMs).coerceAtLeast(1L)
            val engineLabel = buildEngineLabel(mode, cleanedByNano)
            val altLog = if (attemptResult.alternatives.size > 1) {
                " (alts=${attemptResult.alternatives.drop(1).joinToString(" | ")})"
            } else {
                ""
            }
            AppLog.i("Dictation (${elapsedMs}ms, $engineLabel): \"$finalText\"$altLog")
            main.post {
                onResult(
                    DictationResult(
                        rawText = rawTranscript,
                        text = finalText,
                        engineLabel = engineLabel,
                        cleanedByGeminiNano = cleanedByNano,
                        latencyMs = elapsedMs,
                        alternatives = attemptResult.alternatives,
                    ),
                )
            }
        }
    }

    private suspend fun runMlKitDictation(
        recognizer: SpeechRecognizer,
        mode: SpeechMode,
        carMic: CarMicBridge.CarMicProvider?,
        sourceLabelOverride: String?,
        onStarted: (sourceLabel: String, modeLabel: String) -> Unit,
        onLevel: (Float) -> Unit,
        onPartial: (String) -> Unit,
    ): DictationAttemptResult {
        val sourceLabel = sourceLabelOverride ?: if (carMic != null) "Car Microphone" else "Phone Microphone"
        main.post { onStarted(sourceLabel, mode.shortLabel) }

        val finalizedSegments = ArrayList<String>()
        var latestPartial = ""
        var streamError: String? = null
        val stopped = AtomicBoolean(false)

        var pump: CarMicPipePump? = null
        var readFd: ParcelFileDescriptor? = null
        var audioSourceRef: AudioSource? = null

        activeStopAction = {
            if (pump != null) {
                pump?.stop(flushPreRoll = true)
            } else if (stopped.compareAndSet(false, true)) {
                scope.launch { runCatching { recognizer.stopRecognition() } }
            }
        }

        try {
            val audioSource = if (carMic != null) {
                val pipe = ParcelFileDescriptor.createPipe()
                readFd = pipe[0]
                val out = ParcelFileDescriptor.AutoCloseOutputStream(pipe[1])
                val pcmFormat = AudioFormat.Builder()
                    .setEncoding(AudioFormat.ENCODING_PCM_16BIT)
                    .setSampleRate(WavEncoder.TARGET_SAMPLE_RATE)
                    .setChannelMask(AudioFormat.CHANNEL_IN_MONO)
                    .build()
                pump = CarMicPipePump(
                    carMic = carMic,
                    out = out,
                    writeFd = pipe[1],
                    trimLeadingSilence = true,
                    onLevel = onLevel,
                    onHardAbort = {
                        if (stopped.compareAndSet(false, true)) {
                            scope.launch { runCatching { recognizer.stopRecognition() } }
                        }
                    },
                )
                AudioSource.fromPfd(pipe[0], AudioSource.Mode.STREAMING, pcmFormat)
            } else {
                AudioSource.fromMic()
            }
            audioSourceRef = audioSource

            val request = speechRecognizerRequest {
                this.audioSource = audioSource
            }

            // Start the non-blocking car mic pump right as recognition begins collecting.
            pump?.start()

            recognizer.startRecognition(request).collect { response ->
                when (response) {
                    is SpeechRecognizerResponse.AudioLevelResponse -> {
                        if (carMic == null) {
                            val lvl = normalizeAudioLevel(response.audioLevel)
                            main.post { onLevel(lvl) }
                        }
                    }

                    is SpeechRecognizerResponse.PartialTextResponse -> {
                        latestPartial = response.text.trim()
                        val combined = combineTranscriptSegments(finalizedSegments, latestPartial)
                        if (combined.isNotEmpty()) {
                            main.post { onPartial(combined) }
                        }
                    }

                    is SpeechRecognizerResponse.FinalTextResponse -> {
                        val seg = response.text.trim()
                        if (seg.isNotEmpty()) {
                            finalizedSegments += seg
                        }
                        latestPartial = ""
                        val combined = combineTranscriptSegments(finalizedSegments, "")
                        if (combined.isNotEmpty()) {
                            main.post { onPartial(combined) }
                        }
                    }

                    is SpeechRecognizerResponse.CompletedResponse -> {
                        // Stream completed cleanly.
                    }

                    is SpeechRecognizerResponse.ErrorResponse -> {
                        streamError = response.e.message ?: "Speech recognition error (${response.e.errorCode})"
                        AppLog.w("ML Kit GenAI Speech Recognition error (${response.e.errorCode}): $streamError")
                        pump?.stop(flushPreRoll = false)
                    }
                }
            }
        } catch (ce: CancellationException) {
            throw ce
        } catch (e: Exception) {
            AppLog.w("ML Kit GenAI dictation failed: ${e.message}", e)
            streamError = e.message ?: "Speech recognition failed"
        } finally {
            pump?.stop(flushPreRoll = false)
            activeStopAction = null
            runCatching { audioSourceRef?.close() }
            if (audioSourceRef == null && readFd != null) {
                runCatching { readFd.close() }
            }
        }

        return DictationAttemptResult(
            transcript = combineTranscriptSegments(finalizedSegments, latestPartial),
            error = streamError,
            carMicStats = pump?.snapshotStats(),
        )
    }

    private suspend fun runAndroidSpeechDictation(
        context: Context,
        mode: SpeechMode,
        carMic: CarMicBridge.CarMicProvider?,
        sourceLabelOverride: String?,
        onStarted: (sourceLabel: String, modeLabel: String) -> Unit,
        onLevel: (Float) -> Unit,
        onPartial: (String) -> Unit,
    ): DictationAttemptResult {
        val useCarMicPipe = carMic != null && Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU
        if (carMic != null && !useCarMicPipe &&
            ContextCompat.checkSelfPermission(context, Manifest.permission.RECORD_AUDIO) != PackageManager.PERMISSION_GRANTED
        ) {
            return DictationAttemptResult("", "Grant Microphone permission in Rumbo Auto first")
        }

        val sourceLabel = sourceLabelOverride ?: if (useCarMicPipe) "Car Microphone" else "Phone Microphone"
        main.post { onStarted(sourceLabel, mode.shortLabel) }

        var pump: CarMicPipePump? = null
        var readFd: ParcelFileDescriptor? = null
        var latestPartial = ""
        val hardAbortRecognizer = AtomicReference<(() -> Unit)?>(null)

        return try {
            val cleanLocale = sanitizeLocale(Locale.getDefault())
            val intent = Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH).apply {
                putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM)
                putExtra(RecognizerIntent.EXTRA_LANGUAGE, cleanLocale.toLanguageTag())
                putExtra(RecognizerIntent.EXTRA_PARTIAL_RESULTS, true)
                putExtra(RecognizerIntent.EXTRA_MAX_RESULTS, 5)
                if (mode == SpeechMode.ANDROID_ON_DEVICE) {
                    putExtra(RecognizerIntent.EXTRA_PREFER_OFFLINE, true)
                }
                if (useCarMicPipe && Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
                    val pipe = ParcelFileDescriptor.createPipe()
                    readFd = pipe[0]
                    val out = ParcelFileDescriptor.AutoCloseOutputStream(pipe[1])
                    putExtra(RecognizerIntent.EXTRA_AUDIO_SOURCE, pipe[0])
                    putExtra(RecognizerIntent.EXTRA_AUDIO_SOURCE_CHANNEL_COUNT, 1)
                    putExtra(RecognizerIntent.EXTRA_AUDIO_SOURCE_ENCODING, AudioFormat.ENCODING_PCM_16BIT)
                    putExtra(RecognizerIntent.EXTRA_AUDIO_SOURCE_SAMPLING_RATE, WavEncoder.TARGET_SAMPLE_RATE)
                    pump = CarMicPipePump(
                        carMic = carMic,
                        out = out,
                        writeFd = pipe[1],
                        trimLeadingSilence = false,
                        onLevel = onLevel,
                        onHardAbort = { hardAbortRecognizer.get()?.invoke() },
                    )
                }
            }

            val (transcript, alternatives, error) = suspendCancellableCoroutine<Triple<String, List<String>, String?>> { cont ->
                val finished = AtomicBoolean(false)
                var recognizerRef: AndroidSpeechRecognizer? = null

                fun finish(transcript: String, alts: List<String>, error: String?) {
                    if (finished.compareAndSet(false, true)) {
                        hardAbortRecognizer.set(null)
                        pump?.stop(flushPreRoll = false)
                        activeStopAction = null
                        val rec = recognizerRef
                        recognizerRef = null
                        if (rec != null) {
                            main.post { runCatching { rec.destroy() } }
                        }
                        if (cont.isActive) {
                            cont.resume(Triple(transcript, alts, error))
                        }
                    }
                }

                hardAbortRecognizer.set {
                    val alts = if (latestPartial.isNotBlank()) listOf(latestPartial) else emptyList()
                    finish(latestPartial, alts, if (latestPartial.isBlank()) "Car microphone produced no audio" else null)
                }

                activeStopAction = {
                    pump?.stop(flushPreRoll = true)
                    main.post { runCatching { recognizerRef?.stopListening() } }
                }

                cont.invokeOnCancellation {
                    if (finished.compareAndSet(false, true)) {
                        pump?.stop(flushPreRoll = false)
                        activeStopAction = null
                        val rec = recognizerRef
                        recognizerRef = null
                        if (rec != null) {
                            main.post {
                                runCatching { rec.cancel() }
                                runCatching { rec.destroy() }
                            }
                        }
                    }
                }

                main.post {
                    if (finished.get()) return@post
                    val rec = runCatching {
                        if (mode == SpeechMode.ANDROID_ON_DEVICE && Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
                            AndroidSpeechRecognizer.createOnDeviceSpeechRecognizer(context)
                        } else {
                            AndroidSpeechRecognizer.createSpeechRecognizer(context)
                        }
                    }.getOrNull()

                    if (rec == null) {
                        finish("", emptyList(), "Failed to create Android SpeechRecognizer")
                        return@post
                    }
                    recognizerRef = rec

                    rec.setRecognitionListener(
                        object : RecognitionListener {
                            override fun onReadyForSpeech(params: Bundle?) {}
                            override fun onBeginningOfSpeech() {}
                            override fun onBufferReceived(buffer: ByteArray?) {}
                            override fun onEndOfSpeech() {}
                            override fun onEvent(eventType: Int, params: Bundle?) {}

                            override fun onRmsChanged(rmsdB: Float) {
                                if (!useCarMicPipe) {
                                    // Android SpeechRecognizer rmsdB typically spans -2 dB .. +10 dB.
                                    val normalized = ((rmsdB + 2f) / 12f).coerceIn(0.05f, 1f)
                                    onLevel(normalized)
                                }
                            }

                            override fun onPartialResults(partialResults: Bundle?) {
                                val text = partialResults
                                    ?.getStringArrayList(AndroidSpeechRecognizer.RESULTS_RECOGNITION)
                                    ?.firstOrNull()
                                    ?.trim()
                                    .orEmpty()
                                if (text.isNotEmpty()) {
                                    latestPartial = text
                                    onPartial(text)
                                }
                            }

                            override fun onResults(results: Bundle?) {
                                val rawList = results
                                    ?.getStringArrayList(AndroidSpeechRecognizer.RESULTS_RECOGNITION)
                                    ?.map { it.trim() }
                                    ?.filter { it.isNotEmpty() }
                                    ?.distinct()
                                    .orEmpty()
                                val text = rawList.firstOrNull().orEmpty().ifEmpty { latestPartial }
                                val alts = if (rawList.isNotEmpty()) rawList else listOfNotNull(text.takeIf { it.isNotEmpty() })
                                finish(text, alts, null)
                            }

                            override fun onError(error: Int) {
                                val errMsg = describeAndroidSpeechError(error)
                                AppLog.w("Android SpeechRecognizer error ($error): $errMsg")
                                if (latestPartial.isNotBlank()) {
                                    finish(latestPartial, listOf(latestPartial), null)
                                } else {
                                    finish("", emptyList(), errMsg)
                                }
                            }
                        },
                    )

                    runCatching { rec.startListening(intent) }
                        .onSuccess {
                            // Start streaming car mic packets only once SpeechRecognizer owns pipe[0].
                            pump?.start()
                        }
                        .onFailure { e ->
                            AppLog.w("Android SpeechRecognizer.startListening failed: ${e.message}", e)
                            finish("", emptyList(), e.message ?: "Speech recognition failed to start")
                        }
                }
            }
            DictationAttemptResult(
                transcript = transcript,
                error = error,
                carMicStats = pump?.snapshotStats(),
                alternatives = alternatives,
            )
        } catch (ce: CancellationException) {
            throw ce
        } catch (e: Exception) {
            AppLog.w("Android SpeechRecognizer dictation failed: ${e.message}", e)
            DictationAttemptResult(
                transcript = "",
                error = e.message ?: "Speech recognition failed",
                carMicStats = pump?.snapshotStats(),
            )
        } finally {
            pump?.stop(flushPreRoll = false)
            activeStopAction = null
            runCatching { readFd?.close() }
        }
    }

    /**
     * Bridges AAP car microphone callbacks (which fire on the `aap-reader` thread) to a
     * `ParcelFileDescriptor` pipe via a bounded non-blocking queue + IO writer coroutine +
     * independent startup/silence/duration watchdog so `aap-reader` can NEVER block and a silent
     * or unresponsive head unit never hangs dictation.
     */
    private class CarMicPipePump(
        private val carMic: CarMicBridge.CarMicProvider,
        private val out: OutputStream,
        private val writeFd: ParcelFileDescriptor,
        private val trimLeadingSilence: Boolean,
        private val onLevel: (Float) -> Unit,
        private val onHardAbort: (() -> Unit)? = null,
    ) {
        private val queue = ArrayBlockingQueue<ByteArray>(CAR_MIC_QUEUE_CAPACITY)
        private val gate = LeadingSilenceGate()
        private val stopped = AtomicBoolean(false)
        private val started = AtomicBoolean(false)
        private val flushOnStop = AtomicBoolean(false)
        private val hardAborted = AtomicBoolean(false)

        @Volatile private var openedFlag: Boolean? = null
        @Volatile private var heardSpeech = false
        @Volatile private var lastSpeechMs = 0L
        @Volatile private var startMs = 0L
        @Volatile private var peakRms = 0f
        @Volatile private var lastLevelPostMs = 0L
        private val packetsReceived = AtomicInteger(0)
        private val nonZeroPackets = AtomicInteger(0)
        private val bytesReceived = AtomicLong(0L)
        private val pipeWriteErrors = AtomicInteger(0)
        private val droppedQueuePackets = AtomicInteger(0)

        private var writerJob: Job? = null
        private var watchdogJob: Job? = null

        private fun triggerHardAbort() {
            stop(flushPreRoll = false)
            if (hardAborted.compareAndSet(false, true)) {
                onHardAbort?.invoke()
            }
        }

        fun start() {
            if (!started.compareAndSet(false, true) || stopped.get()) return
            val now = SystemClock.elapsedRealtime()
            startMs = now
            lastSpeechMs = now
            val inputRate = carMic.sampleRate
            val inputChannels = carMic.channelCount

            writerJob = scope.launch(Dispatchers.IO) {
                try {
                    while (!stopped.get() || (flushOnStop.get() && queue.isNotEmpty())) {
                        val chunk = queue.poll(80L, TimeUnit.MILLISECONDS) ?: continue
                        try {
                            out.write(chunk)
                        } catch (e: Exception) {
                            pipeWriteErrors.incrementAndGet()
                            AppLog.w("Car mic pipe write failed: ${e.message}")
                            triggerHardAbort()
                            break
                        }
                    }
                    if (flushOnStop.get() && trimLeadingSilence) {
                        for (chunk in gate.drainRemaining()) {
                            runCatching { out.write(chunk) }
                        }
                    }
                } finally {
                    runCatching { out.flush() }
                    runCatching { out.close() }
                    runCatching { writeFd.close() }
                }
            }

            watchdogJob = scope.launch(Dispatchers.IO) {
                while (!stopped.get()) {
                    delay(150L)
                    val elapsed = SystemClock.elapsedRealtime() - startMs
                    if (openedFlag == false) {
                        triggerHardAbort()
                        break
                    }
                    if (elapsed >= CAR_MIC_STARTUP_TIMEOUT_MS &&
                        (packetsReceived.get() == 0 || nonZeroPackets.get() == 0)
                    ) {
                        AppLog.w(
                            "Car mic startup watchdog triggered after ${elapsed}ms " +
                                "(opened=$openedFlag, pkts=${packetsReceived.get()}, nonZero=${nonZeroPackets.get()})",
                        )
                        triggerHardAbort()
                        break
                    }
                    if (elapsed >= MAX_CAR_MIC_DURATION_MS) {
                        stop(flushPreRoll = true)
                        break
                    }
                    val silenceElapsed = SystemClock.elapsedRealtime() - lastSpeechMs
                    if (heardSpeech && elapsed >= CAR_MIC_MIN_RECORD_MS && silenceElapsed >= CAR_MIC_SILENCE_STOP_MS) {
                        stop(flushPreRoll = true)
                        break
                    }
                    if (!heardSpeech && elapsed >= CAR_MIC_NO_SPEECH_TIMEOUT_MS) {
                        stop(flushPreRoll = true)
                        break
                    }
                }
            }

            carMic.openMic(
                onOpened = { ok ->
                    openedFlag = ok
                    if (!ok) {
                        AppLog.w("Car microphone open refused during dictation (status=${carMic.lastResponseStatus})")
                        triggerHardAbort()
                    }
                },
                onData = { data, offset, length ->
                    if (stopped.get() || length <= 0) return@openMic
                    packetsReceived.incrementAndGet()
                    bytesReceived.addAndGet(length.toLong())

                    val mono = WavEncoder.downmixToMonoPcm16(data, offset, length, inputChannels)
                    if (mono.isEmpty()) return@openMic
                    val pcm16k = if (inputRate != WavEncoder.TARGET_SAMPLE_RATE) {
                        WavEncoder.resampleMonoPcm16(mono, inputRate, WavEncoder.TARGET_SAMPLE_RATE)
                    } else {
                        mono
                    }

                    val nonZero = WavEncoder.hasNonZeroSamples(pcm16k)
                    val rms = if (nonZero) {
                        nonZeroPackets.incrementAndGet()
                        WavEncoder.computeNormalizedLevel(pcm16k, 0, pcm16k.size)
                    } else {
                        0f
                    }
                    if (rms > peakRms) peakRms = rms

                    val nowMs = SystemClock.elapsedRealtime()
                    if (nowMs - lastLevelPostMs >= LEVEL_THROTTLE_MS) {
                        lastLevelPostMs = nowMs
                        main.post { onLevel(rms) }
                    }
                    if (rms >= CAR_MIC_SPEECH_RMS_THRESHOLD) {
                        heardSpeech = true
                        lastSpeechMs = nowMs
                    }

                    val chunksToEmit = if (trimLeadingSilence) {
                        gate.offer(pcm16k, rms)
                    } else {
                        listOf(pcm16k)
                    }
                    for (chunk in chunksToEmit) {
                        if (!queue.offer(chunk)) {
                            // Never block aap-reader: drop oldest queued chunk if consumer stalled.
                            queue.poll()
                            droppedQueuePackets.incrementAndGet()
                            queue.offer(chunk)
                        }
                    }
                },
            )
        }

        fun stop(flushPreRoll: Boolean) {
            if (flushPreRoll) {
                flushOnStop.set(true)
            } else {
                queue.clear()
            }
            if (stopped.compareAndSet(false, true)) {
                watchdogJob?.cancel()
                runCatching { carMic.closeMic() }
                if (!started.get()) {
                    runCatching { out.close() }
                    runCatching { writeFd.close() }
                }
            }
        }

        fun snapshotStats(): CarMicSessionStats = CarMicSessionStats(
            opened = openedFlag,
            responseStatus = carMic.lastResponseStatus,
            packetsReceived = packetsReceived.get(),
            bytesReceived = bytesReceived.get(),
            nonZeroPackets = nonZeroPackets.get(),
            peakRms = peakRms,
            pipeWriteErrors = pipeWriteErrors.get(),
            droppedQueuePackets = droppedQueuePackets.get(),
            speechDetected = heardSpeech,
        )
    }

    /** Finishes recording early and finalizes + cleans up the dictated text. */
    fun finishDictation() {
        activeStopAction?.invoke()
    }

    /** Cancels any active dictation session immediately without emitting a result. */
    fun cancelDictation() {
        activeStopAction?.invoke()
        activeStopAction = null
        activeDictationJob?.cancel()
        activeDictationJob = null
        CarAudioFocusCoordinator.releaseVoiceInput()
    }

    /** Releases ML Kit GenAI clients. */
    fun close() {
        cancelDictation()
        runCatching { speechClient?.close() }
        speechClient = null
        activeSpeechMode = SpeechMode.NONE
        runCatching { promptClient?.close() }
        promptClient = null
        promptReady = false
    }

    private suspend fun ensureInitialized(
        context: Context,
        allowDownload: Boolean,
        forceRecheck: Boolean,
    ): Boolean =
        initMutex.withLock {
            val alreadyMlKit = speechClient != null &&
                (activeSpeechMode == SpeechMode.ADVANCED || activeSpeechMode == SpeechMode.BASIC)
            val alreadyAndroidFallback = !forceRecheck &&
                (activeSpeechMode == SpeechMode.ANDROID_ON_DEVICE || activeSpeechMode == SpeechMode.ANDROID_PLATFORM)

            if (alreadyMlKit || alreadyAndroidFallback) {
                if (!promptReady && isCleanupEnabled(context)) {
                    ensurePromptReady(allowDownload = allowDownload)
                }
                publishReadyStatus()
                return true
            }

            _status.value = _status.value.copy(
                phase = EnginePhase.PREPARING,
                detail = "Checking Speech Recognition & Android AICore…",
            )

            // Probe installed backend packages for clear diagnostics.
            val ttsVersion = queryPackageVersionCode(context, GOOGLE_TTS_PACKAGE)
            val aicoreVersion = queryPackageVersionCode(context, AICORE_PACKAGE)
            val candidateLocales = resolveCandidateLocales(Locale.getDefault())

            // 1. Try ML Kit GenAI MODE_ADVANCED, then MODE_BASIC (using normalized BCP-47 locales).
            val advancedProbe = tryInitializeSpeechMode(
                mode = SpeechMode.ADVANCED,
                modeConst = SpeechRecognizerOptions.Mode.MODE_ADVANCED,
                locales = listOf(candidateLocales.first()),
                allowDownload = allowDownload,
            )

            val basicProbe = if (advancedProbe.ready) {
                ModeProbeResult(false, "skipped")
            } else {
                AppLog.i("ML Kit GenAI MODE_ADVANCED unavailable (${advancedProbe.summary}) — trying MODE_BASIC")
                tryInitializeSpeechMode(
                    mode = SpeechMode.BASIC,
                    modeConst = SpeechRecognizerOptions.Mode.MODE_BASIC,
                    locales = candidateLocales,
                    allowDownload = allowDownload,
                )
            }

            val mlKitReady = advancedProbe.ready || basicProbe.ready

            // 2. Always check / prepare Gemini Nano Prompt API on Android AICore even if ML Kit ASR falls back.
            val promptSummary = ensurePromptReady(allowDownload = allowDownload)

            // 3. If ML Kit Speech Recognition is unavailable, fall back to Android's built-in SpeechRecognizer.
            if (!mlKitReady) {
                val androidFallback = detectAndroidSpeechFallback(context)
                if (androidFallback != SpeechMode.NONE) {
                    activeSpeechMode = androidFallback
                    AppLog.i("Using ${androidFallback.label} fallback (ML Kit Advanced=${advancedProbe.summary}, Basic=${basicProbe.summary}, Prompt=$promptSummary)")
                } else {
                    activeSpeechMode = SpeechMode.NONE
                }
            }

            lastDiagnostic = buildDiagnosticSummary(
                ttsVersion = ttsVersion,
                aicoreVersion = aicoreVersion,
                localeTag = candidateLocales.first().toLanguageTag(),
                advancedSummary = advancedProbe.summary,
                basicSummary = basicProbe.summary,
                promptSummary = promptSummary,
            )
            AppLog.i("Speech diagnostics: $lastDiagnostic")

            if (activeSpeechMode == SpeechMode.NONE) {
                val hint = when {
                    ttsVersion == null -> "Install/enable \"Speech Recognition & Synthesis from Google\""
                    ttsVersion < GOOGLE_TTS_MIN_VERSION_CODE -> "Update \"Speech Recognition & Synthesis from Google\" in Play Store"
                    else -> "Update \"Speech Recognition & Synthesis from Google\" & Android AICore"
                }
                _status.value = EngineStatus(
                    phase = EnginePhase.UNAVAILABLE,
                    speechMode = SpeechMode.NONE,
                    cleanupAvailable = promptReady,
                    detail = "Speech Recognition unavailable ($hint)",
                    diagnostic = lastDiagnostic,
                )
                return false
            }

            publishReadyStatus()
            return true
        }

    private suspend fun tryInitializeSpeechMode(
        mode: SpeechMode,
        modeConst: Int,
        locales: List<Locale>,
        allowDownload: Boolean,
    ): ModeProbeResult {
        var lastSummary = "UNAVAILABLE"
        for (candidateLocale in locales) {
            val tag = candidateLocale.toLanguageTag()
            val options = speechRecognizerOptions {
                locale = candidateLocale
                preferredMode = modeConst
            }
            val clientResult = runCatching { SpeechRecognition.getClient(options) }
            val client = clientResult.getOrElse { e ->
                val reason = formatShortError(e)
                AppLog.w("SpeechRecognition.getClient(${mode.name}, $tag) failed: $reason")
                return ModeProbeResult(false, "error: $reason")
            }

            val statusResult = runCatching { client.checkStatus() }
            val status = statusResult.getOrElse { e ->
                val reason = formatShortError(e)
                AppLog.w("SpeechRecognition.checkStatus(${mode.name}, $tag) failed: $reason")
                runCatching { client.close() }
                // Errors like PERMISSION_DENIED or service binding failure apply to all locales.
                return ModeProbeResult(false, "error: $reason")
            }

            when (status) {
                FeatureStatus.AVAILABLE -> {
                    runCatching { client.warmup() }
                    speechClient = client
                    activeSpeechMode = mode
                    AppLog.i("ML Kit GenAI Speech Recognition ready: ${mode.label} ($tag)")
                    return ModeProbeResult(true, "AVAILABLE ($tag)")
                }

                FeatureStatus.DOWNLOADABLE, FeatureStatus.DOWNLOADING -> {
                    if (!allowDownload) {
                        runCatching { client.close() }
                        return ModeProbeResult(false, "${featureStatusName(status)} ($tag)")
                    }
                    _status.value = EngineStatus(
                        phase = EnginePhase.PREPARING,
                        speechMode = mode,
                        detail = "Downloading ${mode.shortLabel} ($tag)…",
                    )
                    var downloaded = false
                    var downloadErr: String? = null
                    runCatching {
                        client.download().collect { ds ->
                            when (ds) {
                                is DownloadStatus.DownloadStarted -> {
                                    _status.value = _status.value.copy(
                                        phase = EnginePhase.PREPARING,
                                        detail = "Downloading ${mode.shortLabel} (${ds.bytesToDownload / (1024 * 1024)} MB)…",
                                    )
                                }

                                is DownloadStatus.DownloadProgress -> {
                                    val mb = ds.totalBytesDownloaded / (1024L * 1024L)
                                    _status.value = _status.value.copy(
                                        phase = EnginePhase.PREPARING,
                                        detail = "Downloading ${mode.shortLabel} ($mb MB)…",
                                        downloadBytes = ds.totalBytesDownloaded,
                                    )
                                }

                                is DownloadStatus.DownloadCompleted -> {
                                    downloaded = true
                                }

                                is DownloadStatus.DownloadFailed -> {
                                    downloadErr = formatShortError(ds.e)
                                    AppLog.w("ML Kit Speech download failed for ${mode.label}: $downloadErr")
                                }
                            }
                        }
                    }.onFailure {
                        downloadErr = formatShortError(it)
                        AppLog.w("ML Kit Speech download flow error for ${mode.label}: $downloadErr")
                    }

                    if (downloaded || runCatching { client.checkStatus() }.getOrNull() == FeatureStatus.AVAILABLE) {
                        runCatching { client.warmup() }
                        speechClient = client
                        activeSpeechMode = mode
                        AppLog.i("ML Kit GenAI Speech Recognition downloaded & ready: ${mode.label} ($tag)")
                        return ModeProbeResult(true, "AVAILABLE ($tag)")
                    }
                    runCatching { client.close() }
                    return ModeProbeResult(false, downloadErr?.let { "download failed: $it" } ?: "download incomplete")
                }

                else -> {
                    lastSummary = "${featureStatusName(status)} ($tag)"
                    runCatching { client.close() }
                }
            }
        }
        return ModeProbeResult(false, lastSummary)
    }

    private fun detectAndroidSpeechFallback(context: Context): SpeechMode {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S &&
            runCatching { AndroidSpeechRecognizer.isOnDeviceRecognitionAvailable(context) }.getOrDefault(false)
        ) {
            return SpeechMode.ANDROID_ON_DEVICE
        }
        if (runCatching { AndroidSpeechRecognizer.isRecognitionAvailable(context) }.getOrDefault(false)) {
            return SpeechMode.ANDROID_PLATFORM
        }
        return SpeechMode.NONE
    }

    private suspend fun ensurePromptReady(allowDownload: Boolean): String {
        if (promptReady && promptClient != null) return "AVAILABLE"
        val model = promptClient ?: runCatching { Generation.getClient() }
            .onFailure { AppLog.w("Generation.getClient() failed: ${formatShortError(it)}") }
            .getOrNull() ?: return "client error"
        promptClient = model
        val st = runCatching { model.checkStatus() }
            .onFailure { AppLog.w("Gemini Nano Prompt checkStatus failed: ${formatShortError(it)}") }
            .getOrElse { return "error: ${formatShortError(it)}" }

        return when (st) {
            FeatureStatus.AVAILABLE -> {
                promptReady = true
                runCatching { model.warmup() }
                AppLog.i("ML Kit GenAI Prompt API (Gemini Nano cleanup) ready")
                "AVAILABLE"
            }

            FeatureStatus.DOWNLOADABLE, FeatureStatus.DOWNLOADING -> {
                if (!allowDownload) return featureStatusName(st)
                runCatching {
                    model.download().collect { ds ->
                        if (ds is DownloadStatus.DownloadCompleted) {
                            promptReady = true
                        }
                    }
                }
                if (promptReady || runCatching { model.checkStatus() }.getOrNull() == FeatureStatus.AVAILABLE) {
                    promptReady = true
                    runCatching { model.warmup() }
                    AppLog.i("ML Kit GenAI Prompt API (Gemini Nano cleanup) downloaded & ready")
                    "AVAILABLE"
                } else {
                    featureStatusName(st)
                }
            }

            else -> {
                promptReady = false
                AppLog.i("ML Kit GenAI Prompt API unavailable on this device (${featureStatusName(st)})")
                featureStatusName(st)
            }
        }
    }

    /** Whether the on-device ML Kit GenAI Prompt API (Gemini Nano on AICore) is currently ready. */
    val isPromptReady: Boolean get() = promptReady && promptClient != null

    /**
     * Runs an arbitrary prompt locally on Gemini Nano (via ML Kit GenAI Prompt API / AICore).
     * Returns `null` if AICore / Gemini Nano Prompt is unavailable or fails.
     */
    suspend fun generatePromptResponse(
        context: Context,
        prompt: String,
        maxOutputTokens: Int = 220,
    ): String? {
        if (!promptReady || promptClient == null) {
            initMutex.withLock {
                if (!promptReady || promptClient == null) {
                    ensurePromptReady(allowDownload = false)
                }
            }
        }
        val model = promptClient ?: return null
        if (!promptReady) return null
        return runCatching {
            val req = generateContentRequest(TextPart(prompt)) {
                temperature = 0.05f
                this.maxOutputTokens = maxOutputTokens
                enableThinking = false
            }
            model.generateContent(req).candidates.firstOrNull()?.text?.trim()?.takeIf { it.isNotEmpty() }
        }.onFailure { e ->
            AppLog.w("Gemini Nano prompt execution failed (${e.message})")
        }.getOrNull()
    }

    private suspend fun runGeminiNanoCleanup(rawTranscript: String): String? {
        val model = promptClient ?: return null
        if (!promptReady) return null
        val prompt = buildCleanupPrompt(rawTranscript)
        return runCatching {
            val req = generateContentRequest(TextPart(prompt)) {
                temperature = 0.1f
                maxOutputTokens = 160
                enableThinking = false
            }
            val resp = model.generateContent(req)
            val candidate = resp.candidates.firstOrNull()?.text.orEmpty()
            sanitizeCleanedTranscript(candidate, fallbackRaw = rawTranscript)
        }.onFailure { e ->
            AppLog.w("Gemini Nano transcript cleanup skipped (${e.message})")
        }.getOrNull()
    }

    private fun publishReadyStatus() {
        val mode = activeSpeechMode
        val cleanupTag = if (promptReady) " + Gemini Nano Cleanup" else ""
        _status.value = EngineStatus(
            phase = EnginePhase.READY,
            speechMode = mode,
            cleanupAvailable = promptReady,
            detail = "${mode.label}$cleanupTag",
            diagnostic = lastDiagnostic,
        )
    }

    private fun queryPackageVersionCode(context: Context, packageName: String): Long? =
        runCatching {
            val info = context.packageManager.getPackageInfo(packageName, 0)
            if (info.applicationInfo?.enabled == false) return null
            PackageInfoCompat.getLongVersionCode(info)
        }.getOrNull()

    private fun featureStatusName(status: Int?): String = when (status) {
        FeatureStatus.AVAILABLE -> "AVAILABLE"
        FeatureStatus.DOWNLOADABLE -> "DOWNLOADABLE"
        FeatureStatus.DOWNLOADING -> "DOWNLOADING"
        FeatureStatus.UNAVAILABLE -> "UNAVAILABLE"
        else -> "UNKNOWN($status)"
    }

    private fun formatShortError(t: Throwable): String {
        val msg = t.message?.trim().orEmpty()
        return if (msg.isNotEmpty()) msg.take(90) else t.javaClass.simpleName
    }

    private fun describeAndroidSpeechError(errorCode: Int): String = when (errorCode) {
        AndroidSpeechRecognizer.ERROR_AUDIO -> "Audio recording error"
        AndroidSpeechRecognizer.ERROR_CLIENT -> "Speech client error"
        AndroidSpeechRecognizer.ERROR_INSUFFICIENT_PERMISSIONS -> "Microphone permission required"
        AndroidSpeechRecognizer.ERROR_NETWORK,
        AndroidSpeechRecognizer.ERROR_NETWORK_TIMEOUT,
        -> "Network error during speech recognition"
        AndroidSpeechRecognizer.ERROR_NO_MATCH -> "No speech detected — try speaking a bit louder"
        AndroidSpeechRecognizer.ERROR_RECOGNIZER_BUSY -> "Speech recognizer is busy — try again"
        AndroidSpeechRecognizer.ERROR_SERVER -> "Speech recognition service error"
        AndroidSpeechRecognizer.ERROR_SPEECH_TIMEOUT -> "No speech heard — try again"
        else -> "Speech recognition error ($errorCode)"
    }

    private fun prefs(context: Context): SharedPreferences =
        context.applicationContext.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)

    // ---- Pure testable helpers ----

    /**
     * Strips Android 14+ Regional Preferences Unicode extensions (e.g. `en-US-u-fw-mon-mu-celsius`)
     * so `SpeechRecognizer.getFeatureStatus()` exact language-tag matching works in `MODE_BASIC`.
     */
    internal fun sanitizeLocale(locale: Locale): Locale {
        val lang = locale.language.ifBlank { "en" }
        val country = locale.country
        return runCatching {
            Locale.Builder()
                .setLanguage(lang)
                .apply { if (country.isNotBlank()) setRegion(country) }
                .build()
        }.getOrElse { Locale.US }
    }

    /**
     * Builds an ordered, deduplicated list of clean BCP-47 locales to probe with ML Kit Speech
     * Recognition (`MODE_BASIC` matches `toLanguageTag()` strictly against installed language packs).
     */
    internal fun resolveCandidateLocales(defaultLocale: Locale): List<Locale> {
        val clean = sanitizeLocale(defaultLocale)
        val out = LinkedHashMap<String, Locale>()
        out[clean.toLanguageTag()] = clean
        if (clean.language.equals("en", ignoreCase = true) && !clean.country.equals("US", ignoreCase = true)) {
            out[Locale.US.toLanguageTag()] = Locale.US
        } else if (!clean.toLanguageTag().equals(Locale.US.toLanguageTag(), ignoreCase = true)) {
            out[Locale.US.toLanguageTag()] = Locale.US
        }
        return out.values.toList()
    }

    internal fun buildDiagnosticSummary(
        ttsVersion: Long?,
        aicoreVersion: Long?,
        localeTag: String,
        advancedSummary: String,
        basicSummary: String,
        promptSummary: String,
    ): String {
        val ttsPart = when {
            ttsVersion == null -> "Google Speech(tts): missing/disabled"
            ttsVersion < GOOGLE_TTS_MIN_VERSION_CODE -> "Google Speech(tts): v$ttsVersion (needs >=$GOOGLE_TTS_MIN_VERSION_CODE)"
            else -> "Google Speech(tts): v$ttsVersion"
        }
        val aicorePart = if (aicoreVersion != null) "AICore: v$aicoreVersion" else "AICore: not detected"
        val mlKitPart = if (basicSummary == "skipped") {
            "ML Kit Adv=$advancedSummary"
        } else {
            "ML Kit Adv=$advancedSummary, Basic=$basicSummary"
        }
        return "$ttsPart • $aicorePart • Locale=$localeTag • $mlKitPart • Prompt=$promptSummary"
    }

    internal fun buildCleanupPrompt(rawTranscript: String): String =
        "Clean up this voice-dictated text message reply. Remove filler words (um, uh, ah, like, you know), " +
            "fix false starts, punctuation, and capitalization while preserving the exact meaning and casual tone. " +
            "Output ONLY the cleaned message text with no quotes or extra commentary.\n\n" +
            "Dictated text: ${rawTranscript.trim()}"

    internal fun sanitizeCleanedTranscript(candidate: String, fallbackRaw: String): String {
        val trimmed = candidate
            .trim()
            .removePrefix("Cleaned text:")
            .removePrefix("Cleaned message:")
            .removePrefix("Reply:")
            .trim()
            .trim('"', '\'', '“', '”')
            .replace(Regex("\\s+"), " ")
            .trim()
        if (trimmed.isEmpty()) return fallbackRaw.trim()
        // Guard against hallucinated long essays replacing a short spoken message.
        if (trimmed.length > maxOf(fallbackRaw.length * 2 + 40, 280)) {
            return fallbackRaw.trim()
        }
        return trimmed
    }

    internal fun combineTranscriptSegments(finalized: List<String>, partial: String): String =
        buildList {
            for (seg in finalized) {
                val s = seg.trim()
                if (s.isNotEmpty()) add(s)
            }
            val p = partial.trim()
            if (p.isNotEmpty()) add(p)
        }.joinToString(" ").replace(Regex("\\s+"), " ").trim()

    internal fun normalizeAudioLevel(rawLevel: Int): Float =
        (rawLevel.coerceIn(0, 100) / 100f).coerceIn(0.05f, 1f)

    internal fun buildEngineLabel(mode: SpeechMode, cleanedByGeminiNano: Boolean): String = when (mode) {
        SpeechMode.ADVANCED -> if (cleanedByGeminiNano) "Gemini Nano ASR + Cleanup" else "Gemini Nano ASR (MODE_ADVANCED)"
        SpeechMode.BASIC -> if (cleanedByGeminiNano) "On-Device ASR + Gemini Nano Cleanup" else "On-Device ASR (MODE_BASIC)"
        SpeechMode.ANDROID_ON_DEVICE -> if (cleanedByGeminiNano) "Android On-Device + Gemini Nano Cleanup" else "Android On-Device Speech"
        SpeechMode.ANDROID_PLATFORM -> if (cleanedByGeminiNano) "Android Speech + Gemini Nano Cleanup" else "Android SpeechRecognizer"
        SpeechMode.NONE -> "Speech Unavailable"
    }

    /** Returns true when dictation should attempt the car's AAP microphone instead of the phone's. */
    internal fun resolveEffectiveMicSource(
        preference: MicSourcePreference,
        carMicAvailable: Boolean,
    ): Boolean = when (preference) {
        MicSourcePreference.PHONE_ONLY -> false
        MicSourcePreference.AUTO,
        MicSourcePreference.CAR_ONLY,
        -> carMicAvailable
    }

    /** Classifies why a car microphone recording produced no usable audio, or null if audio flowed. */
    internal fun diagnoseCarMicFailure(stats: CarMicSessionStats): String? = when {
        stats.opened == false ->
            "Car mic refused (status=${stats.responseStatus ?: "err"})"
        stats.packetsReceived == 0 -> if (stats.opened == true) {
            "Car mic opened (status=${stats.responseStatus ?: 0}) but sent 0 audio packets"
        } else {
            "Car mic did not respond or send audio"
        }
        stats.nonZeroPackets == 0 ->
            "Car mic sent digital silence (${stats.packetsReceived} pkts, all zeros)"
        else -> null
    }

    /**
     * Returns true when an [MicSourcePreference.AUTO] session should automatically fall back
     * to the phone's microphone after a failed car mic attempt.
     */
    internal fun shouldFallbackToPhoneMic(
        stats: CarMicSessionStats,
        streamError: String?,
    ): Boolean {
        if (diagnoseCarMicFailure(stats) != null) return true
        if (stats.pipeWriteErrors > 0) return true
        val err = streamError.orEmpty()
        return err.contains("INVALID_REQUEST", ignoreCase = true) ||
            err.contains("Audio recording error", ignoreCase = true)
    }
}

