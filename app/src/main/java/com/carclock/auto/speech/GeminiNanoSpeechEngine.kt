package com.carclock.auto.speech

import android.Manifest
import android.content.Context
import android.content.SharedPreferences
import android.content.pm.PackageManager
import android.os.Handler
import android.os.Looper
import android.os.ParcelFileDescriptor
import android.os.SystemClock
import androidx.core.content.ContextCompat
import com.carclock.auto.AppLog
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
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import kotlinx.coroutines.sync.Mutex
import kotlinx.coroutines.sync.withLock
import java.io.OutputStream
import java.util.Locale
import java.util.concurrent.atomic.AtomicBoolean

/**
 * Rambler-style on-device speech recognition & cleanup pipeline powered by Google's
 * **ML Kit GenAI APIs (Gemini Nano via Android AICore)**:
 *
 * 1. **Streaming Transcription (`com.google.mlkit:genai-speech-recognition`)**:
 *    - Prefers `MODE_ADVANCED` (Gemini Nano high-accuracy multilingual streaming ASR) on
 *      flagship Android devices (Pixel 9/10/11, supported Snapdragon/Dimensity),
 *    - Automatically falls back to `MODE_BASIC` (standard on-device dictation) on devices
 *      where `MODE_ADVANCED` is unavailable.
 *    - Pipes live 16 kHz mono 16-bit PCM straight from the car's AAP [CarMicBridge] via
 *      `AudioSource.fromPfd(readFd, AudioSource.Mode.STREAMING)` when connected to a car, or
 *      uses `AudioSource.fromMic()` when dictating on the phone.
 *
 * 2. **Local LLM Cleanup (`com.google.mlkit:genai-prompt`)**:
 *    - Uses Gemini Nano on AICore to remove filler words ("um", "uh", false starts) and polish
 *      punctuation/capitalization locally without inflating the APK or managing model weights.
 *    - Falls back seamlessly to the raw transcript when Gemini Nano Prompt API is unavailable
 *      or disabled by the user.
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
        NONE("Unavailable", "ASR Unavailable"),
    }

    data class EngineStatus(
        val phase: EnginePhase = EnginePhase.UNCHECKED,
        val speechMode: SpeechMode = SpeechMode.NONE,
        val cleanupAvailable: Boolean = false,
        val detail: String = "Checking Android AICore / Gemini Nano…",
        val downloadBytes: Long = 0L,
    )

    data class DictationResult(
        val rawText: String,
        val text: String,
        val engineLabel: String,
        val cleanedByGeminiNano: Boolean,
        val latencyMs: Long,
    )

    private const val PREFS_NAME = "carclock_genai_speech"
    private const val KEY_CLEANUP_ENABLED = "gemini_nano_cleanup_enabled"
    private const val MAX_CAR_MIC_DURATION_MS = 18_000L
    private const val CAR_MIC_SILENCE_STOP_MS = 2_400L
    private const val CAR_MIC_MIN_RECORD_MS = 1_400L
    private const val CAR_MIC_SPEECH_RMS_THRESHOLD = 0.045f

    private val main = Handler(Looper.getMainLooper())
    private val scope = CoroutineScope(SupervisorJob() + Dispatchers.IO)
    private val initMutex = Mutex()

    private val _status = MutableStateFlow(EngineStatus())
    val status: StateFlow<EngineStatus> = _status.asStateFlow()

    @Volatile
    private var speechClient: SpeechRecognizer? = null
    @Volatile
    private var activeSpeechMode: SpeechMode = SpeechMode.NONE
    @Volatile
    private var promptClient: GenerativeModel? = null
    @Volatile
    private var promptReady: Boolean = false

    @Volatile
    private var activeDictationJob: Job? = null
    @Volatile
    private var activeStopAction: (() -> Unit)? = null

    fun isCleanupEnabled(context: Context): Boolean =
        prefs(context).getBoolean(KEY_CLEANUP_ENABLED, true)

    fun setCleanupEnabled(context: Context, enabled: Boolean) {
        prefs(context).edit().putBoolean(KEY_CLEANUP_ENABLED, enabled).apply()
    }

    /**
     * Checks AICore feature status for ML Kit GenAI Speech Recognition (`MODE_ADVANCED` with
     * `MODE_BASIC` fallback) and ML Kit GenAI Prompt API (Gemini Nano cleanup), triggering
     * on-device AICore model downloads automatically if `DOWNLOADABLE`.
     */
    fun prepareAsync(context: Context, forceDownload: Boolean = false) {
        val appCtx = context.applicationContext
        scope.launch {
            ensureInitialized(appCtx, allowDownload = forceDownload || _status.value.phase == EnginePhase.UNCHECKED)
        }
    }

    /**
     * Starts a streaming dictation session using the car's AAP microphone (piped via
     * `AudioSource.fromPfd` in `STREAMING` mode) when connected, or the phone's built-in
     * microphone (`AudioSource.fromMic()`).
     */
    fun startDictation(
        context: Context,
        onStarted: (sourceLabel: String, modeLabel: String) -> Unit,
        onLevel: (Float) -> Unit,
        onPartial: (String) -> Unit,
        onCleaningUp: (rawText: String) -> Unit,
        onResult: (DictationResult) -> Unit,
        onError: (String) -> Unit,
    ) {
        val appCtx = context.applicationContext
        val carMic = CarMicBridge.current()
        if (carMic == null && ContextCompat.checkSelfPermission(appCtx, Manifest.permission.RECORD_AUDIO) != PackageManager.PERMISSION_GRANTED) {
            main.post { onError("Grant Microphone permission in CarClock Auto first") }
            return
        }

        cancelDictation()

        activeDictationJob = scope.launch {
            val startedMs = SystemClock.elapsedRealtime()
            val ready = ensureInitialized(appCtx, allowDownload = true)
            val recognizer = speechClient
            if (!ready || recognizer == null) {
                val msg = _status.value.detail.ifBlank { "On-device ML Kit Speech Recognition is unavailable on this device" }
                main.post { onError(msg) }
                return@launch
            }

            val mode = activeSpeechMode
            val sourceLabel = if (carMic != null) "Car Microphone" else "Phone Microphone"
            main.post { onStarted(sourceLabel, mode.shortLabel) }

            val finalizedSegments = ArrayList<String>()
            var latestPartial = ""
            var streamError: String? = null
            val stopped = AtomicBoolean(false)

            var carWriteStream: OutputStream? = null
            var readFd: ParcelFileDescriptor? = null
            var writeFd: ParcelFileDescriptor? = null

            fun closeCarMicPipe() {
                if (stopped.compareAndSet(false, true)) {
                    carMic?.let { runCatching { it.closeMic() } }
                    runCatching { carWriteStream?.flush() }
                    runCatching { carWriteStream?.close() }
                    carWriteStream = null
                    runCatching { writeFd?.close() }
                    writeFd = null
                }
            }

            activeStopAction = {
                if (carMic != null) {
                    closeCarMicPipe()
                } else {
                    if (stopped.compareAndSet(false, true)) {
                        scope.launch { runCatching { recognizer.stopRecognition() } }
                    }
                }
            }

            try {
                val audioSource = if (carMic != null) {
                    val pipe = ParcelFileDescriptor.createPipe()
                    readFd = pipe[0]
                    writeFd = pipe[1]
                    val out = ParcelFileDescriptor.AutoCloseOutputStream(pipe[1])
                    carWriteStream = out
                    val inputRate = carMic.sampleRate
                    val micStartMs = SystemClock.elapsedRealtime()
                    var heardSpeech = false
                    var lastSpeechMs = micStartMs

                    carMic.openMic(
                        onOpened = { ok ->
                            if (!ok) {
                                AppLog.w("Car microphone open refused during ML Kit GenAI dictation")
                                closeCarMicPipe()
                            }
                        },
                        onData = { data, offset, length ->
                            if (stopped.get() || length <= 0) return@openMic
                            val pcm16k = if (inputRate != WavEncoder.TARGET_SAMPLE_RATE) {
                                val slice = data.copyOfRange(offset, offset + length)
                                WavEncoder.resampleMonoPcm16(slice, inputRate, WavEncoder.TARGET_SAMPLE_RATE)
                            } else {
                                data.copyOfRange(offset, offset + length)
                            }
                            val rms = WavEncoder.computeNormalizedLevel(pcm16k, 0, pcm16k.size)
                            main.post { onLevel(rms) }

                            val now = SystemClock.elapsedRealtime()
                            if (rms >= CAR_MIC_SPEECH_RMS_THRESHOLD) {
                                heardSpeech = true
                                lastSpeechMs = now
                            }

                            runCatching { out.write(pcm16k) }
                                .onFailure { closeCarMicPipe() }

                            val elapsed = now - micStartMs
                            val silenceElapsed = now - lastSpeechMs
                            if (elapsed >= MAX_CAR_MIC_DURATION_MS ||
                                (heardSpeech && elapsed >= CAR_MIC_MIN_RECORD_MS && silenceElapsed >= CAR_MIC_SILENCE_STOP_MS)
                            ) {
                                closeCarMicPipe()
                            }
                        },
                    )
                    // AudioSource takes ownership of readFd.
                    AudioSource.fromPfd(pipe[0], AudioSource.Mode.STREAMING)
                } else {
                    AudioSource.fromMic()
                }

                val request = speechRecognizerRequest {
                    this.audioSource = audioSource
                }

                recognizer.startRecognition(request).collect { response ->
                    when (response) {
                        is SpeechRecognizerResponse.AudioLevelResponse -> {
                            val lvl = normalizeAudioLevel(response.audioLevel)
                            main.post { onLevel(lvl) }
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
                            AppLog.w("ML Kit GenAI Speech Recognition error: $streamError")
                        }
                    }
                }
            } catch (ce: CancellationException) {
                throw ce
            } catch (e: Exception) {
                AppLog.w("ML Kit GenAI dictation failed: ${e.message}", e)
                streamError = e.message ?: "Speech recognition failed"
            } finally {
                closeCarMicPipe()
                activeStopAction = null
                if (carMic == null && readFd != null) {
                    runCatching { readFd?.close() }
                }
            }

            val rawTranscript = combineTranscriptSegments(finalizedSegments, latestPartial)
            if (rawTranscript.isBlank()) {
                val err = streamError ?: "No speech detected — try speaking a bit louder"
                main.post { onError(err) }
                return@launch
            }

            // Step 2 (Rambler-style pipeline): polish transcript locally with Gemini Nano Prompt API
            var finalText = rawTranscript
            var cleanedByNano = false
            val shouldCleanup = isCleanupEnabled(appCtx) && promptReady && promptClient != null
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
            AppLog.i("ML Kit GenAI dictation (${elapsedMs}ms, $engineLabel): \"$finalText\"")
            main.post {
                onResult(
                    DictationResult(
                        rawText = rawTranscript,
                        text = finalText,
                        engineLabel = engineLabel,
                        cleanedByGeminiNano = cleanedByNano,
                        latencyMs = elapsedMs,
                    ),
                )
            }
        }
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

    private suspend fun ensureInitialized(context: Context, allowDownload: Boolean): Boolean =
        initMutex.withLock {
            if (speechClient != null && activeSpeechMode != SpeechMode.NONE) {
                // Also lazily check prompt readiness if not ready yet.
                if (!promptReady && isCleanupEnabled(context)) {
                    ensurePromptReady(allowDownload = false)
                }
                publishReadyStatus()
                return true
            }

            _status.value = _status.value.copy(
                phase = EnginePhase.PREPARING,
                detail = "Checking Gemini Nano Speech Recognition (AICore)…",
            )

            // 1. Try MODE_ADVANCED (Gemini Nano) first, then automatically fall back to MODE_BASIC.
            val advancedOk = tryInitializeSpeechMode(
                mode = SpeechMode.ADVANCED,
                modeConst = SpeechRecognizerOptions.Mode.MODE_ADVANCED,
                allowDownload = allowDownload,
            )
            val speechOk = if (advancedOk) {
                true
            } else {
                AppLog.i("ML Kit GenAI MODE_ADVANCED unavailable on this device — falling back to MODE_BASIC")
                tryInitializeSpeechMode(
                    mode = SpeechMode.BASIC,
                    modeConst = SpeechRecognizerOptions.Mode.MODE_BASIC,
                    allowDownload = allowDownload,
                )
            }

            if (!speechOk) {
                _status.value = EngineStatus(
                    phase = EnginePhase.UNAVAILABLE,
                    speechMode = SpeechMode.NONE,
                    cleanupAvailable = false,
                    detail = "ML Kit Speech Recognition unavailable (update Google Play Services & Android AICore)",
                )
                return false
            }

            // 2. Check / prepare Gemini Nano Prompt API for local filler-word & punctuation cleanup.
            ensurePromptReady(allowDownload = allowDownload)
            publishReadyStatus()
            return true
        }

    private suspend fun tryInitializeSpeechMode(
        mode: SpeechMode,
        modeConst: Int,
        allowDownload: Boolean,
    ): Boolean {
        val options = speechRecognizerOptions {
            locale = Locale.getDefault()
            preferredMode = modeConst
        }
        val client = runCatching { SpeechRecognition.getClient(options) }
            .onFailure { AppLog.w("SpeechRecognition.getClient(${mode.name}) failed: ${it.message}") }
            .getOrNull() ?: return false

        val status = runCatching { client.checkStatus() }
            .onFailure { AppLog.w("SpeechRecognition.checkStatus(${mode.name}) failed: ${it.message}") }
            .getOrNull()

        when (status) {
            FeatureStatus.AVAILABLE -> {
                runCatching { client.warmup() }
                speechClient = client
                activeSpeechMode = mode
                AppLog.i("ML Kit GenAI Speech Recognition ready: ${mode.label}")
                return true
            }

            FeatureStatus.DOWNLOADABLE, FeatureStatus.DOWNLOADING -> {
                if (!allowDownload) {
                    runCatching { client.close() }
                    return false
                }
                _status.value = EngineStatus(
                    phase = EnginePhase.PREPARING,
                    speechMode = mode,
                    detail = "Downloading ${mode.shortLabel} via Android AICore…",
                )
                var downloaded = false
                runCatching {
                    client.download().collect { ds ->
                        when (ds) {
                            is DownloadStatus.DownloadStarted -> {
                                _status.value = _status.value.copy(
                                    phase = EnginePhase.PREPARING,
                                    detail = "Downloading ${mode.shortLabel} (${ds.bytesToDownload / (1024 * 1024)} MB via AICore)…",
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
                                AppLog.w("AICore download failed for ${mode.label}: ${ds.e.message}")
                            }
                        }
                    }
                }.onFailure { AppLog.w("AICore download flow error for ${mode.label}: ${it.message}") }

                if (downloaded || runCatching { client.checkStatus() }.getOrNull() == FeatureStatus.AVAILABLE) {
                    runCatching { client.warmup() }
                    speechClient = client
                    activeSpeechMode = mode
                    AppLog.i("ML Kit GenAI Speech Recognition downloaded & ready: ${mode.label}")
                    return true
                }
                runCatching { client.close() }
                return false
            }

            else -> {
                runCatching { client.close() }
                return false
            }
        }
    }

    private suspend fun ensurePromptReady(allowDownload: Boolean) {
        if (promptReady && promptClient != null) return
        val model = promptClient ?: runCatching { Generation.getClient() }.getOrNull() ?: return
        promptClient = model
        val st = runCatching { model.checkStatus() }.getOrNull()
        when (st) {
            FeatureStatus.AVAILABLE -> {
                promptReady = true
                runCatching { model.warmup() }
                AppLog.i("ML Kit GenAI Prompt API (Gemini Nano cleanup) ready")
            }

            FeatureStatus.DOWNLOADABLE, FeatureStatus.DOWNLOADING -> {
                if (!allowDownload) return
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
                }
            }

            else -> {
                promptReady = false
                AppLog.i("ML Kit GenAI Prompt API unavailable on this device (raw transcripts will be used)")
            }
        }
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
        )
    }

    private fun prefs(context: Context): SharedPreferences =
        context.applicationContext.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)

    // ---- Pure testable helpers ----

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

    internal fun buildEngineLabel(mode: SpeechMode, cleanedByGeminiNano: Boolean): String = when {
        mode == SpeechMode.ADVANCED && cleanedByGeminiNano -> "Gemini Nano ASR + Cleanup"
        mode == SpeechMode.ADVANCED -> "Gemini Nano ASR (MODE_ADVANCED)"
        mode == SpeechMode.BASIC && cleanedByGeminiNano -> "On-Device ASR + Gemini Nano Cleanup"
        else -> "On-Device ASR (MODE_BASIC)"
    }
}
