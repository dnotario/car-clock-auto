package com.carclock.auto.speech

import android.content.Context
import com.carclock.auto.AppLog
import com.google.ai.edge.litertlm.Backend
import com.google.ai.edge.litertlm.Content
import com.google.ai.edge.litertlm.Contents
import com.google.ai.edge.litertlm.ConversationConfig
import com.google.ai.edge.litertlm.Engine
import com.google.ai.edge.litertlm.EngineConfig
import com.google.ai.edge.litertlm.ThinkingConfig
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import java.io.File
import java.util.concurrent.Executors

/**
 * On-device speech-to-text engine backed by Google's LiteRT-LM Kotlin SDK (`litertlm-android`)
 * running local multimodal Gemma `.litertlm` bundles (e.g. Gemma 4 E2B/E4B or Gemma 3n).
 *
 * All engine initialization, inference, and disposal are serialized onto a single background
 * thread (`gemma-asr-worker`).
 */
object GemmaSpeechRecognizer {

    enum class EnginePhase {
        NO_MODEL,
        LOADING,
        READY,
        ERROR,
    }

    data class EngineStatus(
        val phase: EnginePhase = EnginePhase.NO_MODEL,
        val modelName: String = "",
        val backendLabel: String = "",
        val detail: String = "No local Gemma model loaded",
    )

    data class TranscriptOutcome(
        val text: String,
        val engineLabel: String,
        val latencyMs: Long,
    )

    private val worker = Executors.newSingleThreadExecutor { runnable ->
        Thread(runnable, "gemma-asr-worker").apply { isDaemon = true }
    }

    private val _status = MutableStateFlow(EngineStatus())
    val status: StateFlow<EngineStatus> = _status.asStateFlow()

    // Owned exclusively by [worker].
    private var engine: Engine? = null
    private var loadedModelPath: String? = null
    private var loadedBackendLabel: String = ""

    /** Loads the selected local `.litertlm` Gemma model asynchronously if not already loaded. */
    fun ensureLoadedAsync(context: Context, forceReload: Boolean = false) {
        val appCtx = context.applicationContext
        val selected = GemmaModelManager.scan(appCtx)
        if (selected == null) {
            worker.execute {
                closeEngineOnWorker()
                _status.value = EngineStatus(
                    phase = EnginePhase.NO_MODEL,
                    detail = "Import or download a local Gemma .litertlm model",
                )
            }
            return
        }
        loadModelAsync(appCtx, selected.file, forceReload)
    }

    fun loadModelAsync(context: Context, modelFile: File, forceReload: Boolean = false) {
        val appCtx = context.applicationContext
        val path = modelFile.absolutePath
        worker.execute {
            if (!forceReload && engine != null && loadedModelPath == path) {
                return@execute
            }
            closeEngineOnWorker()
            if (!modelFile.isFile || modelFile.length() <= 1024L) {
                _status.value = EngineStatus(
                    phase = EnginePhase.ERROR,
                    modelName = modelFile.name,
                    detail = "Model file missing or incomplete",
                )
                return@execute
            }

            _status.value = EngineStatus(
                phase = EnginePhase.LOADING,
                modelName = modelFile.name,
                detail = "Loading ${modelFile.name}…",
            )

            val cacheDir = File(appCtx.cacheDir, "litertlm").apply { mkdirs() }.absolutePath
            val attempts = listOf(
                Triple(Backend.GPU(), Backend.CPU(), "GPU + CPU Audio"),
                Triple(Backend.CPU(), Backend.CPU(), "CPU"),
            )

            var lastError: Throwable? = null
            for ((textBackend, audioBackend, label) in attempts) {
                val cfg = EngineConfig(
                    modelPath = path,
                    backend = textBackend,
                    audioBackend = audioBackend,
                    maxNumTokens = 512,
                    cacheDir = cacheDir,
                )
                val candidate = Engine(cfg)
                try {
                    candidate.initialize()
                    engine = candidate
                    loadedModelPath = path
                    loadedBackendLabel = label
                    _status.value = EngineStatus(
                        phase = EnginePhase.READY,
                        modelName = modelFile.name,
                        backendLabel = label,
                        detail = "Ready (${modelFile.name} • $label)",
                    )
                    AppLog.i("Loaded local Gemma speech model ${modelFile.name} on $label")
                    return@execute
                } catch (t: Throwable) {
                    lastError = t
                    AppLog.w("LiteRT-LM init failed on $label: ${t.message}")
                }
            }

            _status.value = EngineStatus(
                phase = EnginePhase.ERROR,
                modelName = modelFile.name,
                detail = "Failed to load ${modelFile.name}: ${lastError?.message ?: "unknown error"}",
            )
        }
    }

    /**
     * Transcribes a 16 kHz mono WAV buffer using the local Gemma model on [worker].
     * Calls [onResult] or [onFailure] from the worker thread.
     */
    fun transcribeWavAsync(
        context: Context,
        wavBytes: ByteArray,
        onResult: (TranscriptOutcome) -> Unit,
        onFailure: (String) -> Unit,
    ) {
        val appCtx = context.applicationContext
        val selected = GemmaModelManager.selected.value ?: GemmaModelManager.scan(appCtx)
        if (selected == null) {
            onFailure("No local Gemma .litertlm model installed yet")
            return
        }

        worker.execute {
            if (engine == null || loadedModelPath != selected.file.absolutePath) {
                // Synchronously initialize on this worker thread before transcribing.
                val cacheDir = File(appCtx.cacheDir, "litertlm").apply { mkdirs() }.absolutePath
                closeEngineOnWorker()
                _status.value = EngineStatus(
                    phase = EnginePhase.LOADING,
                    modelName = selected.name,
                    detail = "Loading ${selected.name}…",
                )
                val ok = initializeSyncOnWorker(selected.file, cacheDir)
                if (!ok) {
                    onFailure(_status.value.detail)
                    return@execute
                }
            }

            val activeEngine = engine
            if (activeEngine == null) {
                onFailure("Gemma engine is not ready")
                return@execute
            }

            val startMs = System.currentTimeMillis()
            try {
                val convConfig = ConversationConfig(
                    systemInstruction = Contents.of(SYSTEM_TRANSCRIBE_PROMPT),
                )
                activeEngine.createConversation(convConfig).use { conversation ->
                    val prompt = Contents.of(
                        Content.AudioBytes(wavBytes),
                        Content.Text(USER_TRANSCRIBE_PROMPT),
                    )
                    val reply = conversation.sendMessage(
                        contents = prompt,
                        thinkingConfig = ThinkingConfig(enableThinking = false),
                    )
                    val cleaned = cleanTranscript(reply.toString())
                    val elapsed = System.currentTimeMillis() - startMs
                    if (cleaned.isEmpty()) {
                        onFailure("No spoken words detected in recording")
                    } else {
                        AppLog.i("Gemma transcribed ${cleaned.length} chars in ${elapsed}ms ($loadedBackendLabel)")
                        onResult(
                            TranscriptOutcome(
                                text = cleaned,
                                engineLabel = "Gemma Local ($loadedBackendLabel)",
                                latencyMs = elapsed,
                            ),
                        )
                    }
                }
            } catch (t: Throwable) {
                AppLog.w("Gemma audio transcription failed: ${t.message}", t)
                onFailure("Gemma transcription error: ${t.message ?: t.javaClass.simpleName}")
            }
        }
    }

    fun unloadAsync() {
        worker.execute {
            closeEngineOnWorker()
            _status.value = EngineStatus(
                phase = EnginePhase.NO_MODEL,
                detail = "Model unloaded",
            )
        }
    }

    private fun initializeSyncOnWorker(modelFile: File, cacheDir: String): Boolean {
        val attempts = listOf(
            Triple(Backend.GPU(), Backend.CPU(), "GPU + CPU Audio"),
            Triple(Backend.CPU(), Backend.CPU(), "CPU"),
        )
        var lastError: Throwable? = null
        for ((textBackend, audioBackend, label) in attempts) {
            val candidate = Engine(
                EngineConfig(
                    modelPath = modelFile.absolutePath,
                    backend = textBackend,
                    audioBackend = audioBackend,
                    maxNumTokens = 512,
                    cacheDir = cacheDir,
                ),
            )
            try {
                candidate.initialize()
                engine = candidate
                loadedModelPath = modelFile.absolutePath
                loadedBackendLabel = label
                _status.value = EngineStatus(
                    phase = EnginePhase.READY,
                    modelName = modelFile.name,
                    backendLabel = label,
                    detail = "Ready (${modelFile.name} • $label)",
                )
                return true
            } catch (t: Throwable) {
                lastError = t
            }
        }
        _status.value = EngineStatus(
            phase = EnginePhase.ERROR,
            modelName = modelFile.name,
            detail = "Failed to load ${modelFile.name}: ${lastError?.message ?: "error"}",
        )
        return false
    }

    private fun closeEngineOnWorker() {
        val current = engine
        engine = null
        loadedModelPath = null
        loadedBackendLabel = ""
        if (current != null) {
            runCatching { current.close() }
        }
    }

    /**
     * Pure helper: strips common assistant prefixes or surrounding quotes from Gemma's
     * speech-to-text output so the message is ready to send directly to SMS/WhatsApp.
     */
    fun cleanTranscript(raw: String): String {
        var text = raw.trim()
        val prefixes = listOf(
            "transcription:",
            "transcript:",
            "spoken text:",
            "speech:",
            "audio:",
        )
        for (prefix in prefixes) {
            if (text.lowercase().startsWith(prefix)) {
                text = text.substring(prefix.length).trim()
                break
            }
        }
        if (text.length >= 2 &&
            ((text.startsWith("\"") && text.endsWith("\"")) ||
                (text.startsWith("'") && text.endsWith("'")))
        ) {
            text = text.substring(1, text.length - 1).trim()
        }
        return text.replace(Regex("\\s+"), " ").trim()
    }

    private const val SYSTEM_TRANSCRIBE_PROMPT =
        "You are an exact speech-to-text transcriber for hands-free car messaging. Return only the spoken words with natural punctuation and no commentary."

    private const val USER_TRANSCRIBE_PROMPT =
        "Transcribe this spoken reply verbatim. Output only the message text."
}
