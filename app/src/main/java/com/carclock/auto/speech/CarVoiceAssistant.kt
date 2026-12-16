package com.carclock.auto.speech

import android.content.Context
import android.content.SharedPreferences
import android.os.Handler
import android.os.Looper
import android.view.KeyEvent
import com.carclock.auto.AppLog
import com.carclock.auto.media.CarMediaHub
import com.carclock.auto.messaging.CarContactsStore
import com.carclock.auto.messaging.CarMessageSpeaker
import com.carclock.auto.messaging.CarMessageStore
import com.carclock.auto.messaging.CarPhoneCaller
import com.carclock.auto.messaging.CarSmsSender
import com.carclock.auto.messaging.ContactMatcher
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
 *    initiating new SMS messages via locally synced Android Contacts ([CarContactsStore]) +
 *    `SmsManager` ([CarSmsSender]) with hybrid phonetic/LLM contact matching & mandatory driver
 *    confirmation before sending, plus reading messages aloud ([CarMessageSpeaker])
 * 3. **Phone Calls**: placing hands-free phone calls via locally synced Contacts + hybrid
 *    phonetic/LLM contact matching ([CarPhoneCaller]) with mandatory driver confirmation before dialing
 * 4. **Music**: searching & playing tracks/artists/albums/playlists/podcasts via Spotify Web API
 *    or Android `MediaController.playFromSearch` + playback transport controls ([CarMediaHub])
 *
 * LLM routing cascade:
 * - **On-device Gemini Nano** (`com.google.mlkit:genai-prompt` on Android AICore)
 * - **Optional Cloud Gemini API** (configurable API key + model in phone settings)
 * - **Deterministic local rule fallback** + multi-signal phonetic/fuzzy contact matching so voice
 *   commands always work offline on every phone.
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

    /** Compact high-recall shortlist budget for on-device Gemini Nano's smaller context window. */
    internal const val NANO_CONTACT_PROMPT_LIMIT = 36

    /** Generous contact directory budget for Cloud Gemini (covers full address book for most users). */
    internal const val CLOUD_CONTACT_PROMPT_LIMIT = 500

    private const val MAX_ALTERNATE_CONTACTS = 3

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
            description = "Never sends transcripts or contacts to the cloud — uses Gemini Nano (AICore) + local rules only.",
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
            val contactId: String? = null,
            val phoneLabel: String? = null,
        ) : VoiceIntent

        data class MakeCall(
            val recipient: String,
            val contactId: String? = null,
            val phoneLabel: String? = null,
        ) : VoiceIntent

        data class ReadMessages(
            val recipient: String? = null,
            val contactId: String? = null,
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

    data class LlmContactMatch(
        val contactId: String?,
        val phoneLabel: String?,
        val alternateIds: List<String>,
        val confidence: String,
    )

    data class ContactChoice(
        val displayName: String,
        val phoneNumber: String,
        val label: String = "",
        val contactId: String = "",
    ) {
        val detailLabel: String
            get() = listOf(label, phoneNumber).filter { it.isNotBlank() }.joinToString(" • ")
    }

    enum class ResultCategory {
        NAVIGATION,
        MUSIC,
        MESSAGING,
        CALL,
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
            val alternates: List<ContactChoice> = emptyList(),
        ) : AssistantPhase

        data class ConfirmCall(
            val recipientName: String,
            val recipientDetail: String,
            val phoneNumber: String,
            val backendLabel: String,
            val alternates: List<ContactChoice> = emptyList(),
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
        CarContactsStore.ensureLoaded(context)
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
                    val alts = res.alternatives
                        .map { it.trim() }
                        .filter { it.isNotEmpty() && !it.equals(spoken, ignoreCase = true) }
                        .distinct()
                    processTranscript(appCtx, spoken, focusedThread, alternativeTranscripts = alts)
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

    /** Cancels active listening, thinking, or pending confirmation. */
    fun cancel() {
        cancelInternal(resetToIdle = true)
    }

    /**
     * Classifies and executes a text transcript directly (also used by the phone app's
     * "Test Voice Command" tool so users can test LLM routing and contact matching without speaking).
     */
    fun processTranscript(
        context: Context,
        transcript: String,
        focusedThread: CarMessageStore.ConversationThread? = null,
        alternativeTranscripts: List<String> = emptyList(),
    ) {
        val appCtx = context.applicationContext
        ensureLoaded(appCtx)
        val clean = transcript.trim()
        if (clean.isEmpty()) {
            showError("Speak or type a command first")
            return
        }
        val cleanAlts = alternativeTranscripts
            .map { it.trim() }
            .filter { it.isNotEmpty() && !it.equals(clean, ignoreCase = true) }
            .distinct()

        cancelAutoDismiss()
        activeTaskJob?.cancel()
        _micLevel.value = 0f
        _phase.value = AssistantPhase.Thinking(clean, resolveActiveBackendLabel(appCtx))

        activeTaskJob = scope.launch {
            try {
                val threads = CarMessageStore.conversations.value
                val nowPlaying = CarMediaHub.nowPlaying.value
                val syncedContacts = CarContactsStore.getContactsForMatching(appCtx)
                val classified = classifyIntent(
                    context = appCtx,
                    transcript = clean,
                    alternativeTranscripts = cleanAlts,
                    activeSenders = threads.map { it.title }.distinct().take(6),
                    nowPlayingTitle = nowPlaying?.let {
                        listOf(it.title, it.artist).filter { s -> s.isNotBlank() }.joinToString(" by ")
                    },
                    focusedThread = focusedThread,
                    syncedContacts = syncedContacts,
                )
                AppLog.i("VoiceAssistant [${classified.backendLabel}]: \"$clean\" -> ${classified.intent}")
                executeIntent(
                    context = appCtx,
                    classified = classified,
                    focusedThread = focusedThread,
                    syncedContacts = syncedContacts,
                    fullTranscript = clean,
                    alternativeTranscripts = cleanAlts,
                )
            } catch (ce: CancellationException) {
                throw ce
            } catch (e: Exception) {
                AppLog.w("VoiceAssistant failed: ${e.message}", e)
                showError(e.message ?: "Voice command failed")
            }
        }
    }

    /** Executes the pending [AssistantPhase.ConfirmMessage] or [AssistantPhase.ConfirmCall]. */
    fun confirmPendingAction(context: Context) {
        val appCtx = context.applicationContext
        when (val pending = _phase.value) {
            is AssistantPhase.ConfirmMessage -> {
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

            is AssistantPhase.ConfirmCall -> {
                CarMessageSpeaker.stop()
                val res = CarPhoneCaller.placeCall(appCtx, pending.phoneNumber)
                if (res.isSuccess) {
                    showCompleted(
                        title = "Calling ${pending.recipientName}",
                        subtitle = pending.recipientDetail.ifBlank { pending.phoneNumber },
                        category = ResultCategory.CALL,
                    )
                } else {
                    showError(res.exceptionOrNull()?.message ?: "Could not place phone call", detail = "Phone")
                }
            }

            else -> Unit
        }
    }

    /** Backwards-compatible alias for [confirmPendingAction]. */
    fun confirmPendingMessage(context: Context) {
        confirmPendingAction(context)
    }

    /**
     * Rotates to the next matched alternate contact on a [AssistantPhase.ConfirmMessage] or
     * [AssistantPhase.ConfirmCall] card when multiple contacts were plausible matches.
     */
    fun cyclePendingRecipient(context: Context) {
        val appCtx = context.applicationContext
        when (val pending = _phase.value) {
            is AssistantPhase.ConfirmMessage -> {
                val alts = pending.alternates
                val curNumber = pending.phoneNumber
                if (alts.isEmpty() || curNumber == null) return
                val next = alts.first()
                val curLabel = pending.recipientDetail.substringBefore(" • ", missingDelimiterValue = "").trim()
                val rotated = alts.drop(1) + ContactChoice(
                    displayName = pending.recipientName,
                    phoneNumber = curNumber,
                    label = curLabel,
                )
                val updated = pending.copy(
                    recipientName = next.displayName,
                    recipientDetail = next.detailLabel,
                    phoneNumber = next.phoneNumber,
                    alternates = rotated,
                )
                enterConfirmMessage(appCtx, updated)
            }

            is AssistantPhase.ConfirmCall -> {
                val alts = pending.alternates
                if (alts.isEmpty()) return
                val next = alts.first()
                val curLabel = pending.recipientDetail.substringBefore(" • ", missingDelimiterValue = "").trim()
                val rotated = alts.drop(1) + ContactChoice(
                    displayName = pending.recipientName,
                    phoneNumber = pending.phoneNumber,
                    label = curLabel,
                )
                val updated = pending.copy(
                    recipientName = next.displayName,
                    recipientDetail = next.detailLabel,
                    phoneNumber = next.phoneNumber,
                    alternates = rotated,
                )
                enterConfirmCall(appCtx, updated)
            }

            else -> Unit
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
        alternativeTranscripts: List<String>,
        activeSenders: List<String>,
        nowPlayingTitle: String?,
        focusedThread: CarMessageStore.ConversationThread?,
        syncedContacts: List<CarContactsStore.SyncedContact>,
    ): ClassifiedIntent {
        val cfg = _config.value
        val tryNanoFirst = cfg.backendMode != LlmBackendMode.CLOUD_FIRST
        val allowCloud = cfg.backendMode != LlmBackendMode.ON_DEVICE_ONLY && cfg.hasCloudApiKey
        val allTranscripts = listOf(transcript) + alternativeTranscripts

        fun buildPromptForLimit(contactLimit: Int): String {
            val contactHints = CarContactsStore
                .buildCandidatesForTranscripts(
                    contacts = syncedContacts,
                    transcripts = allTranscripts,
                    maxCount = contactLimit,
                    activeSenders = activeSenders,
                )
                .map { it.promptLine() }
            return buildIntentPrompt(
                transcript = transcript,
                activeSenders = activeSenders,
                nowPlayingTitle = nowPlayingTitle,
                focusedThreadTitle = focusedThread?.title,
                contactHints = contactHints,
                alternativeTranscripts = alternativeTranscripts,
            )
        }

        val attempts: List<Pair<String, suspend () -> String?>> = buildList {
            if (tryNanoFirst) {
                add("Gemini Nano" to {
                    val prompt = buildPromptForLimit(NANO_CONTACT_PROMPT_LIMIT)
                    GeminiNanoSpeechEngine.generatePromptResponse(context, prompt, maxOutputTokens = 260)
                })
                if (allowCloud) {
                    add("Gemini Cloud" to {
                        val prompt = buildPromptForLimit(CLOUD_CONTACT_PROMPT_LIMIT)
                        callCloudGemini(cfg.cloudApiKey, cfg.cloudModel, prompt, maxOutputTokens = 512)
                    })
                }
            } else {
                if (allowCloud) {
                    add("Gemini Cloud" to {
                        val prompt = buildPromptForLimit(CLOUD_CONTACT_PROMPT_LIMIT)
                        callCloudGemini(cfg.cloudApiKey, cfg.cloudModel, prompt, maxOutputTokens = 512)
                    })
                }
                add("Gemini Nano" to {
                    val prompt = buildPromptForLimit(NANO_CONTACT_PROMPT_LIMIT)
                    GeminiNanoSpeechEngine.generatePromptResponse(context, prompt, maxOutputTokens = 260)
                })
            }
        }

        for ((label, call) in attempts) {
            val raw = runCatching { call() }.getOrNull()
            if (!raw.isNullOrBlank()) {
                val parsed = parseIntentJson(raw, transcript)
                if (parsed != null && parsed !is VoiceIntent.Unknown) {
                    return ClassifiedIntent(parsed, label)
                }
                AppLog.w("VoiceAssistant [$label] returned unparseable/unknown intent: ${raw.take(160)}")
            }
        }

        val fallback = parseIntentLocally(
            transcript = transcript,
            activeSenders = activeSenders,
            focusedThreadTitle = focusedThread?.title,
            contactNames = syncedContacts.map { it.displayName },
            syncedContacts = syncedContacts,
        )
        return ClassifiedIntent(fallback, "Local Parser")
    }

    private suspend fun executeIntent(
        context: Context,
        classified: ClassifiedIntent,
        focusedThread: CarMessageStore.ConversationThread?,
        syncedContacts: List<CarContactsStore.SyncedContact>,
        fullTranscript: String,
        alternativeTranscripts: List<String>,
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
                val resolvedContact = intent.contactId
                    ?.let { cid -> syncedContacts.firstOrNull { it.id.equals(cid, ignoreCase = true) } }
                    ?: intent.recipient?.takeIf { it.isNotBlank() }?.let { r ->
                        ContactMatcher.rankContacts(syncedContacts, r, limit = 1, minScore = 68).firstOrNull()?.contact
                    }
                val resolvedContactName = resolvedContact?.displayName
                val target = if (!intent.recipient.isNullOrBlank() || !resolvedContactName.isNullOrBlank()) {
                    val primaryQuery = resolvedContactName ?: intent.recipient.orEmpty()
                    CarSmsSender.findMatchingThread(threads, primaryQuery)
                        ?: intent.recipient?.takeIf { it != primaryQuery }?.let { CarSmsSender.findMatchingThread(threads, it) }
                        ?: run {
                            showError("No active message from $primaryQuery", detail = "Messages")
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
                handleSendMessageIntent(
                    context = context,
                    intent = intent,
                    backendLabel = classified.backendLabel,
                    focusedThread = focusedThread,
                    syncedContacts = syncedContacts,
                    fullTranscript = fullTranscript,
                    alternativeTranscripts = alternativeTranscripts,
                )
            }

            is VoiceIntent.MakeCall -> {
                handleMakeCallIntent(
                    context = context,
                    intent = intent,
                    backendLabel = classified.backendLabel,
                    syncedContacts = syncedContacts,
                    fullTranscript = fullTranscript,
                    alternativeTranscripts = alternativeTranscripts,
                )
            }

            is VoiceIntent.Unknown -> {
                showError(
                    intent.reason.ifBlank { "Try \"Navigate to…\", \"Call Mom\", \"Text Alex…\", or \"Play Daft Punk\"" },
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
        syncedContacts: List<CarContactsStore.SyncedContact>,
        fullTranscript: String,
        alternativeTranscripts: List<String>,
    ) {
        val body = intent.body.trim()
        val recipient = intent.recipient.trim()
        val channelHint = intent.channelHint?.trim()?.lowercase()?.takeIf { it.isNotEmpty() }

        if (body.isEmpty()) {
            showError("What should the message say?", detail = "Messages")
            return
        }

        val stage1Contact = intent.contactId
            ?.takeIf { it.isNotBlank() }
            ?.let { cid -> syncedContacts.firstOrNull { it.id.equals(cid, ignoreCase = true) } }

        // Resolve spoken aliases/nicknames/phonetics against synced contacts so e.g. "WhatsApp Mom"
        // or "WhatsApp Have ear" also finds "Maria Notario" or "Javier Lopez" in active notifications!
        val contactHintForThread = stage1Contact ?: recipient
            .takeIf { it.isNotEmpty() && syncedContacts.isNotEmpty() }
            ?.let { q ->
                val altRecipients = extractAlternativeRecipientHints(alternativeTranscripts)
                ContactMatcher.rankContacts(syncedContacts, q, altRecipients, limit = 1, minScore = 66)
                    .firstOrNull()?.contact
            }

        val threads = CarMessageStore.conversations.value
        val matchedThread = when {
            contactHintForThread != null -> {
                CarSmsSender.findMatchingThread(threads, contactHintForThread.displayName, channelHint)
                    ?: recipient.takeIf { it.isNotEmpty() }?.let { CarSmsSender.findMatchingThread(threads, it, channelHint) }
            }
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

        if (recipient.isEmpty() && stage1Contact == null) {
            showError("Who should I message?", detail = "Say e.g. \"Text Alex I'm on my way\"")
            return
        }

        if (channelHint == "whatsapp") {
            val labelName = contactHintForThread?.displayName ?: recipient
            showError(
                "No active WhatsApp notification from $labelName",
                detail = "WhatsApp only allows replying to active notifications",
            )
            return
        }

        // Fall back to starting a brand-new SMS via synced Contacts + Hybrid Code/LLM matching + SmsManager
        val effectiveQuery = recipient.ifEmpty { stage1Contact?.displayName.orEmpty() }
        if (!CarSmsSender.hasContactsPermission(context) && syncedContacts.isEmpty() && effectiveQuery.any { it.isLetter() }) {
            showError(
                "Grant Contacts permission in Rumbo Auto to text $effectiveQuery",
                detail = "Phone app → Voice Assistant card",
            )
            return
        }
        if (!CarSmsSender.hasSendSmsPermission(context)) {
            showError(
                "Grant Send SMS permission in Rumbo Auto first",
                detail = "Phone app → Voice Assistant card",
            )
            return
        }

        val resolved = resolveContactForAction(
            context = context,
            spokenRecipient = effectiveQuery,
            stage1ContactId = intent.contactId,
            stage1BackendLabel = backendLabel,
            phoneLabelHint = intent.phoneLabel,
            actionLabel = "send an SMS",
            syncedContacts = syncedContacts,
            fullTranscript = fullTranscript,
            alternativeTranscripts = alternativeTranscripts,
        )
        val bestContact = resolved.firstOrNull()
        if (bestContact == null) {
            showError("No contact found matching “$effectiveQuery”", detail = "Messages")
            return
        }

        val confirm = AssistantPhase.ConfirmMessage(
            recipientName = bestContact.displayName,
            recipientDetail = bestContact.detailLabel,
            channelLabel = "SMS",
            isWhatsApp = false,
            threadKey = null,
            phoneNumber = bestContact.phoneNumber,
            messageBody = body,
            backendLabel = backendLabel,
            alternates = resolved.drop(1),
        )
        enterConfirmMessage(context, confirm)
    }

    private suspend fun handleMakeCallIntent(
        context: Context,
        intent: VoiceIntent.MakeCall,
        backendLabel: String,
        syncedContacts: List<CarContactsStore.SyncedContact>,
        fullTranscript: String,
        alternativeTranscripts: List<String>,
    ) {
        val recipient = intent.recipient.trim()
        val stage1Contact = intent.contactId
            ?.takeIf { it.isNotBlank() }
            ?.let { cid -> syncedContacts.firstOrNull { it.id.equals(cid, ignoreCase = true) } }
        val effectiveQuery = recipient.ifEmpty { stage1Contact?.displayName.orEmpty() }

        if (effectiveQuery.isEmpty()) {
            showError("Who should I call?", detail = "Say e.g. \"Call Mom\" or \"Call Alex\"")
            return
        }

        if (!CarSmsSender.hasContactsPermission(context) && syncedContacts.isEmpty() && effectiveQuery.any { it.isLetter() }) {
            showError(
                "Grant Contacts permission in Rumbo Auto to call $effectiveQuery",
                detail = "Phone app → Voice Assistant card",
            )
            return
        }
        if (!CarPhoneCaller.hasCallPhonePermission(context)) {
            showError(
                "Grant Phone Call permission in Rumbo Auto first",
                detail = "Phone app → Voice Assistant card",
            )
            return
        }

        val resolved = resolveContactForAction(
            context = context,
            spokenRecipient = effectiveQuery,
            stage1ContactId = intent.contactId,
            stage1BackendLabel = backendLabel,
            phoneLabelHint = intent.phoneLabel,
            actionLabel = "make a phone call",
            syncedContacts = syncedContacts,
            fullTranscript = fullTranscript,
            alternativeTranscripts = alternativeTranscripts,
        )
        val bestContact = resolved.firstOrNull()
        if (bestContact == null) {
            showError("No contact found matching “$effectiveQuery”", detail = "Phone")
            return
        }

        val confirm = AssistantPhase.ConfirmCall(
            recipientName = bestContact.displayName,
            recipientDetail = bestContact.detailLabel,
            phoneNumber = bestContact.phoneNumber,
            backendLabel = backendLabel,
            alternates = resolved.drop(1),
        )
        enterConfirmCall(context, confirm)
    }

    /**
     * Hybrid Code + LLM contact resolution pipeline returning an ordered list of [ContactChoice]
     * (primary match first, followed by plausible alternates for 1-tap Switch disambiguation):
     * 1. Direct spoken phone numbers (7+ digits)
     * 2. Fast multi-signal code ranking ([ContactMatcher]) across primary + N-best ASR hearings
     * 3. Verified Stage-1 LLM pick (fast path when Code & LLM agree, or Cloud Gemini picked it;
     *    escalates to Stage-2 Cloud Gemini if Nano picked a low-plausibility hallucination)
     * 4. Fast-path exact code match (score >= 96 with >= 12 margin over #2)
     * 5. Dedicated Stage-2 LLM contact reranker with full-utterance + N-best ASR + code shortlist
     * 6. Calibrated fusion ([fuseCodeAndLlmContactChoice]) with offline phonetic fallback
     */
    private suspend fun resolveContactForAction(
        context: Context,
        spokenRecipient: String,
        stage1ContactId: String?,
        stage1BackendLabel: String,
        phoneLabelHint: String?,
        actionLabel: String,
        syncedContacts: List<CarContactsStore.SyncedContact>,
        fullTranscript: String,
        alternativeTranscripts: List<String>,
    ): List<ContactChoice> {
        // 1. Direct spoken phone number
        val digitsOnly = spokenRecipient.filter { it.isDigit() || it == '+' }
        if (digitsOnly.count { it.isDigit() } >= 7 && spokenRecipient.none { it.isLetter() }) {
            return listOf(ContactChoice(displayName = digitsOnly, phoneNumber = digitsOnly, label = "Phone"))
        }

        val contacts = syncedContacts.ifEmpty {
            CarContactsStore.getContactsForMatching(context)
        }
        if (contacts.isEmpty()) {
            val direct = withContext(Dispatchers.IO) {
                CarSmsSender.findMatchingContacts(
                    context = context,
                    recipientQuery = spokenRecipient,
                    limit = 1 + MAX_ALTERNATE_CONTACTS,
                    phoneLabelHint = phoneLabelHint,
                )
            }
            return direct.map { ContactChoice(it.displayName, it.phoneNumber, it.label, it.contactId) }
        }

        val byId = contacts.associateBy { it.id.lowercase() }
        val altRecipientHints = extractAlternativeRecipientHints(alternativeTranscripts)

        // 2. Always compute fast multi-signal code ranking (<5ms over 500 contacts)
        val codeRanked = ContactMatcher.rankContacts(
            contacts = contacts,
            query = spokenRecipient,
            alternativeQueries = altRecipientHints,
            limit = 1 + MAX_ALTERNATE_CONTACTS,
            minScore = 48,
        )

        // 3. Verify Stage-1 LLM pick (prevents Gemini Nano hallucinations while keeping 1-shot speed)
        val stage1Hit = stage1ContactId
            ?.trim()
            ?.lowercase()
            ?.takeIf { it.isNotEmpty() }
            ?.let { byId[it] }

        if (stage1Hit != null) {
            val stage1CodeScore = maxOf(
                ContactMatcher.scoreContact(stage1Hit, spokenRecipient),
                altRecipientHints.maxOfOrNull { ContactMatcher.scoreContact(stage1Hit, it) } ?: 0,
            )
            val agreesWithCodeTop1 = codeRanked.firstOrNull()?.contact?.id == stage1Hit.id
            val isCloud = stage1BackendLabel.contains("Cloud", ignoreCase = true)
            val trustStage1 = isCloud || agreesWithCodeTop1 || stage1CodeScore >= 60

            if (trustStage1) {
                AppLog.i(
                    "ContactMatch [Stage1 $stage1BackendLabel]: \"$spokenRecipient\" -> ${stage1Hit.displayName} " +
                        "(codeScore=$stage1CodeScore, agreesTop1=$agreesWithCodeTop1)",
                )
                return fuseCodeAndLlmContactChoice(
                    contactsById = byId,
                    codeRanked = codeRanked,
                    llmMatch = LlmContactMatch(
                        contactId = stage1Hit.id,
                        phoneLabel = phoneLabelHint,
                        alternateIds = emptyList(),
                        confidence = "high",
                    ),
                    llmWasSmallModel = !isCloud,
                    phoneLabelHint = phoneLabelHint,
                )
            } else {
                AppLog.w(
                    "ContactMatch: Stage1 $stage1BackendLabel pick ${stage1Hit.displayName} failed plausibility " +
                        "(codeScore=$stage1CodeScore vs codeTop1=${codeRanked.firstOrNull()?.contact?.displayName}/${codeRanked.firstOrNull()?.score}); escalating to Stage-2 reranker",
                )
            }
        }

        // 4. Fast-path exact unambiguous code match (skip extra LLM round-trip when certainty is ~100%)
        val codeTop1 = codeRanked.firstOrNull()
        val codeTop2 = codeRanked.getOrNull(1)
        if (codeTop1 != null && codeTop1.score >= 96 && (codeTop2 == null || codeTop1.score - codeTop2.score >= 12)) {
            AppLog.i(
                "ContactMatch [Exact Code Fast-Path]: \"$spokenRecipient\" -> ${codeTop1.contact.displayName} (score=${codeTop1.score})",
            )
            return fuseCodeAndLlmContactChoice(
                contactsById = byId,
                codeRanked = codeRanked,
                llmMatch = null,
                llmWasSmallModel = false,
                phoneLabelHint = phoneLabelHint,
            )
        }

        // 5. Dedicated Stage-2 Hybrid Code + LLM Contact Reranker
        //    If Stage-1 Nano missed or failed verification and Cloud is allowed, prefer Cloud in Stage 2!
        val escalateToCloud = stage1BackendLabel.contains("Nano", ignoreCase = true)
        val (llmMatch, llmLabel) = matchContactWithLlm(
            context = context,
            spokenRecipient = spokenRecipient,
            fullTranscript = fullTranscript,
            alternativeTranscripts = alternativeTranscripts,
            alternativeRecipients = altRecipientHints,
            actionLabel = actionLabel,
            phoneLabelHint = phoneLabelHint,
            syncedContacts = contacts,
            preferCloud = escalateToCloud,
        )

        val fused = fuseCodeAndLlmContactChoice(
            contactsById = byId,
            codeRanked = codeRanked,
            llmMatch = llmMatch,
            llmWasSmallModel = llmLabel?.contains("Nano", ignoreCase = true) == true,
            phoneLabelHint = phoneLabelHint,
        )
        if (fused.isNotEmpty()) {
            AppLog.i(
                "ContactMatch [Hybrid ${llmLabel ?: "Code"}]: \"$spokenRecipient\" -> ${fused.first().displayName} " +
                    "(alts=${fused.drop(1).joinToString(", ") { it.displayName }})",
            )
        }
        return fused
    }

    private suspend fun matchContactWithLlm(
        context: Context,
        spokenRecipient: String,
        fullTranscript: String,
        alternativeTranscripts: List<String>,
        alternativeRecipients: List<String>,
        actionLabel: String,
        phoneLabelHint: String?,
        syncedContacts: List<CarContactsStore.SyncedContact>,
        preferCloud: Boolean = false,
    ): Pair<LlmContactMatch?, String?> {
        val cfg = _config.value
        val allowCloud = cfg.backendMode != LlmBackendMode.ON_DEVICE_ONLY && cfg.hasCloudApiKey
        val tryCloudFirst = allowCloud && (cfg.backendMode == LlmBackendMode.CLOUD_FIRST || preferCloud)

        fun buildForLimit(limit: Int): String {
            val candidates = CarContactsStore
                .buildCandidatesForRecipient(
                    contacts = syncedContacts,
                    recipientQuery = spokenRecipient,
                    maxCount = limit,
                    alternativeRecipients = alternativeRecipients,
                )
                .map { it.promptLine() }
            return buildContactMatchPrompt(
                spokenRecipient = spokenRecipient,
                contactHints = candidates,
                actionLabel = actionLabel,
                phoneLabelHint = phoneLabelHint,
                fullTranscript = fullTranscript,
                alternativeTranscripts = alternativeTranscripts,
            )
        }

        val attempts: List<Pair<String, suspend () -> String?>> = buildList {
            if (tryCloudFirst) {
                add("Gemini Cloud" to {
                    val prompt = buildForLimit(CLOUD_CONTACT_PROMPT_LIMIT)
                    callCloudGemini(cfg.cloudApiKey, cfg.cloudModel, prompt, maxOutputTokens = 384)
                })
                add("Gemini Nano" to {
                    val prompt = buildForLimit(NANO_CONTACT_PROMPT_LIMIT)
                    GeminiNanoSpeechEngine.generatePromptResponse(context, prompt, maxOutputTokens = 160)
                })
            } else {
                add("Gemini Nano" to {
                    val prompt = buildForLimit(NANO_CONTACT_PROMPT_LIMIT)
                    GeminiNanoSpeechEngine.generatePromptResponse(context, prompt, maxOutputTokens = 160)
                })
                if (allowCloud) {
                    add("Gemini Cloud" to {
                        val prompt = buildForLimit(CLOUD_CONTACT_PROMPT_LIMIT)
                        callCloudGemini(cfg.cloudApiKey, cfg.cloudModel, prompt, maxOutputTokens = 384)
                    })
                }
            }
        }

        for ((label, call) in attempts) {
            val raw = runCatching { call() }.getOrNull()
            if (!raw.isNullOrBlank()) {
                val parsed = parseContactMatchJson(raw)
                if (parsed != null && !parsed.contactId.isNullOrBlank()) {
                    AppLog.i("VoiceAssistant [Stage2 ContactMatch via $label]: \"$spokenRecipient\" -> ${parsed.contactId} (${parsed.confidence})")
                    return parsed to label
                }
                AppLog.w("VoiceAssistant [Stage2 $label] returned no valid contact_id: ${raw.take(140)}")
            }
        }
        return null to null
    }

    private fun enterConfirmMessage(context: Context, confirm: AssistantPhase.ConfirmMessage) {
        cancelAutoDismiss()
        _phase.value = confirm
        if (_config.value.speakConfirmations) {
            val altHint = if (confirm.alternates.isNotEmpty()) " Or tap Switch for other matches." else ""
            CarMessageSpeaker.speak(
                context,
                "Send ${confirm.channelLabel} to ${confirm.recipientName}: ${confirm.messageBody}. Tap Send or Cancel.$altHint",
            )
        }
    }

    private fun enterConfirmCall(context: Context, confirm: AssistantPhase.ConfirmCall) {
        cancelAutoDismiss()
        _phase.value = confirm
        if (_config.value.speakConfirmations) {
            val altHint = if (confirm.alternates.isNotEmpty()) " Or tap Switch for other matches." else ""
            CarMessageSpeaker.speak(
                context,
                "Call ${confirm.recipientName}? Tap Call or Cancel.$altHint",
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
        maxOutputTokens: Int = 512,
    ): String? = withContext(Dispatchers.IO) {
        val cleanKey = apiKey.trim()
        val cleanModel = model.trim().ifEmpty { DEFAULT_CLOUD_MODEL }
        if (cleanKey.isEmpty()) return@withContext null

        val urlStr = "$GEMINI_API_BASE/${URLEncoder.encode(cleanModel, "UTF-8")}:generateContent?key=${URLEncoder.encode(cleanKey, "UTF-8")}"
        val disableThinking = shouldDisableThinkingForModel(cleanModel)

        fun executeOnce(useDisableThinking: Boolean, tokens: Int): Pair<Int, String> {
            val requestJson = buildCloudGeminiRequestBody(
                prompt = prompt,
                maxOutputTokens = tokens,
                model = cleanModel,
                disableThinking = useDisableThinking,
            )
            val conn = (URL(urlStr).openConnection() as HttpURLConnection).apply {
                requestMethod = "POST"
                connectTimeout = CLOUD_CONNECT_TIMEOUT_MS
                readTimeout = CLOUD_READ_TIMEOUT_MS
                doOutput = true
                setRequestProperty("Content-Type", "application/json; charset=UTF-8")
                setRequestProperty("Accept", "application/json")
            }
            return try {
                conn.outputStream.use { it.write(requestJson.toByteArray(Charsets.UTF_8)) }
                val code = conn.responseCode
                val stream = if (code in 200..299) conn.inputStream else conn.errorStream
                val body = stream?.use { BufferedReader(InputStreamReader(it, Charsets.UTF_8)).readText() }.orEmpty()
                code to body
            } finally {
                conn.disconnect()
            }
        }

        try {
            var (code, body) = executeOnce(
                useDisableThinking = disableThinking,
                tokens = if (disableThinking) maxOutputTokens else maxOf(maxOutputTokens, 1024),
            )
            // If a custom/older model rejects thinkingConfig with HTTP 400, retry cleanly without it.
            if (code == 400 && disableThinking && body.contains("thinking", ignoreCase = true)) {
                val retry = executeOnce(useDisableThinking = false, tokens = maxOf(maxOutputTokens, 1024))
                code = retry.first
                body = retry.second
            }
            if (code !in 200..299) {
                AppLog.w("Cloud Gemini API failed ($code): ${body.take(200)}")
                return@withContext null
            }
            val text = extractCloudGeminiText(body)
            if (text.isNullOrBlank()) {
                AppLog.w("Cloud Gemini returned empty text: ${body.take(200)}")
            }
            text
        } catch (e: Exception) {
            AppLog.w("Cloud Gemini API error: ${e.message}")
            null
        }
    }

    private fun prefs(context: Context): SharedPreferences =
        context.applicationContext.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)

    // ---- Pure JVM-testable prompt, fusion, JSON parsing, and local fallback helpers ----

    /**
     * Gemini 2.5 Flash models enable internal thinking by default and count thinking tokens against
     * `maxOutputTokens`. Disabling thinking (`thinkingBudget = 0`) makes structured JSON intent &
     * contact matching both much faster and immune to MAX_TOKENS JSON truncation.
     */
    internal fun shouldDisableThinkingForModel(model: String): Boolean {
        val m = model.trim().lowercase()
        return m.contains("2.5") && m.contains("flash")
    }

    internal fun buildCloudGeminiRequestBody(
        prompt: String,
        maxOutputTokens: Int = 512,
        model: String = DEFAULT_CLOUD_MODEL,
        disableThinking: Boolean = shouldDisableThinkingForModel(model),
    ): String {
        val part = JsonObject().apply { addProperty("text", prompt) }
        val content = JsonObject().apply {
            add("parts", JsonArray().apply { add(part) })
        }
        val genCfg = JsonObject().apply {
            addProperty("temperature", 0.05)
            addProperty("maxOutputTokens", maxOutputTokens)
            addProperty("responseMimeType", "application/json")
            if (disableThinking) {
                add("thinkingConfig", JsonObject().apply { addProperty("thinkingBudget", 0) })
            }
        }
        val root = JsonObject().apply {
            add("contents", JsonArray().apply { add(content) })
            add("generationConfig", genCfg)
        }
        return root.toString()
    }

    /**
     * Combines fast multi-signal code ranking ([codeRanked]) with an optional LLM contact pick
     * ([llmMatch]) into an ordered list of [ContactChoice] (primary match first, followed by
     * alternates for 1-tap Switch disambiguation).
     *
     * Guards against small-model (Gemini Nano) hallucinations: if Nano picks a low-plausibility
     * contact while code found a strong match (>= 82), promotes the strong code match #1 and keeps
     * Nano's pick as an alternate.
     */
    internal fun fuseCodeAndLlmContactChoice(
        contactsById: Map<String, CarContactsStore.SyncedContact>,
        codeRanked: List<CarContactsStore.ScoredContact>,
        llmMatch: LlmContactMatch?,
        llmWasSmallModel: Boolean,
        phoneLabelHint: String?,
    ): List<ContactChoice> {
        val effectiveLabel = llmMatch?.phoneLabel?.takeIf { it.isNotBlank() } ?: phoneLabelHint
        val codeScoreById = codeRanked.associate { it.contact.id.lowercase() to it.score }

        fun toChoice(c: CarContactsStore.SyncedContact): ContactChoice? {
            val phone = c.preferredPhone(effectiveLabel) ?: return null
            return ContactChoice(
                displayName = c.displayName,
                phoneNumber = phone.number,
                label = phone.label,
                contactId = c.id,
            )
        }

        val llmPrimary = llmMatch?.contactId
            ?.trim()
            ?.lowercase()
            ?.takeIf { it.isNotEmpty() }
            ?.let { contactsById[it] }

        val topCode = codeRanked.firstOrNull()
        val llmCodeScore = llmPrimary?.let { codeScoreById[it.id.lowercase()] ?: 0 } ?: 0

        val overrideNanoWithStrongCode = llmPrimary != null &&
            llmWasSmallModel &&
            topCode != null &&
            topCode.contact.id != llmPrimary.id &&
            topCode.score >= 82 &&
            llmCodeScore < 42 &&
            !llmMatch.confidence.equals("high", ignoreCase = true)

        val out = ArrayList<ContactChoice>(1 + MAX_ALTERNATE_CONTACTS)
        val seenIds = HashSet<String>()

        fun appendContact(c: CarContactsStore.SyncedContact?) {
            if (c == null || out.size >= 1 + MAX_ALTERNATE_CONTACTS) return
            if (!seenIds.add(c.id.lowercase())) return
            toChoice(c)?.let { out += it }
        }

        if (overrideNanoWithStrongCode) {
            appendContact(topCode.contact)
            appendContact(llmPrimary)
        } else if (llmPrimary != null) {
            appendContact(llmPrimary)
            for (altId in llmMatch.alternateIds) {
                appendContact(contactsById[altId.trim().lowercase()])
            }
        }

        for (sc in codeRanked) {
            // Only attach runners-up that are reasonably plausible so unambiguous hits don't clutter UI
            if (out.isEmpty() || sc.score >= 66) {
                appendContact(sc.contact)
            }
        }
        return out
    }

    /** Extracts probable recipient spans from N-best alternative full transcripts. */
    internal fun extractAlternativeRecipientHints(alternativeTranscripts: List<String>): List<String> {
        if (alternativeTranscripts.isEmpty()) return emptyList()
        val out = LinkedHashSet<String>()
        for (alt in alternativeTranscripts) {
            val clean = alt.trim()
            if (clean.isEmpty()) continue
            parseLocalMakeCall(clean)?.recipient?.takeIf { it.isNotEmpty() }?.let { out += it }
            parseLocalSendMessage(clean, emptyList(), null, emptyList())?.recipient?.takeIf { it.isNotEmpty() }?.let { out += it }
            val stripped = clean
                .replaceFirst(Regex("^(?:hey\\s+(?:car|auto|cielo|assistant)|ok\\s+(?:car|auto|cielo))\\s*,?\\s*", RegexOption.IGNORE_CASE), "")
                .replaceFirst(Regex("^(?:call|phone|dial|ring|text|message|whatsapp|send\\s+(?:a\\s+)?(?:message|text)\\s+to)\\s+", RegexOption.IGNORE_CASE), "")
                .trim()
            if (stripped.isNotEmpty()) {
                val words = stripped.split(Regex("\\s+")).filter { it.isNotEmpty() }
                if (words.size in 1..3) {
                    out += stripped
                } else if (words.size > 3) {
                    out += words.take(2).joinToString(" ")
                }
            }
        }
        return out.toList()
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
        contactHints: List<String> = emptyList(),
        alternativeTranscripts: List<String> = emptyList(),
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
            if (contactHints.isNotEmpty()) {
                add("Contacts (id|Name (meta) [labels]):\n${contactHints.joinToString("\n")}")
            }
            if (alternativeTranscripts.isNotEmpty()) {
                add("Other speech hearings (N-best ASR): ${alternativeTranscripts.joinToString(" | ") { "\"$it\"" }}")
            }
        }
        val ctxBlock = if (contextLines.isEmpty()) "" else contextLines.joinToString("\n") + "\n"
        val contactRule = if (contactHints.isNotEmpty()) {
            "\nContact matching rule: Speech recognition often misspells names, splits a name across words (e.g. \"No Dario\"->Notario, \"Have ear\"->Javier, \"Be a trees\"->Beatriz, \"Gear mo\"->Guillermo, \"Jon\"->John), or uses nicknames/relationships (Mom, Dave, Pepe, Nacho, my wife, dentist). Always check both the main transcript and any N-best hearings against Contacts, and set \"contact_id\" to the exact matching id and \"recipient\" to their display name.\n"
        } else {
            ""
        }
        return """
You are an in-car voice command router. Convert the driver's speech into ONE JSON object only (no markdown, no explanation).

Allowed intents:
1. {"intent":"navigate","destination":"<place or address>","along_route":false}
   Set along_route=true only for "along the way" / "on my route" stops.
2. {"intent":"send_message","recipient":"<person name>","contact_id":"<optional exact id from Contacts list>","phone_label":"<optional mobile|work|home>","message":"<cleaned message without filler words>","channel":"sms|whatsapp|"}
3. {"intent":"make_call","recipient":"<person name or phone number>","contact_id":"<optional exact id from Contacts list>","phone_label":"<optional mobile|work|home>"}
4. {"intent":"read_messages","recipient":"<optional person name or empty>","contact_id":"<optional exact id from Contacts list>"}
5. {"intent":"play_music","query":"<song, artist, album, playlist, or podcast>","media_type":"track|artist|album|playlist|podcast|"}
6. {"intent":"media_control","command":"play|pause|next|previous"}
7. {"intent":"unknown"}
$contactRule
${ctxBlock}Driver said: "${transcript.trim()}"
JSON:
""".trim()
    }

    /**
     * Focused Stage-2 LLM prompt for resolving a spoken recipient name against the downloaded
     * contacts list when Stage 1 did not already select a verified contact ID.
     */
    internal fun buildContactMatchPrompt(
        spokenRecipient: String,
        contactHints: List<String>,
        actionLabel: String = "message or call",
        phoneLabelHint: String? = null,
        fullTranscript: String? = null,
        alternativeTranscripts: List<String> = emptyList(),
    ): String {
        val extraLines = buildString {
            if (!phoneLabelHint.isNullOrBlank()) {
                append("Requested phone type: ").append(phoneLabelHint.trim()).append('\n')
            }
            if (!fullTranscript.isNullOrBlank()) {
                append("Full spoken command: \"").append(fullTranscript.trim()).append("\"\n")
            }
            if (alternativeTranscripts.isNotEmpty()) {
                append("Other speech hearings: ")
                    .append(alternativeTranscripts.joinToString(" | ") { "\"$it\"" })
                    .append('\n')
            }
        }
        return """
You are matching a voice-transcribed person name to the user's phone contacts in order to $actionLabel.
Speech recognition frequently introduces phonetic or spelling errors, splits/merges names across words (e.g. "No Dario"->Notario, "Have ear"->Javier, "Be a trees"->Beatriz, "Gear mo"->Guillermo, "Walking"->Joaquin, "Shavon"->Siobhan, Jon/John, Stephen/Steven), uses nicknames (Dave/David, Pepe/Jose, Nacho/Ignacio, Paco/Francisco, Lola/Dolores), partial names, or relationships/companies/notes (Mom, my wife, dentist, plumber).

Return ONE JSON object only (no markdown, no explanation):
{"contact_id":"<exact id from Contacts list, or empty string if nobody plausibly matches>","phone_label":"<optional mobile|work|home>","alternates":["<up to 2 other plausible contact ids if ambiguous>"],"confidence":"high|medium|low"}

${extraLines}Spoken recipient: "${spokenRecipient.trim()}"
Contacts (id|Name (meta) [labels], top phonetic/fuzzy candidates listed first):
${contactHints.joinToString("\n")}
JSON:
""".trim()
    }

    /**
     * Parses the structured JSON returned by [buildContactMatchPrompt].
     */
    internal fun parseContactMatchJson(rawResponse: String): LlmContactMatch? {
        val jsonText = extractJsonObjectSlice(rawResponse) ?: return null
        val obj = runCatching { JsonParser.parseString(jsonText).asJsonObject }.getOrNull() ?: return null

        val contactId = obj.str("contact_id")
            .ifEmpty { obj.str("contactId") }
            .ifEmpty { obj.str("id") }
            .takeIf { it.isNotEmpty() && !it.equals("null", ignoreCase = true) && !it.equals("none", ignoreCase = true) }

        val phoneLabel = obj.str("phone_label")
            .ifEmpty { obj.str("phoneLabel") }
            .takeIf { it.isNotEmpty() && !it.equals("null", ignoreCase = true) }

        val alternates = buildList {
            val arr = obj.getAsJsonArray("alternates") ?: obj.getAsJsonArray("alternatives")
            if (arr != null) {
                for (el in arr) {
                    val s = el?.takeIf { it.isJsonPrimitive }?.asString?.trim().orEmpty()
                    if (s.isNotEmpty() && !s.equals("null", ignoreCase = true) && !s.equals(contactId, ignoreCase = true)) {
                        add(s)
                    }
                }
            }
        }
        val confidence = obj.str("confidence").lowercase().ifEmpty { "medium" }
        return LlmContactMatch(
            contactId = contactId,
            phoneLabel = phoneLabel,
            alternateIds = alternates,
            confidence = confidence,
        )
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
                val contactId = obj.str("contact_id").ifEmpty { obj.str("contactId") }
                    .takeIf { it.isNotEmpty() && !it.equals("null", ignoreCase = true) }
                val phoneLabel = obj.str("phone_label").ifEmpty { obj.str("phoneLabel") }
                    .takeIf { it.isNotEmpty() && !it.equals("null", ignoreCase = true) }
                VoiceIntent.SendMessage(
                    recipient = recipient,
                    body = msg,
                    channelHint = channel,
                    contactId = contactId,
                    phoneLabel = phoneLabel,
                )
            }

            "make_call", "call", "phone", "dial", "place_call", "phone_call" -> {
                val recipient = obj.str("recipient")
                    .ifEmpty { obj.str("contact") }
                    .ifEmpty { obj.str("name") }
                    .ifEmpty { obj.str("to") }
                    .ifEmpty { obj.str("number") }
                    .trim('"', '\'', ' ', '.', ',', '!', '?')
                val contactId = obj.str("contact_id").ifEmpty { obj.str("contactId") }
                    .takeIf { it.isNotEmpty() && !it.equals("null", ignoreCase = true) }
                val phoneLabel = obj.str("phone_label").ifEmpty { obj.str("phoneLabel") }
                    .takeIf { it.isNotEmpty() && !it.equals("null", ignoreCase = true) }
                if (recipient.isEmpty() && contactId == null) return null
                VoiceIntent.MakeCall(
                    recipient = recipient,
                    contactId = contactId,
                    phoneLabel = phoneLabel,
                )
            }

            "read_messages", "read_message", "check_messages" -> {
                val recipient = obj.str("recipient").ifEmpty { obj.str("from") }.takeIf { it.isNotBlank() }
                val contactId = obj.str("contact_id").ifEmpty { obj.str("contactId") }
                    .takeIf { it.isNotEmpty() && !it.equals("null", ignoreCase = true) }
                VoiceIntent.ReadMessages(recipient = recipient, contactId = contactId)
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

            "unknown" -> VoiceIntent.Unknown(originalTranscript, "Couldn't tell if you want navigation, calls, messages, or music")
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
        contactNames: List<String> = emptyList(),
        syncedContacts: List<CarContactsStore.SyncedContact> = emptyList(),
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

        // 3. Make phone call
        parseLocalMakeCall(strippedWake)?.let { return it }

        // 4. Send message / reply
        val knownNames = (activeSenders + contactNames).distinct()
        parseLocalSendMessage(strippedWake, knownNames, focusedThreadTitle, syncedContacts)?.let { return it }

        // 5. Play music by query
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

        // 6. Navigation (explicit navigation intent OR along-route search)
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
            VoiceIntent.Unknown(cleaned, "Try \"Navigate to…\", \"Call Mom\", \"Text Alex…\", or \"Play Daft Punk\"")
        }
    }

    private fun parseLocalMakeCall(utterance: String): VoiceIntent.MakeCall? {
        val text = utterance.trim().trimEnd('.', '!', '?')
        val patterns = listOf(
            Regex("^(?:give)\\s+(.+?)\\s+(?:a\\s+)?(?:call|ring)$", RegexOption.IGNORE_CASE),
            Regex("^(?:make|place)\\s+(?:a\\s+)?(?:phone\\s+)?call\\s+to\\s+(.+)$", RegexOption.IGNORE_CASE),
            Regex("^(?:call|phone|dial|ring)\\s+(.+)$", RegexOption.IGNORE_CASE),
        )
        val rawTarget = patterns.firstNotNullOfOrNull { it.find(text)?.groupValues?.getOrNull(1)?.trim() }
            ?: return null
        if (rawTarget.isEmpty()) return null

        val labelRegex = Regex(
            "\\s+(?:on|at)\\s+(?:their\\s+|his\\s+|her\\s+)?(mobile|cell|cellphone|work|office|home)(?:\\s+phone|\\s+number)?$",
            RegexOption.IGNORE_CASE,
        )
        val labelMatch = labelRegex.find(rawTarget)
        val phoneLabel = labelMatch?.groupValues?.getOrNull(1)?.let { CarContactsStore.normalizePhoneLabelHint(it) }
            ?.takeIf { it.isNotEmpty() }
        val recipient = rawTarget
            .replace(labelRegex, "")
            .trim('"', '\'', ' ', '.', ',')
        if (recipient.isEmpty()) return null
        return VoiceIntent.MakeCall(recipient = recipient, phoneLabel = phoneLabel)
    }

    private fun parseLocalSendMessage(
        utterance: String,
        knownNames: List<String>,
        focusedThreadTitle: String?,
        syncedContacts: List<CarContactsStore.SyncedContact> = emptyList(),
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
            // 1. Check exact prefix match against known active senders / contact names
            for (name in knownNames.sortedByDescending { it.length }) {
                if (name.isNotBlank() && rest.startsWith("$name ", ignoreCase = true)) {
                    val body = cleanSpokenMessageBody(rest.substring(name.length))
                    if (body.isNotEmpty()) {
                        return VoiceIntent.SendMessage(recipient = name, body = body, channelHint = channelHint)
                    }
                }
            }
            // 2. Fuzzy/phonetic prefix match against synced contacts (handles "Text Jon Smith I'm late"
            //    or "Text No Dario I'm outside" without splitting part of the name into the message body!)
            if (syncedContacts.isNotEmpty()) {
                val fuzzyPrefix = ContactMatcher.matchLeadingContactInUtterance(rest, syncedContacts)
                if (fuzzyPrefix != null) {
                    val (matchedContact, remainingBody) = fuzzyPrefix
                    val body = cleanSpokenMessageBody(remainingBody)
                    if (body.isNotEmpty()) {
                        return VoiceIntent.SendMessage(
                            recipient = matchedContact.displayName,
                            body = body,
                            channelHint = channelHint,
                            contactId = matchedContact.id,
                        )
                    }
                }
            }
            // 3. Otherwise split on comma or first word as recipient name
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
