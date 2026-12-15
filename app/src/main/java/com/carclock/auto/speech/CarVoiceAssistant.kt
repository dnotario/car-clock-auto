package com.carclock.auto.speech

import android.content.Context
import android.content.SharedPreferences
import android.os.Handler
import android.os.Looper
import android.view.KeyEvent
import com.carclock.auto.AppLog
import com.carclock.auto.media.CarMediaHub
import com.carclock.auto.messaging.CarMessageSpeaker
import com.carclock.auto.messaging.CarMessageStore
import com.carclock.auto.messaging.CarSmsSender
import com.carclock.auto.nav.CarNavHub
import com.google.gson.JsonArray
import com.google.gson.JsonObject
import com.google.gson.JsonParser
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
import kotlinx.coroutines.withContext
import java.io.BufferedReader
import java.io.InputStreamReader
import java.net.HttpURLConnection
import java.net.URL
import java.net.URLEncoder
import java.util.concurrent.atomic.AtomicLong

/**
 * Unified LLM-powered in-car Voice Assistant supporting:
 * 1. **Navigation**: destination search & along-route POI search ([CarNavHub])
 * 2. **Messaging**: replying to active WhatsApp/SMS notifications ([CarMessageStore]) AND
 *    initiating new SMS messages via Android Contacts + `SmsManager` ([CarSmsSender]) with
 *    mandatory driver confirmation before sending, plus reading messages aloud ([CarMessageSpeaker])
 * 3. **Music**: searching & playing tracks/artists/albums/playlists/podcasts via Spotify Web API
 *    or Android `MediaController.playFromSearch` + playback transport controls ([CarMediaHub])
 *
 * LLM routing cascade:
 * - **On-device Gemini Nano** (`com.google.mlkit:genai-prompt` on Android AICore)
 * - **Optional Cloud Gemini API** (configurable API key + model in phone settings)
 * - **Deterministic local rule fallback** so voice commands always work offline on every phone.
 */
object CarVoiceAssistant {

    private const val PREFS_NAME = "carclock_voice_assistant"
    private const val KEY_BACKEND_MODE = "llm_backend_mode"
    private const val KEY_CLOUD_API_KEY = "cloud_gemini_api_key"
    private const val KEY_CLOUD_MODEL = "cloud_gemini_model"
    private const val KEY_SPEAK_CONFIRMATIONS = "speak_confirmations"

    const val DEFAULT_CLOUD_MODEL = "gemini-2.5-flash"
    private const val GEMINI_API_BASE = "https://generativelanguage.googleapis.com/v1beta/models"
    private const val CLOUD_CONNECT_TIMEOUT_MS = 8_000
    private const val CLOUD_READ_TIMEOUT_MS = 12_000

    enum class LlmBackendMode(val id: String, val label: String, val description: String) {
        AUTO(
            id = "auto",
            label = "Auto (Nano → Cloud)",
            description = "Prefers free on-device Gemini Nano, falls back to Cloud Gemini API when configured, then local rules.",
        ),
        CLOUD_FIRST(
            id = "cloud_first",
            label = "Cloud First",
            description = "Uses Cloud Gemini API when an API key is set, falling back to Gemini Nano then local rules.",
        ),
        ON_DEVICE_ONLY(
            id = "on_device",
            label = "On-Device Only",
            description = "Never sends transcripts to the cloud — uses Gemini Nano (AICore) + local rules only.",
        ),
        ;

        companion object {
            fun fromId(id: String?): LlmBackendMode =
                entries.firstOrNull { it.id.equals(id, ignoreCase = true) } ?: AUTO
        }
    }

    data class Config(
        val backendMode: LlmBackendMode = LlmBackendMode.AUTO,
        val cloudApiKey: String = "",
        val cloudModel: String = DEFAULT_CLOUD_MODEL,
        val speakConfirmations: Boolean = true,
    ) {
        val hasCloudApiKey: Boolean get() = cloudApiKey.isNotBlank()
    }

    enum class MediaCommand {
        PLAY,
        PAUSE,
        NEXT,
        PREVIOUS,
    }

    sealed interface VoiceIntent {
        data class Navigate(
            val destination: String,
            val alongRoute: Boolean = false,
        ) : VoiceIntent

        data class SendMessage(
            val recipient: String,
            val body: String,
            val channelHint: String? = null,
        ) : VoiceIntent

        data class ReadMessages(
            val recipient: String? = null,
        ) : VoiceIntent

        data class PlayMusic(
            val query: String,
            val mediaType: String? = null,
        ) : VoiceIntent

        data class MediaControl(
            val command: MediaCommand,
        ) : VoiceIntent

        data class Unknown(
            val transcript: String,
            val reason: String,
        ) : VoiceIntent
    }

    data class ClassifiedIntent(
        val intent: VoiceIntent,
        val backendLabel: String,
    )

    enum class ResultCategory {
        NAVIGATION,
        MUSIC,
        MESSAGING,
    }

    sealed interface AssistantPhase {
        data object Idle : AssistantPhase

        data class Listening(
            val sourceLabel: String,
            val modeLabel: String,
            val liveText: String,
        ) : AssistantPhase

        data class Thinking(
            val transcript: String,
            val backendLabel: String,
        ) : AssistantPhase

        data class ConfirmMessage(
            val recipientName: String,
            val recipientDetail: String,
            val channelLabel: String,
            val isWhatsApp: Boolean,
            val threadKey: String?,
            val phoneNumber: String?,
            val messageBody: String,
            val backendLabel: String,
        ) : AssistantPhase

        data class Completed(
            val title: String,
            val subtitle: String,
            val category: ResultCategory,
        ) : AssistantPhase

        data class Error(
            val message: String,
            val detail: String = "Voice Assistant",
        ) : AssistantPhase
    }

    private val main = Handler(Looper.getMainLooper())
    private val scope = CoroutineScope(SupervisorJob() + Dispatchers.IO)
    private val triggerSeq = AtomicLong(0L)

    @Volatile
    private var configLoaded = false
    @Volatile
    private var activeTaskJob: Job? = null
    @Volatile
    private var autoDismissJob: Job? = null

    private val _config = MutableStateFlow(Config())
    val config: StateFlow<Config> = _config.asStateFlow()

    private val _phase = MutableStateFlow<AssistantPhase>(AssistantPhase.Idle)
    val phase: StateFlow<AssistantPhase> = _phase.asStateFlow()

    private val _micLevel = MutableStateFlow(0f)
    val micLevel: StateFlow<Float> = _micLevel.asStateFlow()

    /** Incremented when a steering-wheel voice button or external caller triggers the assistant. */
    private val _externalTriggerToken = MutableStateFlow(0L)
    val externalTriggerToken: StateFlow<Long> = _externalTriggerToken.asStateFlow()

    fun ensureLoaded(context: Context) {
        if (configLoaded) return
        synchronized(this) {
            if (configLoaded) return
            val p = prefs(context)
            _config.value = Config(
                backendMode = LlmBackendMode.fromId(p.getString(KEY_BACKEND_MODE, LlmBackendMode.AUTO.id)),
                cloudApiKey = p.getString(KEY_CLOUD_API_KEY, "")?.trim().orEmpty(),
                cloudModel = p.getString(KEY_CLOUD_MODEL, DEFAULT_CLOUD_MODEL)?.trim().orEmpty()
                    .ifEmpty { DEFAULT_CLOUD_MODEL },
                speakConfirmations = p.getBoolean(KEY_SPEAK_CONFIRMATIONS, true),
            )
            configLoaded = true
        }
    }

    fun updateConfig(
        context: Context,
        backendMode: LlmBackendMode = _config.value.backendMode,
        cloudApiKey: String = _config.value.cloudApiKey,
        cloudModel: String = _config.value.cloudModel,
        speakConfirmations: Boolean = _config.value.speakConfirmations,
    ) {
        val cleanKey = cloudApiKey.trim()
        val cleanModel = cloudModel.trim().ifEmpty { DEFAULT_CLOUD_MODEL }
        val next = Config(
            backendMode = backendMode,
            cloudApiKey = cleanKey,
            cloudModel = cleanModel,
            speakConfirmations = speakConfirmations,
        )
        _config.value = next
        configLoaded = true
        prefs(context).edit()
            .putString(KEY_BACKEND_MODE, next.backendMode.id)
            .putString(KEY_CLOUD_API_KEY, next.cloudApiKey)
            .putString(KEY_CLOUD_MODEL, next.cloudModel)
            .putBoolean(KEY_SPEAK_CONFIRMATIONS, next.speakConfirmations)
            .apply()
    }

    /** Returns true for car steering-wheel / head-unit voice assistant hardware buttons. */
    fun isVoiceTriggerKeyCode(keyCode: Int): Boolean = when (keyCode) {
        KeyEvent.KEYCODE_VOICE_ASSIST,
        KeyEvent.KEYCODE_ASSIST,
        KeyEvent.KEYCODE_SEARCH,
        -> true
        else -> false
    }

    /** Called by [com.carclock.auto.car.CarClockSession] when the steering-wheel voice button is pressed. */
    fun requestExternalTrigger() {
        _externalTriggerToken.value = triggerSeq.incrementAndGet()
    }

    /**
     * Toggles the unified voice assistant:
     * - If currently listening, finishes early and processes the transcript.
     * - If already thinking, ignores repeated taps.
     * - Otherwise starts streaming speech recognition and routes the result through the LLM.
     */
    fun toggleListening(context: Context, focusedThread: CarMessageStore.ConversationThread? = null) {
        val cur = _phase.value
        if (cur is AssistantPhase.Listening) {
            finishListening()
            return
        }
        if (cur is AssistantPhase.Thinking) return
        startListening(context, focusedThread)
    }

    fun startListening(context: Context, focusedThread: CarMessageStore.ConversationThread? = null) {
        val appCtx = context.applicationContext
        ensureLoaded(appCtx)
        cancelInternal(resetToIdle = false)
        CarMessageSpeaker.stop()

        _micLevel.value = 0f
        _phase.value = AssistantPhase.Listening(
            sourceLabel = "Opening microphone…",
            modeLabel = GeminiNanoSpeechEngine.status.value.speechMode.shortLabel,
            liveText = "",
        )

        GeminiNanoSpeechEngine.startDictation(
            context = appCtx,
            skipCleanup = true,
            onStarted = { sourceLabel, modeLabel ->
                main.post {
                    _phase.value = AssistantPhase.Listening(
                        sourceLabel = sourceLabel,
                        modeLabel = modeLabel,
                        liveText = "",
                    )
                }
            },
            onLevel = { lvl ->
                main.post { _micLevel.value = lvl }
            },
            onPartial = { live ->
                main.post {
                    val cur = _phase.value
                    if (cur is AssistantPhase.Listening) {
                        _phase.value = cur.copy(liveText = live)
                    }
                }
            },
            onCleaningUp = { raw ->
                main.post {
                    _micLevel.value = 0f
                    _phase.value = AssistantPhase.Thinking(raw, resolveActiveBackendLabel(appCtx))
                }
            },
            onResult = { res ->
                val spoken = res.text.ifBlank { res.rawText }.trim()
                if (spoken.isEmpty()) {
                    showError("Didn't catch that — try again")
                } else {
                    processTranscript(appCtx, spoken, focusedThread)
                }
            },
            onError = { err ->
                showError(err)
            },
        )
    }

    /** Stops recording early and immediately classifies the partial transcript. */
    fun finishListening() {
        if (_phase.value is AssistantPhase.Listening) {
            GeminiNanoSpeechEngine.finishDictation()
        }
    }

    /** Cancels active listening, thinking, or pending message confirmation. */
    fun cancel() {
        cancelInternal(resetToIdle = true)
    }

    /**
     * Classifies and executes a text transcript directly (also used by the phone app's
     * "Test Voice Command" tool so users can test LLM routing without speaking).
     */
    fun processTranscript(
        context: Context,
        transcript: String,
        focusedThread: CarMessageStore.ConversationThread? = null,
    ) {
        val appCtx = context.applicationContext
        ensureLoaded(appCtx)
        val clean = transcript.trim()
        if (clean.isEmpty()) {
            showError("Speak or type a command first")
            return
        }

        cancelAutoDismiss()
        activeTaskJob?.cancel()
        _micLevel.value = 0f
        _phase.value = AssistantPhase.Thinking(clean, resolveActiveBackendLabel(appCtx))

        activeTaskJob = scope.launch {
            try {
                val threads = CarMessageStore.conversations.value
                val nowPlaying = CarMediaHub.nowPlaying.value
                val classified = classifyIntent(
                    context = appCtx,
                    transcript = clean,
                    activeSenders = threads.map { it.title }.distinct().take(6),
                    nowPlayingTitle = nowPlaying?.let {
                        listOf(it.title, it.artist).filter { s -> s.isNotBlank() }.joinToString(" by ")
                    },
                    focusedThread = focusedThread,
                )
                AppLog.i("VoiceAssistant [${classified.backendLabel}]: \"$clean\" -> ${classified.intent}")
                executeIntent(appCtx, classified, focusedThread)
            } catch (ce: CancellationException) {
                throw ce
            } catch (e: Exception) {
                AppLog.w("VoiceAssistant failed: ${e.message}", e)
                showError(e.message ?: "Voice command failed")
            }
        }
    }

    /** Sends the pending [AssistantPhase.ConfirmMessage] via notification direct-reply or SmsManager. */
    fun confirmPendingMessage(context: Context) {
        val pending = _phase.value as? AssistantPhase.ConfirmMessage ?: return
        val appCtx = context.applicationContext
        CarMessageSpeaker.stop()

        val sentOk: Boolean
        val errorMsg: String?
        if (pending.threadKey != null) {
            sentOk = CarMessageStore.sendReply(appCtx, pending.threadKey, pending.messageBody)
            errorMsg = if (sentOk) null else "Could not send reply to ${pending.recipientName}"
        } else if (pending.phoneNumber != null) {
            val res = CarSmsSender.sendSms(appCtx, pending.phoneNumber, pending.messageBody)
            sentOk = res.isSuccess
            errorMsg = res.exceptionOrNull()?.message
        } else {
            sentOk = false
            errorMsg = "No recipient address available"
        }

        if (sentOk) {
            showCompleted(
                title = "Sent to ${pending.recipientName}",
                subtitle = "${pending.channelLabel} • “${pending.messageBody}”",
                category = ResultCategory.MESSAGING,
            )
        } else {
            showError(errorMsg ?: "Could not send message")
        }
    }

    /** Human-readable summary of which LLM backend will run next. */
    fun resolveActiveBackendLabel(context: Context): String {
        ensureLoaded(context)
        val cfg = _config.value
        val nanoReady = GeminiNanoSpeechEngine.isPromptReady
        return when (cfg.backendMode) {
            LlmBackendMode.AUTO -> when {
                nanoReady -> "Gemini Nano (On-Device)"
                cfg.hasCloudApiKey -> "Gemini Cloud (${cfg.cloudModel})"
                else -> "Local Command Parser"
            }
            LlmBackendMode.CLOUD_FIRST -> when {
                cfg.hasCloudApiKey -> "Gemini Cloud (${cfg.cloudModel})"
                nanoReady -> "Gemini Nano (On-Device)"
                else -> "Local Command Parser"
            }
            LlmBackendMode.ON_DEVICE_ONLY -> if (nanoReady) "Gemini Nano (On-Device)" else "Local Command Parser"
        }
    }

    // ---- Intent classification cascade ----

    private suspend fun classifyIntent(
        context: Context,
        transcript: String,
        activeSenders: List<String>,
        nowPlayingTitle: String?,
        focusedThread: CarMessageStore.ConversationThread?,
    ): ClassifiedIntent {
        val cfg = _config.value
        val prompt = buildIntentPrompt(
            transcript = transcript,
            activeSenders = activeSenders,
            nowPlayingTitle = nowPlayingTitle,
            focusedThreadTitle = focusedThread?.title,
        )

        val tryNanoFirst = cfg.backendMode != LlmBackendMode.CLOUD_FIRST
        val allowCloud = cfg.backendMode != LlmBackendMode.ON_DEVICE_ONLY && cfg.hasCloudApiKey

        val attempts: List<Pair<String, suspend () -> String?>> = buildList {
            if (tryNanoFirst) {
                add("Gemini Nano" to { GeminiNanoSpeechEngine.generatePromptResponse(context, prompt, maxOutputTokens = 220) })
                if (allowCloud) {
                    add("Gemini Cloud" to { callCloudGemini(cfg.cloudApiKey, cfg.cloudModel, prompt) })
                }
            } else {
                if (allowCloud) {
                    add("Gemini Cloud" to { callCloudGemini(cfg.cloudApiKey, cfg.cloudModel, prompt) })
                }
                add("Gemini Nano" to { GeminiNanoSpeechEngine.generatePromptResponse(context, prompt, maxOutputTokens = 220) })
            }
        }

        for ((label, call) in attempts) {
            val raw = runCatching { call() }.getOrNull()
            if (!raw.isNullOrBlank()) {
                val parsed = parseIntentJson(raw, transcript)
                if (parsed != null && parsed !is VoiceIntent.Unknown) {
                    return ClassifiedIntent(parsed, label)
                }
            }
        }

        val fallback = parseIntentLocally(transcript, activeSenders, focusedThread?.title)
        return ClassifiedIntent(fallback, "Local Parser")
    }

    private suspend fun executeIntent(
        context: Context,
        classified: ClassifiedIntent,
        focusedThread: CarMessageStore.ConversationThread?,
    ) {
        when (val intent = classified.intent) {
            is VoiceIntent.Navigate -> {
                val dest = intent.destination.trim()
                if (dest.isEmpty()) {
                    showError("Didn't catch a destination — try again")
                    return
                }
                if (intent.alongRoute) {
                    CarNavHub.submitSearchQuery("along-route", dest)
                    showCompleted(
                        title = "Searching “$dest” along route",
                        subtitle = "${classified.backendLabel} • Maps",
                        category = ResultCategory.NAVIGATION,
                    )
                } else {
                    CarNavHub.sendSearchDestination(dest, autoPreview = true)
                    showCompleted(
                        title = "Navigating to “$dest”",
                        subtitle = "${classified.backendLabel} • Route preview ready",
                        category = ResultCategory.NAVIGATION,
                    )
                }
            }

            is VoiceIntent.PlayMusic -> {
                val query = intent.query.trim()
                CarMediaHub.playByVoiceQuery(context, query, intent.mediaType) { ok, statusMsg ->
                    if (ok) {
                        showCompleted(
                            title = statusMsg,
                            subtitle = "${classified.backendLabel} • Music",
                            category = ResultCategory.MUSIC,
                        )
                    } else {
                        showError(statusMsg, detail = "Music")
                    }
                }
            }

            is VoiceIntent.MediaControl -> {
                val label = when (intent.command) {
                    MediaCommand.PLAY -> {
                        CarMediaHub.play(); "Resuming music"
                    }
                    MediaCommand.PAUSE -> {
                        CarMediaHub.pause(); "Paused music"
                    }
                    MediaCommand.NEXT -> {
                        CarMediaHub.skipNext(); "Skipped to next track"
                    }
                    MediaCommand.PREVIOUS -> {
                        CarMediaHub.skipPrevious(); "Previous track"
                    }
                }
                showCompleted(
                    title = label,
                    subtitle = "${classified.backendLabel} • Media Controls",
                    category = ResultCategory.MUSIC,
                )
            }

            is VoiceIntent.ReadMessages -> {
                val threads = CarMessageStore.conversations.value
                if (threads.isEmpty()) {
                    showError("No unread messages right now", detail = "Messages")
                    return
                }
                val target = if (!intent.recipient.isNullOrBlank()) {
                    CarSmsSender.findMatchingThread(threads, intent.recipient)
                        ?: run {
                            showError("No active message from ${intent.recipient}", detail = "Messages")
                            return
                        }
                } else {
                    threads.first()
                }
                CarMessageSpeaker.readThread(context, target)
                showCompleted(
                    title = "Reading ${target.title}",
                    subtitle = "${target.channel.label} • ${classified.backendLabel}",
                    category = ResultCategory.MESSAGING,
                )
            }

            is VoiceIntent.SendMessage -> {
                handleSendMessageIntent(context, intent, classified.backendLabel, focusedThread)
            }

            is VoiceIntent.Unknown -> {
                showError(
                    intent.reason.ifBlank { "Try \"Navigate to…\", \"Text Alex…\", or \"Play Daft Punk\"" },
                    detail = "Heard “${intent.transcript.take(60)}”",
                )
            }
        }
    }

    private suspend fun handleSendMessageIntent(
        context: Context,
        intent: VoiceIntent.SendMessage,
        backendLabel: String,
        focusedThread: CarMessageStore.ConversationThread?,
    ) {
        val body = intent.body.trim()
        val recipient = intent.recipient.trim()
        val channelHint = intent.channelHint?.trim()?.lowercase()?.takeIf { it.isNotEmpty() }

        if (body.isEmpty()) {
            showError("What should the message say?", detail = "Messages")
            return
        }

        val threads = CarMessageStore.conversations.value
        val matchedThread = when {
            recipient.isNotEmpty() -> CarSmsSender.findMatchingThread(threads, recipient, channelHint)
            focusedThread != null && focusedThread.canReply -> focusedThread
            else -> null
        }

        if (matchedThread != null && matchedThread.canReply) {
            val confirm = AssistantPhase.ConfirmMessage(
                recipientName = matchedThread.title,
                recipientDetail = "Direct reply via ${matchedThread.appLabel}",
                channelLabel = matchedThread.channel.label,
                isWhatsApp = matchedThread.channel == CarMessageStore.ChannelType.WHATSAPP,
                threadKey = matchedThread.key,
                phoneNumber = null,
                messageBody = body,
                backendLabel = backendLabel,
            )
            enterConfirmMessage(context, confirm)
            return
        }

        if (recipient.isEmpty()) {
            showError("Who should I message?", detail = "Say e.g. \"Text Alex I'm on my way\"")
            return
        }

        if (channelHint == "whatsapp") {
            showError(
                "No active WhatsApp notification from $recipient",
                detail = "WhatsApp only allows replying to active notifications",
            )
            return
        }

        // Fall back to starting a brand-new SMS via Contacts + SmsManager
        if (!CarSmsSender.hasContactsPermission(context) && recipient.any { it.isLetter() }) {
            showError(
                "Grant Contacts permission in CarClock Auto to text $recipient",
                detail = "Phone app → Voice Assistant card",
            )
            return
        }
        if (!CarSmsSender.hasSendSmsPermission(context)) {
            showError(
                "Grant Send SMS permission in CarClock Auto first",
                detail = "Phone app → Voice Assistant card",
            )
            return
        }

        val contacts = withContext(Dispatchers.IO) {
            CarSmsSender.findMatchingContacts(context, recipient, limit = 3)
        }
        val bestContact = contacts.firstOrNull()
        if (bestContact == null) {
            showError("No contact found matching “$recipient”", detail = "Messages")
            return
        }

        val detailLabel = listOf(bestContact.label, bestContact.phoneNumber)
            .filter { it.isNotBlank() }
            .joinToString(" • ")

        val confirm = AssistantPhase.ConfirmMessage(
            recipientName = bestContact.displayName,
            recipientDetail = detailLabel,
            channelLabel = "SMS",
            isWhatsApp = false,
            threadKey = null,
            phoneNumber = bestContact.phoneNumber,
            messageBody = body,
            backendLabel = backendLabel,
        )
        enterConfirmMessage(context, confirm)
    }

    private fun enterConfirmMessage(context: Context, confirm: AssistantPhase.ConfirmMessage) {
        cancelAutoDismiss()
        _phase.value = confirm
        if (_config.value.speakConfirmations) {
            CarMessageSpeaker.speak(
                context,
                "Send ${confirm.channelLabel} to ${confirm.recipientName}: ${confirm.messageBody}. Tap Send or Cancel.",
            )
        }
    }

    private fun showCompleted(title: String, subtitle: String, category: ResultCategory) {
        _micLevel.value = 0f
        _phase.value = AssistantPhase.Completed(title = title, subtitle = subtitle, category = category)
        scheduleAutoDismiss(3_600L)
    }

    private fun showError(message: String, detail: String = "Voice Assistant") {
        _micLevel.value = 0f
        _phase.value = AssistantPhase.Error(message = message, detail = detail)
        scheduleAutoDismiss(4_800L)
    }

    private fun scheduleAutoDismiss(delayMs: Long) {
        cancelAutoDismiss()
        autoDismissJob = scope.launch {
            delay(delayMs)
            val cur = _phase.value
            if (cur is AssistantPhase.Completed || cur is AssistantPhase.Error) {
                _phase.value = AssistantPhase.Idle
            }
        }
    }

    private fun cancelAutoDismiss() {
        autoDismissJob?.cancel()
        autoDismissJob = null
    }

    private fun cancelInternal(resetToIdle: Boolean) {
        cancelAutoDismiss()
        activeTaskJob?.cancel()
        activeTaskJob = null
        GeminiNanoSpeechEngine.cancelDictation()
        CarMessageSpeaker.stop()
        _micLevel.value = 0f
        if (resetToIdle) {
            _phase.value = AssistantPhase.Idle
        }
    }

    // ---- Cloud Gemini REST API client (optional) ----

    private suspend fun callCloudGemini(
        apiKey: String,
        model: String,
        prompt: String,
    ): String? = withContext(Dispatchers.IO) {
        val cleanKey = apiKey.trim()
        val cleanModel = model.trim().ifEmpty { DEFAULT_CLOUD_MODEL }
        if (cleanKey.isEmpty()) return@withContext null

        val urlStr = "$GEMINI_API_BASE/${URLEncoder.encode(cleanModel, "UTF-8")}:generateContent?key=${URLEncoder.encode(cleanKey, "UTF-8")}"
        val requestJson = buildCloudGeminiRequestBody(prompt)

        val conn = (URL(urlStr).openConnection() as HttpURLConnection).apply {
            requestMethod = "POST"
            connectTimeout = CLOUD_CONNECT_TIMEOUT_MS
            readTimeout = CLOUD_READ_TIMEOUT_MS
            doOutput = true
            setRequestProperty("Content-Type", "application/json; charset=UTF-8")
            setRequestProperty("Accept", "application/json")
        }
        try {
            conn.outputStream.use { it.write(requestJson.toByteArray(Charsets.UTF_8)) }
            val code = conn.responseCode
            val stream = if (code in 200..299) conn.inputStream else conn.errorStream
            val body = stream?.use { BufferedReader(InputStreamReader(it, Charsets.UTF_8)).readText() }.orEmpty()
            if (code !in 200..299) {
                AppLog.w("Cloud Gemini API failed ($code): ${body.take(180)}")
                return@withContext null
            }
            extractCloudGeminiText(body)
        } catch (e: Exception) {
            AppLog.w("Cloud Gemini API error: ${e.message}")
            null
        } finally {
            conn.disconnect()
        }
    }

    private fun prefs(context: Context): SharedPreferences =
        context.applicationContext.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)

    // ---- Pure JVM-testable prompt, JSON parsing, and local fallback helpers ----

    internal fun buildCloudGeminiRequestBody(prompt: String): String {
        val part = JsonObject().apply { addProperty("text", prompt) }
        val content = JsonObject().apply {
            add("parts", JsonArray().apply { add(part) })
        }
        val genCfg = JsonObject().apply {
            addProperty("temperature", 0.05)
            addProperty("maxOutputTokens", 240)
            addProperty("responseMimeType", "application/json")
        }
        val root = JsonObject().apply {
            add("contents", JsonArray().apply { add(content) })
            add("generationConfig", genCfg)
        }
        return root.toString()
    }

    internal fun extractCloudGeminiText(responseBody: String): String? = runCatching {
        val root = JsonParser.parseString(responseBody).asJsonObject
        val candidates = root.getAsJsonArray("candidates") ?: return null
        val first = candidates.firstOrNull()?.asJsonObject ?: return null
        val parts = first.getAsJsonObject("content")?.getAsJsonArray("parts") ?: return null
        val sb = StringBuilder()
        for (el in parts) {
            val text = el.asJsonObject?.get("text")?.takeIf { it.isJsonPrimitive }?.asString
            if (!text.isNullOrBlank()) sb.append(text)
        }
        sb.toString().trim().takeIf { it.isNotEmpty() }
    }.getOrNull()

    internal fun buildIntentPrompt(
        transcript: String,
        activeSenders: List<String> = emptyList(),
        nowPlayingTitle: String? = null,
        focusedThreadTitle: String? = null,
    ): String {
        val contextLines = buildList {
            if (activeSenders.isNotEmpty()) {
                add("Active message threads: ${activeSenders.joinToString(", ")}")
            }
            if (!focusedThreadTitle.isNullOrBlank()) {
                add("Currently open chat thread: $focusedThreadTitle")
            }
            if (!nowPlayingTitle.isNullOrBlank()) {
                add("Currently playing: $nowPlayingTitle")
            }
        }
        val ctxBlock = if (contextLines.isEmpty()) "" else contextLines.joinToString("\n") + "\n"
        return """
You are an in-car voice command router. Convert the driver's speech into ONE JSON object only (no markdown, no explanation).

Allowed intents:
1. {"intent":"navigate","destination":"<place or address>","along_route":false}
   Set along_route=true only for "along the way" / "on my route" stops.
2. {"intent":"send_message","recipient":"<person name>","message":"<cleaned message without filler words>","channel":"sms|whatsapp|"}
3. {"intent":"read_messages","recipient":"<optional person name or empty>"}
4. {"intent":"play_music","query":"<song, artist, album, playlist, or podcast>","media_type":"track|artist|album|playlist|podcast|"}
5. {"intent":"media_control","command":"play|pause|next|previous"}
6. {"intent":"unknown"}

${ctxBlock}Driver said: "${transcript.trim()}"
JSON:
""".trim()
    }

    /**
     * Parses structured JSON returned by Gemini Nano or Cloud Gemini into a [VoiceIntent].
     * Resilient to Markdown fences (` ```json ... ``` `) and extra prose around the JSON object.
     */
    internal fun parseIntentJson(rawResponse: String, originalTranscript: String): VoiceIntent? {
        val jsonText = extractJsonObjectSlice(rawResponse) ?: return null
        val obj = runCatching { JsonParser.parseString(jsonText).asJsonObject }.getOrNull() ?: return null

        val intentName = (obj.str("intent").ifEmpty { obj.str("action") }).lowercase()
        return when (intentName) {
            "navigate", "navigation", "directions", "route" -> {
                val dest = obj.str("destination")
                    .ifEmpty { obj.str("query") }
                    .ifEmpty { obj.str("place") }
                    .trim('"', '\'', ' ', '.', ',', '!', '?')
                if (dest.isEmpty()) return null
                VoiceIntent.Navigate(
                    destination = dest,
                    alongRoute = obj.boolVal("along_route") || obj.boolVal("alongRoute"),
                )
            }

            "send_message", "message", "text", "sms", "reply" -> {
                val recipient = obj.str("recipient")
                    .ifEmpty { obj.str("to") }
                    .ifEmpty { obj.str("contact") }
                    .trim('"', '\'', ' ', '.', ',', '!', '?')
                val msg = obj.str("message")
                    .ifEmpty { obj.str("body") }
                    .ifEmpty { obj.str("text") }
                    .trim('"', '\'', ' ')
                if (msg.isEmpty()) return null
                val channel = obj.str("channel").lowercase().takeIf { it == "sms" || it == "whatsapp" }
                VoiceIntent.SendMessage(
                    recipient = recipient,
                    body = msg,
                    channelHint = channel,
                )
            }

            "read_messages", "read_message", "check_messages" -> {
                val recipient = obj.str("recipient").ifEmpty { obj.str("from") }.takeIf { it.isNotBlank() }
                VoiceIntent.ReadMessages(recipient = recipient)
            }

            "play_music", "play", "music" -> {
                val query = obj.str("query")
                    .ifEmpty { obj.str("song") }
                    .ifEmpty { obj.str("track") }
                    .ifEmpty { obj.str("artist") }
                    .trim('"', '\'', ' ', '.', ',', '!', '?')
                if (query.isEmpty()) {
                    VoiceIntent.MediaControl(MediaCommand.PLAY)
                } else {
                    val mediaType = obj.str("media_type")
                        .ifEmpty { obj.str("mediaType") }
                        .lowercase()
                        .takeIf { it in setOf("track", "song", "artist", "album", "playlist", "podcast") }
                    VoiceIntent.PlayMusic(query = query, mediaType = mediaType)
                }
            }

            "media_control", "music_control", "playback" -> {
                val cmd = (obj.str("command").ifEmpty { obj.str("control") }).lowercase()
                val mapped = when (cmd) {
                    "play", "resume", "unpause", "start" -> MediaCommand.PLAY
                    "pause", "stop", "mute" -> MediaCommand.PAUSE
                    "next", "skip", "forward" -> MediaCommand.NEXT
                    "previous", "prev", "back", "restart" -> MediaCommand.PREVIOUS
                    else -> return null
                }
                VoiceIntent.MediaControl(mapped)
            }

            "unknown" -> VoiceIntent.Unknown(originalTranscript, "Couldn't tell if you want navigation, messages, or music")
            else -> null
        }
    }

    /**
     * Deterministic offline rule-based fallback used when neither Gemini Nano nor Cloud Gemini
     * is available or returns valid JSON.
     */
    internal fun parseIntentLocally(
        transcript: String,
        activeSenders: List<String> = emptyList(),
        focusedThreadTitle: String? = null,
    ): VoiceIntent {
        val cleaned = transcript
            .replace('\n', ' ')
            .replace('\r', ' ')
            .replace(Regex("\\s+"), " ")
            .trim()
        if (cleaned.isEmpty()) return VoiceIntent.Unknown("", "No speech detected")

        val strippedWake = cleaned.replaceFirst(
            Regex("^(?:hey\\s+(?:car|auto|cielo|assistant)|ok\\s+(?:car|auto|cielo))\\s*,?\\s*", RegexOption.IGNORE_CASE),
            "",
        ).replaceFirst(
            Regex("^(?:please|can\\s+you|could\\s+you|would\\s+you)\\s+", RegexOption.IGNORE_CASE),
            "",
        ).trim()

        val lower = strippedWake.lowercase().trimEnd('.', '!', '?')

        // 1. Media transport controls
        if (lower in setOf("pause", "pause music", "pause the music", "stop music", "stop the music", "stop playing")) {
            return VoiceIntent.MediaControl(MediaCommand.PAUSE)
        }
        if (lower in setOf("play", "resume", "resume music", "resume the music", "play music", "continue music", "unpause")) {
            return VoiceIntent.MediaControl(MediaCommand.PLAY)
        }
        if (lower in setOf("next", "next song", "next track", "skip", "skip song", "skip track", "skip this song")) {
            return VoiceIntent.MediaControl(MediaCommand.NEXT)
        }
        if (lower in setOf("previous", "previous song", "previous track", "go back", "last song", "play previous")) {
            return VoiceIntent.MediaControl(MediaCommand.PREVIOUS)
        }

        // 2. Read messages
        val readMsgMatch = Regex(
            "^(?:read|check)(?:\\s+my)?\\s+(?:new\\s+|unread\\s+|latest\\s+)?(?:messages?|texts?|whatsapp)(?:\\s+from\\s+(.+))?$",
            RegexOption.IGNORE_CASE,
        ).find(strippedWake.trimEnd('.', '!', '?'))
        if (readMsgMatch != null) {
            val who = readMsgMatch.groupValues.getOrNull(1)?.trim()?.takeIf { it.isNotEmpty() }
            return VoiceIntent.ReadMessages(recipient = who)
        }

        // 3. Send message / reply
        parseLocalSendMessage(strippedWake, activeSenders, focusedThreadTitle)?.let { return it }

        // 4. Play music by query
        val playMusicMatch = Regex(
            "^(?:play|put\\s+on|listen\\s+to)\\s+(.+?)(?:\\s+on\\s+(?:spotify|youtube\\s+music|apple\\s+music|music))?$",
            RegexOption.IGNORE_CASE,
        ).find(strippedWake.trimEnd('.', '!', '?'))
        if (playMusicMatch != null) {
            var q = playMusicMatch.groupValues[1].trim('"', '\'', ' ')
            val mediaType = when {
                q.contains("playlist", ignoreCase = true) -> {
                    q = q.replace(Regex("\\bplaylist\\b", RegexOption.IGNORE_CASE), "")
                        .replaceFirst(Regex("^(?:my|the)\\s+", RegexOption.IGNORE_CASE), "")
                        .trim()
                    "playlist"
                }
                q.contains("album", ignoreCase = true) -> {
                    q = q.replace(Regex("\\balbum\\b", RegexOption.IGNORE_CASE), "")
                        .replaceFirst(Regex("^(?:my|the)\\s+", RegexOption.IGNORE_CASE), "")
                        .trim()
                    "album"
                }
                q.contains("podcast", ignoreCase = true) -> {
                    q = q.replace(Regex("\\bpodcast\\b", RegexOption.IGNORE_CASE), "")
                        .replaceFirst(Regex("^(?:my|the)\\s+", RegexOption.IGNORE_CASE), "")
                        .trim()
                    "podcast"
                }
                q.startsWith("some ", ignoreCase = true) -> {
                    q = q.replaceFirst(Regex("^some\\s+", RegexOption.IGNORE_CASE), "").trim()
                    "artist"
                }
                else -> null
            }
            val cleanQ = q.replace(Regex("\\s+"), " ").trim('"', '\'', ' ')
            return if (cleanQ.isEmpty()) {
                VoiceIntent.MediaControl(MediaCommand.PLAY)
            } else {
                VoiceIntent.PlayMusic(query = cleanQ, mediaType = mediaType)
            }
        }

        // 5. Navigation (explicit navigation intent OR along-route search)
        val alongRouteRegex = Regex(
            "\\s+(?:along\\s+(?:the\\s+)?(?:way|route)|on\\s+(?:the|my)\\s+(?:way|route)|nearby)$",
            RegexOption.IGNORE_CASE,
        )
        val isAlongRoute = alongRouteRegex.containsMatchIn(strippedWake.trimEnd('.', '!', '?'))
        val explicitNavRegex = Regex(
            "^(?:navigate\\s+to|take\\s+me\\s+to|drive\\s+(?:me\\s+)?to|get\\s+directions\\s+to|directions\\s+to|route\\s+(?:me\\s+)?to|go\\s+to|head\\s+to|search\\s+for|find\\s+me|find)\\s+(.+)$",
            RegexOption.IGNORE_CASE,
        )
        val navMatch = explicitNavRegex.find(strippedWake)
        if (navMatch != null) {
            val dest = navMatch.groupValues[1]
                .trimEnd('.', '!', '?')
                .replace(alongRouteRegex, "")
                .trim('"', '\'', ' ', '.', ',')
            if (dest.isNotEmpty()) {
                return VoiceIntent.Navigate(destination = dest, alongRoute = isAlongRoute)
            }
        }

        // If user is currently viewing a specific chat thread and spoke a plain sentence, treat as reply
        if (!focusedThreadTitle.isNullOrBlank()) {
            return VoiceIntent.SendMessage(recipient = focusedThreadTitle, body = strippedWake)
        }

        // Default fallback: treat standalone place/address utterances as a navigation destination (preserves existing UX)
        val extracted = CarNavHub.extractDestinationQuery(strippedWake)
        return if (extracted.isNotEmpty()) {
            VoiceIntent.Navigate(destination = extracted, alongRoute = isAlongRoute)
        } else {
            VoiceIntent.Unknown(cleaned, "Try \"Navigate to…\", \"Text Alex…\", or \"Play Daft Punk\"")
        }
    }

    private fun parseLocalSendMessage(
        utterance: String,
        activeSenders: List<String>,
        focusedThreadTitle: String?,
    ): VoiceIntent.SendMessage? {
        val text = utterance.trim()
        val channelHint = when {
            text.contains("whatsapp", ignoreCase = true) -> "whatsapp"
            Regex("\\b(?:sms|text\\s+message|text)\\b", RegexOption.IGNORE_CASE).containsMatchIn(text) -> "sms"
            else -> null
        }

        // Pattern A: "Reply [to <name>] [saying/that] <message>"
        val replyWithRecipient = Regex(
            "^reply\\s+to\\s+(.+?)\\s+(?:saying|that|:|,)\\s+(.+)$",
            RegexOption.IGNORE_CASE,
        ).find(text)
        if (replyWithRecipient != null) {
            return VoiceIntent.SendMessage(
                recipient = replyWithRecipient.groupValues[1].trim(),
                body = cleanSpokenMessageBody(replyWithRecipient.groupValues[2]),
                channelHint = channelHint,
            )
        }

        val replyBare = Regex("^reply\\s+(?:saying\\s+|that\\s+)?(.+)$", RegexOption.IGNORE_CASE).find(text)
        if (replyBare != null && !focusedThreadTitle.isNullOrBlank()) {
            val body = cleanSpokenMessageBody(replyBare.groupValues[1])
            if (body.isNotEmpty()) {
                return VoiceIntent.SendMessage(
                    recipient = focusedThreadTitle,
                    body = body,
                    channelHint = channelHint,
                )
            }
        }

        // Pattern B: "Send a [WhatsApp/text] message to <recipient> [saying|that] <body>"
        val sendToExplicit = Regex(
            "^(?:send(?:\\s+a)?\\s+(?:whatsapp\\s+|sms\\s+|text\\s+)?(?:message|text|whatsapp)?\\s+to|text|message|whatsapp)\\s+(.+?)\\s+(?:saying|that|with|:)\\s+(.+)$",
            RegexOption.IGNORE_CASE,
        ).find(text)
        if (sendToExplicit != null) {
            val recipient = sendToExplicit.groupValues[1].trim()
            val body = cleanSpokenMessageBody(sendToExplicit.groupValues[2])
            if (recipient.isNotEmpty() && body.isNotEmpty()) {
                return VoiceIntent.SendMessage(recipient = recipient, body = body, channelHint = channelHint)
            }
        }

        // Pattern C: "Text/Message/WhatsApp <recipient> <body>" (without explicit "saying/that")
        val directMsg = Regex(
            "^(?:send(?:\\s+a)?\\s+(?:whatsapp\\s+|sms\\s+|text\\s+)?(?:message|text|whatsapp)?\\s+to|text|message|whatsapp|reply\\s+to)\\s+(.+)$",
            RegexOption.IGNORE_CASE,
        ).find(text)
        if (directMsg != null) {
            val rest = directMsg.groupValues[1].trim()
            // 1. Check if the prefix matches a known active sender name (handles multi-word names like "Maya Lin")
            for (sender in activeSenders.sortedByDescending { it.length }) {
                if (rest.startsWith("$sender ", ignoreCase = true)) {
                    val body = cleanSpokenMessageBody(rest.substring(sender.length))
                    if (body.isNotEmpty()) {
                        return VoiceIntent.SendMessage(recipient = sender, body = body, channelHint = channelHint)
                    }
                }
            }
            // 2. Otherwise split on comma or first word as recipient name
            val commaIdx = rest.indexOf(',')
            if (commaIdx in 1 until rest.length - 1) {
                val recipient = rest.substring(0, commaIdx).trim()
                val body = cleanSpokenMessageBody(rest.substring(commaIdx + 1))
                if (recipient.isNotEmpty() && body.isNotEmpty()) {
                    return VoiceIntent.SendMessage(recipient = recipient, body = body, channelHint = channelHint)
                }
            }
            val spaceIdx = rest.indexOf(' ')
            if (spaceIdx in 1 until rest.length - 1) {
                val recipient = rest.substring(0, spaceIdx).trim()
                val body = cleanSpokenMessageBody(rest.substring(spaceIdx + 1))
                if (recipient.isNotEmpty() && body.isNotEmpty()) {
                    return VoiceIntent.SendMessage(recipient = recipient, body = body, channelHint = channelHint)
                }
            }
        }

        return null
    }

    private fun cleanSpokenMessageBody(raw: String): String =
        raw.trim()
            .removePrefix("saying ")
            .removePrefix("that ")
            .trim('"', '\'', ' ', ':')

    internal fun extractJsonObjectSlice(raw: String): String? {
        val trimmed = raw.trim()
        val start = trimmed.indexOf('{')
        val end = trimmed.lastIndexOf('}')
        if (start < 0 || end <= start) return null
        return trimmed.substring(start, end + 1)
    }

    private fun JsonObject.str(key: String): String =
        get(key)?.takeIf { it.isJsonPrimitive }?.asString?.trim().orEmpty()

    private fun JsonObject.boolVal(key: String): Boolean =
        runCatching { get(key)?.takeIf { it.isJsonPrimitive }?.asBoolean ?: false }.getOrDefault(false)
}
