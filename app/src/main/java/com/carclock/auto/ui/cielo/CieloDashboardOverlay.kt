package com.carclock.auto.ui

import android.os.Handler
import android.os.Looper
import androidx.activity.compose.BackHandler
import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.animateColorAsState
import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateDpAsState
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.slideInHorizontally
import androidx.compose.animation.slideInVertically
import androidx.compose.animation.slideOutHorizontally
import androidx.compose.animation.slideOutVertically
import androidx.compose.animation.togetherWith
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.gestures.detectDragGestures
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.defaultMinSize
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.layout.onGloballyPositioned
import androidx.compose.ui.layout.onSizeChanged
import androidx.compose.ui.layout.positionInRoot
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.carclock.auto.car.CarUiState
import com.carclock.auto.launcher.WebAppStore
import com.carclock.auto.launcher.WebAppStore.WebApp
import com.carclock.auto.media.CarMediaHub
import com.carclock.auto.media.CarMediaNotificationListener
import com.carclock.auto.media.SpotifyAppRemoteConfig
import com.carclock.auto.media.SpotifyRemoteBridge
import com.carclock.auto.messaging.CarMessageSpeaker
import com.carclock.auto.messaging.CarMessageStore
import com.carclock.auto.messaging.CarMessageStore.ChannelType
import com.carclock.auto.messaging.CarMessageStore.ConversationThread
import com.carclock.auto.nav.CarNavHub
import com.carclock.auto.service.ProjectionService
import com.carclock.auto.speech.CarVoiceAssistant
import com.carclock.auto.speech.CarVoiceAssistant.AssistantPhase
import com.carclock.auto.speech.CarVoiceAssistant.ResultCategory
import com.carclock.auto.speech.GeminiNanoSpeechEngine
import kotlinx.coroutines.delay
import kotlin.math.abs
import kotlin.math.roundToInt
import kotlin.math.sin

private const val HEADS_UP_AUTO_DISMISS_MS = 8_500L

/**
 * Spatial Android Auto **Cielo** UI overlay rendered directly over the edge-to-edge 3D Drive3D
 * map ([NavigationPage]).
 *
 * Full-bleed standalone car dashboard with zero top bar or tab strip:
 * 1. **Maps rendering** — full-bleed edge-to-edge 3D map with dynamic safe HUD insets, optical
 *    camera re-centering, and edge-pinned hands-free voice destination search
 * 2. **Media rendering** — artwork-tinted Material 3 Expressive floating card (morphing play/pause,
 *    glanceable seekbar, playing equalizer, multi-session switching) + overlapping Media window
 * 3. **Messaging management** — swipe-dismissible incoming heads-up banner with live TTS Stop,
 *    glanceable Messages deck card, driving-adapted overlapping Inbox & Thread window, Quick
 *    Replies, and Gemini Nano hands-free voice replies
 * 4. **Settings** — launched from the floating rail for Exit to Car, Day/Night/Auto
 *    theme, Car Audio diagnostics & test tone, Live GPS recenter, and parked Web Apps
 */
@Composable
internal fun CieloDashboardOverlay(
    carState: CarUiState,
    nightMode: Boolean,
    themeOverride: CieloThemeOverride,
    drivingRestricted: Boolean,
    navVoicePhase: NavVoicePhase,
    navVoiceMicLevel: Float,
    displaySafeInsets: CarNavHub.MapSafeInsets = CarNavHub.MapSafeInsets.Zero,
    onSelectTheme: (CieloThemeOverride) -> Unit,
    onOpenWebApp: (WebApp) -> Unit,
    onExitToCar: (() -> Unit)?,
    onTestCarAudio: (() -> Unit)?,
    onTestCarMic: (() -> Unit)? = null,
    onRequestAudioCapture: (() -> Unit)?,
    onTriggerNavVoice: () -> Unit,
    onFinishNavVoice: () -> Unit,
    onCancelNavVoice: () -> Unit,
    onSafeInsetsChanged: (CarNavHub.MapSafeInsets) -> Unit,
    onGlassRegionsChanged: (List<CarNavHub.GlassRegion>) -> Unit = {},
    modifier: Modifier = Modifier,
) {
    val context = LocalContext.current
    val mainHandler = remember { Handler(Looper.getMainLooper()) }

    val mediaApps by CarMediaHub.mediaApps.collectAsState()
    val nowPlaying by CarMediaHub.nowPlaying.collectAsState()
    val activeSessions by CarMediaHub.activeSessions.collectAsState()
    val browserState by CarMediaHub.browserState.collectAsState()
    val sessionAccessGranted by CarMediaHub.sessionAccessGranted.collectAsState()
    val mediaActionStatus by CarMediaHub.actionStatus.collectAsState()
    val spotifyConfig by SpotifyAppRemoteConfig.config.collectAsState()
    val spotifyBridgeState by SpotifyRemoteBridge.state.collectAsState()

    val threads by CarMessageStore.conversations.collectAsState()
    val speakingThreadKey by CarMessageSpeaker.speakingThreadKey.collectAsState()
    val speechStatus by GeminiNanoSpeechEngine.status.collectAsState()
    val assistantPhase by CarVoiceAssistant.phase.collectAsState()
    val assistantMicLevel by CarVoiceAssistant.micLevel.collectAsState()
    val externalVoiceToken by CarVoiceAssistant.externalTriggerToken.collectAsState()
    val listenerConnected by CarMediaNotificationListener.connected.collectAsState()
    val serviceState by ProjectionService.state.collectAsState()
    val gpsFix by CarNavHub.gpsFix.collectAsState()
    val webApps by WebAppStore.apps.collectAsState()
    val installedPwas by WebAppStore.installedPwas.collectAsState()

    // Spatial Cielo windowing & card deck state
    var activeDeckCard by remember { mutableStateOf(CieloDeckCard.MEDIA) }
    var deckVisible by remember { mutableStateOf(true) }
    var openWindow by remember { mutableStateOf(CieloOverlayWindow.NONE) }

    // Messaging & Spotify voice search state
    var channelFilter by remember { mutableStateOf<ChannelType?>(null) }
    var openThreadKey by remember { mutableStateOf<String?>(null) }
    var voiceReplyPhase by remember { mutableStateOf<CieloVoiceReplyPhase>(CieloVoiceReplyPhase.Idle) }
    var replyMicLevel by remember { mutableFloatStateOf(0f) }
    var spotifyVoicePhase by remember { mutableStateOf<CieloSpotifyVoicePhase>(CieloSpotifyVoicePhase.Idle) }
    var spotifyVoiceMicLevel by remember { mutableFloatStateOf(0f) }
    var msgFeedback by remember { mutableStateOf<Pair<String, Color>?>(null) }
    var lastHandledExternalVoiceToken by remember { mutableStateOf(externalVoiceToken) }

    // Incoming heads-up banner state (fires when a new or updated message arrives)
    var lastSeenMessageSig by remember {
        mutableStateOf(threads.firstOrNull()?.let { "${it.key}:${it.lastTimeMs}" })
    }
    var headsUpThreadKey by remember { mutableStateOf<String?>(null) }

    // Dynamic Material 3 Expressive seed color extracted from current album artwork
    val artworkSeed = remember(nowPlaying?.artwork) {
        extractArtworkSeedColor(nowPlaying?.artwork)
    }
    val tokens = remember(nightMode, artworkSeed) {
        cieloTokens(nightMode = nightMode, artworkSeed = artworkSeed)
    }

    LaunchedEffect(Unit) {
        CarMediaHub.refresh(context)
        WebAppStore.ensureLoaded(context)
        CarVoiceAssistant.ensureLoaded(context)
        GeminiNanoSpeechEngine.prepareAsync(context)
    }

    LaunchedEffect(externalVoiceToken) {
        if (externalVoiceToken > lastHandledExternalVoiceToken) {
            lastHandledExternalVoiceToken = externalVoiceToken
            val focused = if (openWindow == CieloOverlayWindow.MESSAGING) {
                threads.firstOrNull { it.key == openThreadKey }
            } else {
                null
            }
            CarVoiceAssistant.toggleListening(context, focusedThread = focused)
        }
    }

    LaunchedEffect(threads) {
        val newest = threads.firstOrNull()
        val sig = newest?.let { "${it.key}:${it.lastTimeMs}" }
        if (sig != null && sig != lastSeenMessageSig) {
            lastSeenMessageSig = sig
            if (openWindow != CieloOverlayWindow.MESSAGING || openThreadKey != newest.key) {
                headsUpThreadKey = newest.key
            }
        } else if (sig == null) {
            lastSeenMessageSig = null
            headsUpThreadKey = null
        }
    }

    // Pause heads-up auto-dismiss while the driver is actively listening to that message aloud
    val isSpeakingHeadsUp = headsUpThreadKey != null && speakingThreadKey == headsUpThreadKey
    LaunchedEffect(headsUpThreadKey, isSpeakingHeadsUp) {
        if (headsUpThreadKey != null && !isSpeakingHeadsUp) {
            delay(HEADS_UP_AUTO_DISMISS_MS)
            headsUpThreadKey = null
        }
    }

    LaunchedEffect(msgFeedback) {
        if (msgFeedback != null) {
            delay(3_600L)
            msgFeedback = null
        }
    }

    DisposableEffect(Unit) {
        CarMediaHub.onRequestOpenMediaWindow = {
            mainHandler.post {
                activeDeckCard = CieloDeckCard.MEDIA
                openWindow = CieloOverlayWindow.MEDIA
            }
        }
        onDispose {
            CarMediaHub.onRequestOpenMediaWindow = null
            if (voiceReplyPhase is CieloVoiceReplyPhase.Streaming ||
                spotifyVoicePhase is CieloSpotifyVoicePhase.Listening
            ) {
                GeminiNanoSpeechEngine.cancelDictation()
            }
            if (CarVoiceAssistant.phase.value is AssistantPhase.Listening) {
                CarVoiceAssistant.cancel()
            }
            CarMessageSpeaker.stop()
            onSafeInsetsChanged(CarNavHub.MapSafeInsets.Zero)
        }
    }

    val openThread = threads.firstOrNull { it.key == openThreadKey }
    val headsUpThread = headsUpThreadKey?.let { key -> threads.firstOrNull { it.key == key } }
    val listenerEnabled = listenerConnected || CarMediaNotificationListener.isEnabled(context)

    fun toggleReadThread(thread: ConversationThread) {
        if (speakingThreadKey == thread.key) {
            CarMessageSpeaker.stop()
            msgFeedback = "Stopped reading" to tokens.textSecondary
        } else {
            CarMessageSpeaker.readThread(context, thread)
            msgFeedback = "Reading ${thread.title}…" to tokens.primary
        }
    }

    fun startVoiceReplyFor(thread: ConversationThread) {
        if (voiceReplyPhase is CieloVoiceReplyPhase.Streaming) {
            GeminiNanoSpeechEngine.finishDictation()
            return
        }
        if (voiceReplyPhase is CieloVoiceReplyPhase.Polishing) return

        CarMessageSpeaker.stop()
        headsUpThreadKey = null
        openThreadKey = thread.key
        openWindow = CieloOverlayWindow.MESSAGING
        replyMicLevel = 0f
        voiceReplyPhase = CieloVoiceReplyPhase.Streaming(
            threadKey = thread.key,
            threadTitle = thread.title,
            sourceLabel = "Opening microphone…",
            modeLabel = speechStatus.speechMode.shortLabel,
            liveText = "",
        )
        GeminiNanoSpeechEngine.startDictation(
            context = context,
            onStarted = { sourceLabel, modeLabel ->
                mainHandler.post {
                    voiceReplyPhase = CieloVoiceReplyPhase.Streaming(
                        threadKey = thread.key,
                        threadTitle = thread.title,
                        sourceLabel = sourceLabel,
                        modeLabel = modeLabel,
                        liveText = "",
                    )
                }
            },
            onLevel = { lvl -> mainHandler.post { replyMicLevel = lvl } },
            onPartial = { live ->
                mainHandler.post {
                    val cur = voiceReplyPhase
                    if (cur is CieloVoiceReplyPhase.Streaming) {
                        voiceReplyPhase = cur.copy(liveText = live)
                    }
                }
            },
            onCleaningUp = { raw ->
                mainHandler.post {
                    replyMicLevel = 0f
                    voiceReplyPhase = CieloVoiceReplyPhase.Polishing(
                        threadKey = thread.key,
                        threadTitle = thread.title,
                        rawText = raw,
                    )
                }
            },
            onResult = { res ->
                mainHandler.post {
                    replyMicLevel = 0f
                    voiceReplyPhase = CieloVoiceReplyPhase.DraftReady(
                        threadKey = thread.key,
                        threadTitle = thread.title,
                        text = res.text,
                        cleanedByNano = res.cleanedByGeminiNano,
                    )
                }
            },
            onError = { err ->
                mainHandler.post {
                    replyMicLevel = 0f
                    voiceReplyPhase = CieloVoiceReplyPhase.Error(
                        threadKey = thread.key,
                        message = err,
                    )
                }
            },
        )
    }

    fun cancelVoiceReply() {
        GeminiNanoSpeechEngine.cancelDictation()
        replyMicLevel = 0f
        voiceReplyPhase = CieloVoiceReplyPhase.Idle
    }

    fun sendReplyTo(thread: ConversationThread, replyText: String) {
        val ok = CarMessageStore.sendReply(context, thread.key, replyText)
        if (ok) {
            voiceReplyPhase = CieloVoiceReplyPhase.Idle
            msgFeedback = "Sent via ${thread.channel.label}" to tokens.playingGreen
        } else {
            msgFeedback = "Could not send reply to ${thread.appLabel}" to Color(0xFFF87171)
        }
    }

    fun startSpotifyVoiceSearch() {
        if (spotifyVoicePhase is CieloSpotifyVoicePhase.Listening) {
            GeminiNanoSpeechEngine.finishDictation()
            return
        }
        cancelVoiceReply()
        CarMessageSpeaker.stop()
        openWindow = CieloOverlayWindow.MEDIA
        spotifyVoiceMicLevel = 0f
        spotifyVoicePhase = CieloSpotifyVoicePhase.Listening(
            sourceLabel = "Opening microphone…",
            liveText = "",
        )
        GeminiNanoSpeechEngine.startDictation(
            context = context,
            onStarted = { sourceLabel, _ ->
                mainHandler.post {
                    spotifyVoicePhase = CieloSpotifyVoicePhase.Listening(
                        sourceLabel = sourceLabel,
                        liveText = "",
                    )
                }
            },
            onLevel = { lvl -> mainHandler.post { spotifyVoiceMicLevel = lvl } },
            onPartial = { live ->
                mainHandler.post {
                    val cur = spotifyVoicePhase
                    if (cur is CieloSpotifyVoicePhase.Listening) {
                        spotifyVoicePhase = cur.copy(liveText = live)
                    }
                }
            },
            onCleaningUp = { raw ->
                mainHandler.post {
                    spotifyVoiceMicLevel = 0f
                    spotifyVoicePhase = CieloSpotifyVoicePhase.Searching(raw.trim())
                }
            },
            onResult = { res ->
                mainHandler.post {
                    spotifyVoiceMicLevel = 0f
                    val cleaned = res.text.trim()
                        .replace(Regex("^(?:hey\\s+spotify\\s*,?\\s*|play\\s+|search\\s+(?:spotify\\s+)?(?:for\\s+)?)", RegexOption.IGNORE_CASE), "")
                        .trim()
                        .trimEnd('.', '?', '!')
                    if (cleaned.isNotEmpty()) {
                        spotifyVoicePhase = CieloSpotifyVoicePhase.Idle
                        CarMediaHub.searchSpotify(context, cleaned)
                    } else {
                        spotifyVoicePhase = CieloSpotifyVoicePhase.Error("Didn't catch that — try again")
                    }
                }
            },
            onError = { err ->
                mainHandler.post {
                    spotifyVoiceMicLevel = 0f
                    spotifyVoicePhase = CieloSpotifyVoicePhase.Error(err)
                }
            },
        )
    }

    fun cancelSpotifyVoiceSearch() {
        GeminiNanoSpeechEngine.cancelDictation()
        spotifyVoiceMicLevel = 0f
        spotifyVoicePhase = CieloSpotifyVoicePhase.Idle
    }

    val assistantActive = assistantPhase !is AssistantPhase.Idle
    val navVoiceActive = navVoicePhase !is NavVoicePhase.Idle
    val anyVoiceBarActive = assistantActive || navVoiceActive
    val replyVoiceActive = voiceReplyPhase is CieloVoiceReplyPhase.Streaming ||
        voiceReplyPhase is CieloVoiceReplyPhase.Polishing ||
        spotifyVoicePhase is CieloSpotifyVoicePhase.Listening

    // Hardware Back button hierarchy: active voice -> inner folder/thread -> floating window
    BackHandler(
        enabled = openWindow != CieloOverlayWindow.NONE ||
            voiceReplyPhase !is CieloVoiceReplyPhase.Idle ||
            spotifyVoicePhase !is CieloSpotifyVoicePhase.Idle ||
            assistantActive,
    ) {
        when {
            assistantActive -> CarVoiceAssistant.cancel()
            spotifyVoicePhase !is CieloSpotifyVoicePhase.Idle -> cancelSpotifyVoiceSearch()
            voiceReplyPhase !is CieloVoiceReplyPhase.Idle -> cancelVoiceReply()
            openWindow == CieloOverlayWindow.MEDIA && browserState.app != null -> CarMediaHub.navigateUp()
            openWindow == CieloOverlayWindow.MESSAGING && openThread != null -> openThreadKey = null
            else -> openWindow = CieloOverlayWindow.NONE
        }
    }
    // Determine clear contextual target for the floating rail's Voice action
    val railVoiceReplyTarget = openThread ?: threads.firstOrNull().takeIf {
        it != null && it.canReply && (
            openWindow == CieloOverlayWindow.MESSAGING ||
                (openWindow == CieloOverlayWindow.NONE && deckVisible && activeDeckCard == CieloDeckCard.MESSAGING)
            )
    }
    val voiceModeIsReply = railVoiceReplyTarget != null && railVoiceReplyTarget.canReply

    val density = LocalDensity.current
    val glassRegistry = remember(density, onGlassRegionsChanged) {
        CieloGlassRegistry(density = density, onChanged = onGlassRegionsChanged)
    }
    DisposableEffect(glassRegistry) {
        onDispose { glassRegistry.clear() }
    }
    val swipeExclusionRegistry = remember { CieloSwipeExclusionRegistry() }
    var measuredPortraitDeckHeightDp by remember { mutableIntStateOf(0) }

    CompositionLocalProvider(
        LocalCieloGlassRegistry provides glassRegistry,
        LocalCieloSwipeExclusion provides swipeExclusionRegistry,
    ) {
    // Outer full-bleed anchor matches NavigationPage's exact (0, 0) origin so stained-glass
    // backdrop lenses stay pixel-locked even when displaySafeInsets shift Cielo UI off cutouts.
    Box(
        modifier = modifier
            .fillMaxSize()
            .onGloballyPositioned { coords ->
                val pos = coords.positionInRoot()
                glassRegistry.rootOriginX = pos.x
                glassRegistry.rootOriginY = pos.y
            },
    ) {
    BoxWithConstraints(
        modifier = Modifier
            .fillMaxSize()
            .padding(
                PaddingValues.Absolute(
                    left = displaySafeInsets.leftDp.dp,
                    top = displaySafeInsets.topDp.dp,
                    right = displaySafeInsets.rightDp.dp,
                    bottom = displaySafeInsets.bottomDp.dp,
                ),
            ),
    ) {
        val maxWidthDp = maxWidth.value.roundToInt()
        val maxHeightDp = maxHeight.value.roundToInt()
        val isWideLayout = isCieloWideLayout(maxWidthDp, maxHeightDp)
        val compact = maxHeight < 460.dp || maxWidth < 900.dp
        val railWidthDp = if (compact) 76 else 88
        val dockHeightDp = if (compact) 72 else 82
        val maxRightPanelForCorridor = (maxWidthDp - railWidthDp - 36 - 320).coerceAtLeast(300)
        val deckWidthDp = if (isWideLayout) {
            (maxWidth.value * 0.35f).toInt().coerceIn(310, 436).coerceAtMost(maxRightPanelForCorridor)
        } else {
            (maxWidth.value - 24f).toInt().coerceAtLeast(248)
        }
        val deckHeightDp = if (measuredPortraitDeckHeightDp > 0) {
            measuredPortraitDeckHeightDp
        } else if (compact) {
            240
        } else {
            270
        }
        val windowWidthDp = if (isWideLayout) {
            (maxWidth.value * 0.50f).toInt().coerceIn(360, 590).coerceAtMost(maxRightPanelForCorridor)
        } else {
            (maxWidth.value - 24f).toInt().coerceAtLeast(280)
        }

        // Continuously keep Drive3D HUD safe insets & optical camera view-offset synced with BOTH
        // physical display cutouts/car insets AND floating Cielo chrome.
        val computedInsets = remember(
            displaySafeInsets,
            isWideLayout,
            railWidthDp,
            dockHeightDp,
            deckVisible,
            deckWidthDp,
            deckHeightDp,
            openWindow,
            windowWidthDp,
            headsUpThread != null,
            anyVoiceBarActive,
            maxHeightDp,
        ) {
            displaySafeInsets + computeCieloMapInsets(
                isWideLayout = isWideLayout,
                railWidthDp = railWidthDp,
                dockHeightDp = dockHeightDp,
                deckVisible = deckVisible,
                deckWidthDp = deckWidthDp,
                deckHeightDp = deckHeightDp,
                openWindow = openWindow,
                windowWidthDp = windowWidthDp,
                headsUpVisible = headsUpThread != null,
                voiceBarVisible = anyVoiceBarActive,
                viewportHeightDp = maxHeightDp,
            )
        }
        LaunchedEffect(computedInsets) {
            onSafeInsetsChanged(computedInsets)
        }

        // 1. TOP-CENTER OF MAP CORRIDOR: Floating Heads-Up Incoming Message Banner (never overlaps right column)
        val corridorRightPad = if (isWideLayout) {
            when {
                openWindow != CieloOverlayWindow.NONE -> windowWidthDp + 28
                deckVisible -> deckWidthDp + 28
                else -> 68
            }
        } else {
            12
        }
        AnimatedVisibility(
            visible = headsUpThread != null,
            enter = slideInVertically(
                initialOffsetY = { -it - 24 },
                animationSpec = CieloMotion.expressiveSpring(),
            ) + fadeIn(),
            exit = slideOutVertically(
                targetOffsetY = { -it - 24 },
                animationSpec = CieloMotion.snappySpring(),
            ) + fadeOut(),
            modifier = Modifier
                .align(Alignment.TopCenter)
                .padding(
                    top = 14.dp,
                    start = if (isWideLayout) (railWidthDp + 32).dp else 12.dp,
                    end = corridorRightPad.dp,
                ),
        ) {
            headsUpThread?.let { incoming ->
                CieloMessageHeadsUpBanner(
                    thread = incoming,
                    isSpeakingThisThread = speakingThreadKey == incoming.key,
                    autoDismissDurationMs = HEADS_UP_AUTO_DISMISS_MS,
                    tokens = tokens,
                    compact = compact,
                    onToggleListen = { toggleReadThread(incoming) },
                    onVoiceReply = { startVoiceReplyFor(incoming) },
                    onOpenThread = {
                        headsUpThreadKey = null
                        openThreadKey = incoming.key
                        openWindow = CieloOverlayWindow.MESSAGING
                    },
                    onDismiss = { headsUpThreadKey = null },
                )
            }
        }

        // 2. FLOATING TASKBAR RAIL (Left vertical capsule on wide car displays, bottom dock on portrait)
        val railVoiceListening = assistantActive || navVoiceActive || replyVoiceActive
        val openYouTubeFromRail: () -> Unit = {
            if (!drivingRestricted) {
                cancelVoiceReply()
                cancelSpotifyVoiceSearch()
                if (assistantActive) CarVoiceAssistant.cancel()
                openWindow = CieloOverlayWindow.NONE
                onOpenWebApp(WebAppStore.findYouTubeApp(saved = webApps, installed = installedPwas))
            }
        }
        if (isWideLayout) {
            CieloFloatingRail(
                vertical = true,
                openWindow = openWindow,
                deckVisible = deckVisible,
                isPlaying = nowPlaying?.isPlaying == true,
                unreadCount = threads.size,
                voiceListening = railVoiceListening,
                voiceModeIsReply = voiceModeIsReply,
                tokens = tokens,
                compact = compact,
                gpsLocked = gpsFix != null,
                drivingRestricted = drivingRestricted,
                onMapsClick = {
                    if (openWindow != CieloOverlayWindow.NONE) {
                        openWindow = CieloOverlayWindow.NONE
                    } else {
                        deckVisible = !deckVisible
                    }
                },
                onMediaClick = {
                    if (openWindow == CieloOverlayWindow.MEDIA) {
                        openWindow = CieloOverlayWindow.NONE
                        activeDeckCard = CieloDeckCard.MEDIA
                        deckVisible = true
                    } else {
                        activeDeckCard = CieloDeckCard.MEDIA
                        openWindow = CieloOverlayWindow.MEDIA
                    }
                },
                onMessagesClick = {
                    if (openWindow == CieloOverlayWindow.MESSAGING) {
                        openWindow = CieloOverlayWindow.NONE
                        activeDeckCard = CieloDeckCard.MESSAGING
                        deckVisible = true
                    } else {
                        activeDeckCard = CieloDeckCard.MESSAGING
                        openWindow = CieloOverlayWindow.MESSAGING
                    }
                },
                onYouTubeClick = openYouTubeFromRail,
                onVoiceClick = {
                    val focused = if (openWindow == CieloOverlayWindow.MESSAGING) openThread else null
                    CarVoiceAssistant.toggleListening(context, focusedThread = focused)
                },
                onSettingsClick = {
                    openWindow = if (openWindow == CieloOverlayWindow.SETTINGS) {
                        CieloOverlayWindow.NONE
                    } else {
                        CieloOverlayWindow.SETTINGS
                    }
                },
                modifier = Modifier
                    .align(Alignment.CenterStart)
                    .padding(start = 14.dp)
                    .width(railWidthDp.dp),
            )
        } else {
            CieloFloatingRail(
                vertical = false,
                openWindow = openWindow,
                deckVisible = deckVisible,
                isPlaying = nowPlaying?.isPlaying == true,
                unreadCount = threads.size,
                voiceListening = railVoiceListening,
                voiceModeIsReply = voiceModeIsReply,
                tokens = tokens,
                compact = compact,
                gpsLocked = gpsFix != null,
                drivingRestricted = drivingRestricted,
                onMapsClick = {
                    if (openWindow != CieloOverlayWindow.NONE) {
                        openWindow = CieloOverlayWindow.NONE
                    } else {
                        deckVisible = !deckVisible
                    }
                },
                onMediaClick = {
                    if (openWindow == CieloOverlayWindow.MEDIA) {
                        openWindow = CieloOverlayWindow.NONE
                        activeDeckCard = CieloDeckCard.MEDIA
                        deckVisible = true
                    } else {
                        activeDeckCard = CieloDeckCard.MEDIA
                        openWindow = CieloOverlayWindow.MEDIA
                    }
                },
                onMessagesClick = {
                    if (openWindow == CieloOverlayWindow.MESSAGING) {
                        openWindow = CieloOverlayWindow.NONE
                        activeDeckCard = CieloDeckCard.MESSAGING
                        deckVisible = true
                    } else {
                        activeDeckCard = CieloDeckCard.MESSAGING
                        openWindow = CieloOverlayWindow.MESSAGING
                    }
                },
                onYouTubeClick = openYouTubeFromRail,
                onVoiceClick = {
                    val focused = if (openWindow == CieloOverlayWindow.MESSAGING) openThread else null
                    CarVoiceAssistant.toggleListening(context, focusedThread = focused)
                },
                onSettingsClick = {
                    openWindow = if (openWindow == CieloOverlayWindow.SETTINGS) {
                        CieloOverlayWindow.NONE
                    } else {
                        CieloOverlayWindow.SETTINGS
                    }
                },
                modifier = Modifier
                    .align(Alignment.BottomCenter)
                    .padding(bottom = 12.dp, start = 12.dp, end = 12.dp)
                    .height(dockHeightDp.dp),
            )
        }

        // 3. FLOATING DASHBOARD COLUMN (Full-height stacked Media + Messages on wide screens — zero hole!)
        val showDeck = openWindow == CieloOverlayWindow.NONE && deckVisible
        val showEdgePeek = openWindow == CieloOverlayWindow.NONE && !deckVisible && isWideLayout

        AnimatedVisibility(
            visible = showDeck,
            enter = if (isWideLayout) {
                slideInHorizontally(
                    initialOffsetX = { it + 32 },
                    animationSpec = CieloMotion.expressiveSpring(),
                ) + fadeIn()
            } else {
                slideInVertically(
                    initialOffsetY = { it + 32 },
                    animationSpec = CieloMotion.expressiveSpring(),
                ) + fadeIn()
            },
            exit = if (isWideLayout) {
                slideOutHorizontally(
                    targetOffsetX = { it + 32 },
                    animationSpec = CieloMotion.snappySpring(),
                ) + fadeOut()
            } else {
                slideOutVertically(
                    targetOffsetY = { it + 32 },
                    animationSpec = CieloMotion.snappySpring(),
                ) + fadeOut()
            },
            modifier = if (isWideLayout) {
                Modifier
                    .align(Alignment.CenterEnd)
                    .padding(top = 14.dp, bottom = 14.dp, end = 14.dp)
                    .width(deckWidthDp.dp)
                    .fillMaxHeight()
            } else {
                Modifier
                    .align(Alignment.BottomCenter)
                    .padding(
                        start = 12.dp,
                        end = 12.dp,
                        bottom = (dockHeightDp + 18).dp,
                    )
                    .fillMaxWidth()
                    .onSizeChanged { size ->
                        val hDp = with(density) { size.height.toDp().value.roundToInt() }
                        if (hDp > 0 && hDp != measuredPortraitDeckHeightDp) {
                            measuredPortraitDeckHeightDp = hDp
                        }
                    }
            },
        ) {
            if (isWideLayout) {
                CieloWideDashboardColumn(
                    nowPlaying = nowPlaying,
                    activeSessions = activeSessions,
                    mediaActionStatus = mediaActionStatus,
                    threads = threads,
                    speakingThreadKey = speakingThreadKey,
                    listenerEnabled = listenerEnabled,
                    speechStatus = speechStatus,
                    tokens = tokens,
                    compact = compact,
                    onHideColumn = { deckVisible = false },
                    onOpenMediaWindow = { openWindow = CieloOverlayWindow.MEDIA },
                    onOpenJumpTarget = {
                        CarMediaHub.openCurrentJumpTarget(context, preferContextPlaylist = false)
                        openWindow = CieloOverlayWindow.MEDIA
                    },
                    onOpenContextTarget = {
                        CarMediaHub.openCurrentJumpTarget(context, preferContextPlaylist = true)
                        openWindow = CieloOverlayWindow.MEDIA
                    },
                    onOpenQueue = {
                        CarMediaHub.openSpotifyQueue(context)
                        openWindow = CieloOverlayWindow.MEDIA
                    },
                    onOpenMessagingWindow = { thread ->
                        openThreadKey = thread?.key
                        openWindow = CieloOverlayWindow.MESSAGING
                    },
                    onToggleReadThread = { thread -> toggleReadThread(thread) },
                    onVoiceReplyThread = { thread -> startVoiceReplyFor(thread) },
                    onQuickReply = { thread, text -> sendReplyTo(thread, text) },
                    onMarkRead = { thread ->
                        CarMessageSpeaker.stop()
                        CarMessageStore.markAsRead(thread.key)
                        msgFeedback = "Marked as read" to tokens.playingGreen
                    },
                    modifier = Modifier.fillMaxSize(),
                )
            } else {
                CieloSwipeableCardDeck(
                    activeCard = activeDeckCard,
                    isWideLayout = false,
                    nowPlaying = nowPlaying,
                    activeSessions = activeSessions,
                    mediaActionStatus = mediaActionStatus,
                    threads = threads,
                    speakingThreadKey = speakingThreadKey,
                    listenerEnabled = listenerEnabled,
                    speechStatus = speechStatus,
                    tokens = tokens,
                    compact = compact,
                    onSwitchCard = { next -> activeDeckCard = next },
                    onHideDeck = { deckVisible = false },
                    onOpenMediaWindow = { openWindow = CieloOverlayWindow.MEDIA },
                    onOpenJumpTarget = {
                        CarMediaHub.openCurrentJumpTarget(context, preferContextPlaylist = false)
                        openWindow = CieloOverlayWindow.MEDIA
                    },
                    onOpenContextTarget = {
                        CarMediaHub.openCurrentJumpTarget(context, preferContextPlaylist = true)
                        openWindow = CieloOverlayWindow.MEDIA
                    },
                    onOpenQueue = {
                        CarMediaHub.openSpotifyQueue(context)
                        openWindow = CieloOverlayWindow.MEDIA
                    },
                    onOpenMessagingWindow = { thread ->
                        openThreadKey = thread?.key
                        openWindow = CieloOverlayWindow.MESSAGING
                    },
                    onToggleReadThread = { thread -> toggleReadThread(thread) },
                    onVoiceReplyThread = { thread -> startVoiceReplyFor(thread) },
                    onQuickReply = { thread, text -> sendReplyTo(thread, text) },
                    onMarkRead = { thread ->
                        CarMessageSpeaker.stop()
                        CarMessageStore.markAsRead(thread.key)
                        msgFeedback = "Marked as read" to tokens.playingGreen
                    },
                )
            }
        }

        // Collapsed Edge Peek Pill (live drag-to-pull or tap to spring dashboard column back)
        AnimatedVisibility(
            visible = showEdgePeek,
            enter = slideInHorizontally(
                initialOffsetX = { it },
                animationSpec = CieloMotion.expressiveSpring(),
            ) + fadeIn(),
            exit = slideOutHorizontally(
                targetOffsetX = { it },
                animationSpec = CieloMotion.snappySpring(),
            ) + fadeOut(),
            modifier = Modifier
                .align(Alignment.CenterEnd)
                .padding(end = 6.dp),
        ) {
            CieloEdgePeekPill(
                isPlaying = nowPlaying?.isPlaying == true,
                unreadCount = threads.size,
                tokens = tokens,
                onExpand = { deckVisible = true },
            )
        }

        // 4. OVERLAPPING FLOATING APP WINDOWS (Same 14dp vertical anchor — zero layout jump!)
        AnimatedVisibility(
            visible = openWindow != CieloOverlayWindow.NONE,
            enter = if (isWideLayout) {
                slideInHorizontally(
                    initialOffsetX = { it / 2 },
                    animationSpec = CieloMotion.expressiveSpring(),
                ) + fadeIn()
            } else {
                slideInVertically(
                    initialOffsetY = { it / 2 },
                    animationSpec = CieloMotion.expressiveSpring(),
                ) + fadeIn()
            },
            exit = if (isWideLayout) {
                slideOutHorizontally(
                    targetOffsetX = { it / 2 },
                    animationSpec = CieloMotion.snappySpring(),
                ) + fadeOut()
            } else {
                slideOutVertically(
                    targetOffsetY = { it / 2 },
                    animationSpec = CieloMotion.snappySpring(),
                ) + fadeOut()
            },
            modifier = if (isWideLayout) {
                Modifier
                    .align(Alignment.CenterEnd)
                    .padding(top = 14.dp, bottom = 14.dp, end = 14.dp)
                    .width(windowWidthDp.dp)
                    .fillMaxHeight()
            } else {
                // On narrow portrait screens there isn't enough vertical space for both Drive3D's
                // top+bottom nav cards and a messaging/media sheet, so the app window cleanly fills
                // the viewport above the pinned bottom dock (1-tap Maps button returns to nav).
                Modifier
                    .align(Alignment.TopCenter)
                    .padding(
                        start = 12.dp,
                        top = 14.dp,
                        end = 12.dp,
                        bottom = (dockHeightDp + 18).dp,
                    )
                    .fillMaxSize()
            },
        ) {
            when (openWindow) {
                CieloOverlayWindow.MEDIA -> CieloMediaWindow(
                    apps = mediaApps,
                    nowPlaying = nowPlaying,
                    activeSessions = activeSessions,
                    browserState = browserState,
                    sessionAccessGranted = sessionAccessGranted,
                    spotifyConfigured = spotifyConfig.isConfigured,
                    actionStatus = mediaActionStatus,
                    isWideLayout = isWideLayout,
                    tokens = tokens,
                    compact = compact,
                    onRefresh = { CarMediaHub.refresh(context) },
                    onSelectApp = { CarMediaHub.openMediaApp(context, it) },
                    onSelectSession = { CarMediaHub.selectSession(it) },
                    onOpenFolder = { CarMediaHub.openFolder(it) },
                    onPlayItem = { CarMediaHub.playItem(it) },
                    onNavigateUp = { CarMediaHub.navigateUp() },
                    onCloseWindow = {
                        cancelSpotifyVoiceSearch()
                        openWindow = CieloOverlayWindow.NONE
                    },
                    spotifyVoicePhase = spotifyVoicePhase,
                    spotifyVoiceMicLevel = spotifyVoiceMicLevel,
                    onStartVoiceSearch = { startSpotifyVoiceSearch() },
                    onFinishVoiceSearch = { GeminiNanoSpeechEngine.finishDictation() },
                    onCancelVoiceSearch = { cancelSpotifyVoiceSearch() },
                    onOpenKeyboardSearch = {
                        PhoneKeyboardActivity.launchOrNotify(
                            context = context,
                            mode = PhoneKeyboardActivity.MODE_SPOTIFY_SEARCH,
                            initialQuery = CarMediaHub.spotifySearchQuery.value,
                        )
                    },
                    onOpenQueue = { CarMediaHub.openSpotifyQueue(context) },
                    onOpenJumpTarget = { CarMediaHub.openCurrentJumpTarget(context, preferContextPlaylist = false) },
                    onQueueItem = { CarMediaHub.queueItem(it) },
                    onToggleLike = { CarMediaHub.toggleLikeCurrent(context) },
                    onSeekRelative = { CarMediaHub.seekRelative(it) },
                    modifier = Modifier.fillMaxSize(),
                )

                CieloOverlayWindow.MESSAGING -> CieloMessagingWindow(
                    threads = threads,
                    channelFilter = channelFilter,
                    openThread = openThread,
                    speakingThreadKey = speakingThreadKey,
                    drivingRestricted = drivingRestricted,
                    isWideLayout = isWideLayout,
                    listenerEnabled = listenerEnabled,
                    speechStatus = speechStatus,
                    voiceReplyPhase = voiceReplyPhase,
                    micLevel = replyMicLevel,
                    feedbackBanner = msgFeedback,
                    tokens = tokens,
                    compact = compact,
                    onSelectFilter = { channelFilter = it },
                    onOpenThread = { thread ->
                        cancelVoiceReply()
                        openThreadKey = thread.key
                    },
                    onBackToInbox = {
                        cancelVoiceReply()
                        openThreadKey = null
                    },
                    onToggleReadThread = { thread -> toggleReadThread(thread) },
                    onMarkRead = { thread ->
                        cancelVoiceReply()
                        CarMessageSpeaker.stop()
                        CarMessageStore.markAsRead(thread.key)
                        openThreadKey = null
                        msgFeedback = "Marked as read" to tokens.playingGreen
                    },
                    onStartVoiceReply = { thread -> startVoiceReplyFor(thread) },
                    onFinishVoiceReply = { GeminiNanoSpeechEngine.finishDictation() },
                    onCancelVoiceReply = { cancelVoiceReply() },
                    onSendReply = { thread, text -> sendReplyTo(thread, text) },
                    onCloseWindow = {
                        cancelVoiceReply()
                        openWindow = CieloOverlayWindow.NONE
                    },
                    modifier = Modifier.fillMaxSize(),
                )

                CieloOverlayWindow.SETTINGS -> CieloSettingsWindow(
                    carState = carState,
                    themeOverride = themeOverride,
                    audioStatus = serviceState.audioStatus,
                    audioCaptureAuthorized = serviceState.audioCaptureAuthorized,
                    gpsFix = gpsFix,
                    webApps = webApps,
                    tokens = tokens,
                    compact = compact,
                    isWideLayout = isWideLayout,
                    spotifyStatusText = spotifyBridgeState.statusText,
                    spotifyConnected = spotifyBridgeState.webSignedIn || spotifyBridgeState.connected,
                    onOpenMediaWindow = { openWindow = CieloOverlayWindow.MEDIA },
                    onRefreshMedia = { CarMediaHub.refresh(context) },
                    onSelectTheme = onSelectTheme,
                    onExitToCar = onExitToCar,
                    onTestCarAudio = onTestCarAudio,
                    onTestCarMic = onTestCarMic,
                    onRequestAudioCapture = onRequestAudioCapture,
                    onRecenterGps = {
                        CarNavHub.requestRecenterGps()
                        openWindow = CieloOverlayWindow.NONE
                    },
                    onOpenWebApp = { app ->
                        openWindow = CieloOverlayWindow.NONE
                        onOpenWebApp(app)
                    },
                    onCloseWindow = { openWindow = CieloOverlayWindow.NONE },
                    modifier = Modifier.fillMaxSize(),
                )

                CieloOverlayWindow.NONE -> Unit
            }
        }

        // 5. EDGE-PINNED GEMINI-STYLE VOICE ASSISTANT BAR (Navigate, Messages & Music)
        AnimatedVisibility(
            visible = anyVoiceBarActive,
            enter = slideInVertically(
                initialOffsetY = { it + 24 },
                animationSpec = CieloMotion.expressiveSpring(),
            ) + fadeIn(),
            exit = slideOutVertically(
                targetOffsetY = { it + 24 },
                animationSpec = CieloMotion.snappySpring(),
            ) + fadeOut(),
            modifier = if (isWideLayout) {
                Modifier
                    .align(Alignment.BottomStart)
                    .padding(start = (railWidthDp + 32).dp, bottom = 14.dp, end = corridorRightPad.dp)
            } else {
                Modifier
                    .align(Alignment.BottomCenter)
                    .padding(
                        start = 12.dp,
                        end = 12.dp,
                        bottom = (dockHeightDp + 16).dp,
                    )
            },
        ) {
            if (assistantActive) {
                CieloAssistantVoiceBar(
                    phase = assistantPhase,
                    micLevel = assistantMicLevel,
                    tokens = tokens,
                    compact = compact,
                    onFinishEarly = { CarVoiceAssistant.finishListening() },
                    onConfirmSend = { CarVoiceAssistant.confirmPendingAction(context) },
                    onCancel = { CarVoiceAssistant.cancel() },
                    onSwitchRecipient = { CarVoiceAssistant.cyclePendingRecipient(context) },
                )
            } else {
                CieloEdgeVoiceBar(
                    phase = navVoicePhase,
                    micLevel = navVoiceMicLevel,
                    tokens = tokens,
                    compact = compact,
                    onFinishEarly = onFinishNavVoice,
                    onCancel = onCancelNavVoice,
                )
            }
        }
    }
    }
    }
}

/**
 * Floating Material 3 Expressive Taskbar / Rail anchored cleanly along the driver's edge over
 * the edge-to-edge 3D map. Exposes Maps, Media, Messaging, YouTube, Settings, and context-aware Voice.
 */
@Composable
internal fun CieloFloatingRail(
    vertical: Boolean,
    openWindow: CieloOverlayWindow,
    deckVisible: Boolean,
    isPlaying: Boolean,
    unreadCount: Int,
    voiceListening: Boolean,
    voiceModeIsReply: Boolean,
    tokens: CieloTokens,
    compact: Boolean,
    gpsLocked: Boolean = true,
    drivingRestricted: Boolean = false,
    clockOverride: String? = null,
    onMapsClick: () -> Unit,
    onMediaClick: () -> Unit,
    onMessagesClick: () -> Unit,
    onYouTubeClick: () -> Unit = {},
    onVoiceClick: () -> Unit,
    onSettingsClick: () -> Unit = {},
    modifier: Modifier = Modifier,
) {
    val railBg by animateColorAsState(
        targetValue = tokens.railSurface,
        animationSpec = CieloMotion.snappySpring(),
        label = "cieloRailBg",
    )
    var liveClockText by remember(clockOverride) {
        mutableStateOf(clockOverride ?: formatRailClockNow())
    }
    LaunchedEffect(clockOverride) {
        if (clockOverride != null) {
            liveClockText = clockOverride
        } else {
            while (true) {
                liveClockText = formatRailClockNow()
                delay(15_000L)
            }
        }
    }

    val railShape = RoundedCornerShape(CieloShape.RailRadius)
    val youtubeAccent = if (tokens.isDark) Color(0xFFFF5252) else Color(0xFFDC2626)

    BoxWithConstraints(modifier = modifier) {
        val availableMainDp = if (vertical) {
            if (constraints.hasBoundedHeight) maxHeight.value.roundToInt() else 0
        } else {
            if (constraints.hasBoundedWidth) maxWidth.value.roundToInt() else 0
        }
        val sizing = computeCieloRailSizing(
            vertical = vertical,
            compact = compact,
            availableMainAxisDp = availableMainDp,
        )
        val itemMod = Modifier
            .cieloStainedGlass(
                shape = railShape,
                baseColor = railBg,
                accentColor = tokens.primary,
                tokens = tokens,
                glassId = "rail",
                cornerRadiusDp = 30,
                elevation = 18.dp,
            )
            .padding(sizing.paddingDp.dp)

        if (vertical) {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .then(itemMod),
                verticalArrangement = Arrangement.spacedBy(sizing.spacingDp.dp),
                horizontalAlignment = Alignment.CenterHorizontally,
            ) {
                if (sizing.showClockCluster) {
                    // CarPlay-inspired persistent Live Clock + GPS status anchor at the top of the driver's dock
                    CieloRailClockCluster(
                        timeText = liveClockText,
                        gpsLocked = gpsLocked,
                        tokens = tokens,
                        compact = compact,
                    )
                    Box(
                        modifier = Modifier
                            .width(36.dp)
                            .height(1.dp)
                            .background(tokens.outlineSubtle),
                    )
                }
                CieloRailButton(
                    icon = CarIcons.Navigation,
                    contentDescription = if (openWindow != CieloOverlayWindow.NONE) "Maps" else if (deckVisible) "Full-screen Map" else "Show Cards",
                    selected = openWindow == CieloOverlayWindow.NONE,
                    verticalRail = true,
                    buttonWidthDp = sizing.buttonWidthDp,
                    buttonHeightDp = sizing.buttonHeightDp,
                    tokens = tokens,
                    compact = compact,
                    onClick = onMapsClick,
                )
                CieloRailButton(
                    icon = CarIcons.MusicNote,
                    contentDescription = "Media",
                    selected = openWindow == CieloOverlayWindow.MEDIA,
                    verticalRail = true,
                    showPlayingDot = isPlaying,
                    buttonWidthDp = sizing.buttonWidthDp,
                    buttonHeightDp = sizing.buttonHeightDp,
                    tokens = tokens,
                    compact = compact,
                    onClick = onMediaClick,
                )
                CieloRailButton(
                    icon = CarIcons.Chat,
                    contentDescription = "Messages",
                    selected = openWindow == CieloOverlayWindow.MESSAGING,
                    verticalRail = true,
                    badgeCount = unreadCount,
                    buttonWidthDp = sizing.buttonWidthDp,
                    buttonHeightDp = sizing.buttonHeightDp,
                    tokens = tokens,
                    compact = compact,
                    onClick = onMessagesClick,
                )
                CieloRailButton(
                    icon = CarIcons.YouTube,
                    contentDescription = if (drivingRestricted) "YouTube (Park to watch)" else "YouTube",
                    selected = false,
                    verticalRail = true,
                    enabled = !drivingRestricted,
                    accentTint = if (drivingRestricted) tokens.textMuted.copy(alpha = 0.45f) else youtubeAccent,
                    cornerBadgeText = if (drivingRestricted) "P" else null,
                    buttonWidthDp = sizing.buttonWidthDp,
                    buttonHeightDp = sizing.buttonHeightDp,
                    tokens = tokens,
                    compact = compact,
                    onClick = onYouTubeClick,
                )
                CieloRailButton(
                    icon = CarIcons.Settings,
                    contentDescription = "Settings",
                    selected = openWindow == CieloOverlayWindow.SETTINGS,
                    verticalRail = true,
                    buttonWidthDp = sizing.buttonWidthDp,
                    buttonHeightDp = sizing.buttonHeightDp,
                    tokens = tokens,
                    compact = compact,
                    onClick = onSettingsClick,
                )
                Box(
                    modifier = Modifier
                        .width(28.dp)
                        .height(1.dp)
                        .background(tokens.outlineSubtle),
                )
                val railVoiceBadge = when {
                    voiceModeIsReply -> "MSG"
                    openWindow == CieloOverlayWindow.MEDIA -> "MUS"
                    else -> "ASK"
                }
                val railVoiceDesc = when {
                    voiceModeIsReply -> "Voice reply to message"
                    openWindow == CieloOverlayWindow.MEDIA -> "Voice music search"
                    else -> "Voice assistant for navigation, messages & music"
                }
                CieloRailButton(
                    icon = CarIcons.Mic,
                    contentDescription = railVoiceDesc,
                    selected = voiceListening,
                    verticalRail = true,
                    isVoiceAction = true,
                    voiceBadgeLabel = railVoiceBadge,
                    buttonWidthDp = sizing.buttonWidthDp,
                    buttonHeightDp = sizing.buttonHeightDp,
                    tokens = tokens,
                    compact = compact,
                    onClick = onVoiceClick,
                )
            }
        } else {
            Row(
                modifier = Modifier
                    .fillMaxHeight()
                    .then(itemMod),
                horizontalArrangement = Arrangement.spacedBy(sizing.spacingDp.dp, Alignment.CenterHorizontally),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                if (sizing.showClockCluster) {
                    CieloRailClockCluster(
                        timeText = liveClockText,
                        gpsLocked = gpsLocked,
                        tokens = tokens,
                        compact = true,
                    )
                    Box(
                        modifier = Modifier
                            .height(26.dp)
                            .width(1.dp)
                            .background(tokens.outlineSubtle),
                    )
                }
                CieloRailButton(
                    icon = CarIcons.Navigation,
                    contentDescription = "Maps",
                    selected = openWindow == CieloOverlayWindow.NONE,
                    verticalRail = false,
                    buttonWidthDp = sizing.buttonWidthDp,
                    buttonHeightDp = sizing.buttonHeightDp,
                    tokens = tokens,
                    compact = compact,
                    onClick = onMapsClick,
                )
                CieloRailButton(
                    icon = CarIcons.MusicNote,
                    contentDescription = "Media",
                    selected = openWindow == CieloOverlayWindow.MEDIA,
                    verticalRail = false,
                    showPlayingDot = isPlaying,
                    buttonWidthDp = sizing.buttonWidthDp,
                    buttonHeightDp = sizing.buttonHeightDp,
                    tokens = tokens,
                    compact = compact,
                    onClick = onMediaClick,
                )
                CieloRailButton(
                    icon = CarIcons.Chat,
                    contentDescription = "Messages",
                    selected = openWindow == CieloOverlayWindow.MESSAGING,
                    verticalRail = false,
                    badgeCount = unreadCount,
                    buttonWidthDp = sizing.buttonWidthDp,
                    buttonHeightDp = sizing.buttonHeightDp,
                    tokens = tokens,
                    compact = compact,
                    onClick = onMessagesClick,
                )
                CieloRailButton(
                    icon = CarIcons.YouTube,
                    contentDescription = if (drivingRestricted) "YouTube (Park to watch)" else "YouTube",
                    selected = false,
                    verticalRail = false,
                    enabled = !drivingRestricted,
                    accentTint = if (drivingRestricted) tokens.textMuted.copy(alpha = 0.45f) else youtubeAccent,
                    cornerBadgeText = if (drivingRestricted) "P" else null,
                    buttonWidthDp = sizing.buttonWidthDp,
                    buttonHeightDp = sizing.buttonHeightDp,
                    tokens = tokens,
                    compact = compact,
                    onClick = onYouTubeClick,
                )
                CieloRailButton(
                    icon = CarIcons.Settings,
                    contentDescription = "Settings",
                    selected = openWindow == CieloOverlayWindow.SETTINGS,
                    verticalRail = false,
                    buttonWidthDp = sizing.buttonWidthDp,
                    buttonHeightDp = sizing.buttonHeightDp,
                    tokens = tokens,
                    compact = compact,
                    onClick = onSettingsClick,
                )
                Box(
                    modifier = Modifier
                        .height(26.dp)
                        .width(1.dp)
                        .background(tokens.outlineSubtle),
                )
                val dockVoiceBadge = when {
                    voiceModeIsReply -> "MSG"
                    openWindow == CieloOverlayWindow.MEDIA -> "MUS"
                    else -> "ASK"
                }
                CieloRailButton(
                    icon = CarIcons.Mic,
                    contentDescription = if (voiceModeIsReply) "Voice reply" else "Voice assistant",
                    selected = voiceListening,
                    verticalRail = false,
                    isVoiceAction = true,
                    voiceBadgeLabel = dockVoiceBadge,
                    buttonWidthDp = sizing.buttonWidthDp,
                    buttonHeightDp = sizing.buttonHeightDp,
                    tokens = tokens,
                    compact = compact,
                    onClick = onVoiceClick,
                )
            }
        }
    }
}

private fun formatRailClockNow(): String {
    val now = java.time.LocalTime.now()
    val hour12 = ((now.hour + 11) % 12) + 1
    return "%d:%02d".format(java.util.Locale.US, hour12, now.minute)
}

@Composable
private fun CieloRailClockCluster(
    timeText: String,
    gpsLocked: Boolean,
    tokens: CieloTokens,
    compact: Boolean,
) {
    Column(
        modifier = Modifier
            .clip(RoundedCornerShape(16.dp))
            .padding(horizontal = 4.dp, vertical = if (compact) 4.dp else 6.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.spacedBy(4.dp),
    ) {
        val baseClockSize = if (compact) 18.sp else 21.sp
        val clockBudget = if (compact) 64.dp else 72.dp
        val clockFontSize = when {
            rememberCieloTextFits(timeText, baseClockSize, FontWeight.ExtraBold, availableWidthDp = clockBudget) -> baseClockSize
            rememberCieloTextFits(timeText, 16.sp, FontWeight.ExtraBold, availableWidthDp = clockBudget) -> 16.sp
            else -> 13.5.sp
        }
        Text(
            text = timeText,
            color = tokens.textPrimary,
            maxLines = 1,
            softWrap = false,
            style = TextStyle(
                fontSize = clockFontSize,
                fontWeight = FontWeight.ExtraBold,
                letterSpacing = (-0.4).sp,
                fontFeatureSettings = "tnum",
            ),
        )
        Row(
            horizontalArrangement = Arrangement.spacedBy(4.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Box(
                modifier = Modifier
                    .size(7.dp)
                    .clip(CircleShape)
                    .background(if (gpsLocked) tokens.playingGreen else tokens.textMuted),
            )
            Text(
                text = if (gpsLocked) "GPS" else "SIM",
                color = tokens.textMuted,
                maxLines = 1,
                softWrap = false,
                style = TextStyle(
                    fontSize = 10.5.sp,
                    fontWeight = FontWeight.Bold,
                    letterSpacing = 0.5.sp,
                ),
            )
        }
    }
}

@Composable
private fun CieloRailButton(
    icon: ImageVector,
    contentDescription: String,
    selected: Boolean,
    tokens: CieloTokens,
    compact: Boolean,
    verticalRail: Boolean = true,
    enabled: Boolean = true,
    accentTint: Color? = null,
    cornerBadgeText: String? = null,
    showPlayingDot: Boolean = false,
    badgeCount: Int = 0,
    isVoiceAction: Boolean = false,
    voiceBadgeLabel: String = "ASK",
    buttonWidthDp: Int = if (compact) 58 else CieloTouch.PrimaryTarget.value.roundToInt(),
    buttonHeightDp: Int = if (compact) 58 else CieloTouch.PrimaryTarget.value.roundToInt(),
    onClick: () -> Unit,
) {
    val bg by animateColorAsState(
        targetValue = when {
            isVoiceAction && selected -> Color(0xFFEF4444)
            selected -> tokens.primaryContainer
            isVoiceAction -> tokens.tonalContainer.copy(alpha = 0.65f)
            else -> Color.Transparent
        },
        animationSpec = CieloMotion.snappySpring(),
        label = "cieloRailBtnBg",
    )
    val iconTint by animateColorAsState(
        targetValue = when {
            isVoiceAction && selected -> Color.White
            selected -> tokens.onPrimaryContainer
            accentTint != null -> accentTint
            isVoiceAction -> tokens.primary
            else -> tokens.textSecondary
        },
        animationSpec = CieloMotion.snappySpring(),
        label = "cieloRailBtnTint",
    )
    val corner by animateDpAsState(
        targetValue = if (selected) 18.dp else 26.dp,
        animationSpec = CieloMotion.expressiveSpring(),
        label = "cieloRailBtnCorner",
    )
    val minDim = minOf(buttonWidthDp, buttonHeightDp)
    val normalIconSize = when {
        minDim >= 68 -> 34.dp
        minDim >= 54 -> 26.dp
        else -> 24.dp
    }
    val voiceIconSize = when {
        minDim >= 68 -> 28.dp
        minDim >= 54 -> 22.dp
        else -> 20.dp
    }
    val voiceBadgeFontSize = when {
        minDim >= 68 -> CieloType.RailBadge
        minDim >= 54 -> 12.sp
        else -> 11.sp
    }

    Box(
        modifier = Modifier
            .width(buttonWidthDp.dp)
            .height(buttonHeightDp.dp)
            .clip(RoundedCornerShape(corner))
            .background(bg)
            .then(
                if (selected && !isVoiceAction) {
                    Modifier.border(
                        width = 1.25.dp,
                        color = tokens.primary.copy(alpha = if (tokens.isDark) 0.55f else 0.36f),
                        shape = RoundedCornerShape(corner),
                    )
                } else {
                    Modifier
                },
            )
            .cieloTactileClickable(enabled = enabled, onClick = onClick),
        contentAlignment = Alignment.Center,
    ) {
        // CarPlay-inspired luminous edge indicator bar for the active app
        if (selected && !isVoiceAction) {
            Box(
                modifier = if (verticalRail) {
                    Modifier
                        .align(Alignment.CenterStart)
                        .padding(start = 3.dp)
                        .width(3.5.dp)
                        .height(26.dp)
                        .clip(CircleShape)
                        .background(tokens.primary)
                } else {
                    Modifier
                        .align(Alignment.BottomCenter)
                        .padding(bottom = 3.dp)
                        .width(24.dp)
                        .height(3.5.dp)
                        .clip(CircleShape)
                        .background(tokens.primary)
                },
            )
        }

        val showVoiceBadgeText = isVoiceAction && !selected && rememberCieloTextFits(
            text = voiceBadgeLabel,
            fontSize = voiceBadgeFontSize,
            fontWeight = FontWeight.ExtraBold,
            availableWidthDp = (buttonWidthDp.dp - 12.dp).coerceAtLeast(0.dp),
        )

        if (showVoiceBadgeText) {
            Column(
                horizontalAlignment = Alignment.CenterHorizontally,
                verticalArrangement = Arrangement.spacedBy(2.dp),
            ) {
                Icon(
                    imageVector = icon,
                    contentDescription = contentDescription,
                    tint = iconTint,
                    modifier = Modifier.size(voiceIconSize),
                )
                Text(
                    text = voiceBadgeLabel,
                    color = tokens.primary,
                    fontSize = voiceBadgeFontSize,
                    fontWeight = FontWeight.ExtraBold,
                    lineHeight = if (minDim >= 68) 14.sp else 12.sp,
                    maxLines = 1,
                    softWrap = false,
                )
            }
        } else {
            Icon(
                imageVector = icon,
                contentDescription = contentDescription,
                tint = iconTint,
                modifier = Modifier.size(normalIconSize),
            )
        }

        if (showPlayingDot) {
            CieloMiniEqualizerBadge(
                color = tokens.playingGreen,
                backdrop = tokens.railSurface,
                modifier = Modifier
                    .align(Alignment.TopEnd)
                    .padding(5.dp),
            )
        }

        if (badgeCount > 0) {
            Box(
                modifier = Modifier
                    .align(Alignment.TopEnd)
                    .padding(3.dp)
                    .clip(CircleShape)
                    .background(tokens.messageBadgeBg)
                    .padding(horizontal = 7.dp, vertical = 2.dp),
                contentAlignment = Alignment.Center,
            ) {
                Text(
                    text = if (badgeCount > 9) "9+" else "$badgeCount",
                    color = tokens.messageBadgeText,
                    style = TextStyle(
                        fontSize = CieloType.RailBadge,
                        fontWeight = FontWeight.ExtraBold,
                        fontFeatureSettings = "tnum",
                    ),
                )
            }
        }

        if (cornerBadgeText != null) {
            Box(
                modifier = Modifier
                    .align(Alignment.TopEnd)
                    .padding(4.dp)
                    .clip(CircleShape)
                    .background(tokens.tonalContainer)
                    .border(1.dp, tokens.outline, CircleShape)
                    .padding(horizontal = 5.dp, vertical = 1.dp),
                contentAlignment = Alignment.Center,
            ) {
                Text(
                    text = cornerBadgeText,
                    color = tokens.textMuted,
                    style = TextStyle(
                        fontSize = 10.sp,
                        fontWeight = FontWeight.ExtraBold,
                    ),
                )
            }
        }
    }
}

@Composable
private fun CieloMiniEqualizerBadge(
    color: Color,
    backdrop: Color,
    modifier: Modifier = Modifier,
) {
    val transition = rememberInfiniteTransition(label = "railEq")
    val phase by transition.animateFloat(
        initialValue = 0f,
        targetValue = 6.2831855f,
        animationSpec = infiniteRepeatable(
            animation = tween(durationMillis = 1050, easing = LinearEasing),
            repeatMode = RepeatMode.Restart,
        ),
        label = "railEqPhase",
    )
    Row(
        modifier = modifier
            .clip(CircleShape)
            .background(backdrop.copy(alpha = 0.92f))
            .border(1.dp, color.copy(alpha = 0.55f), CircleShape)
            .padding(horizontal = 4.dp, vertical = 3.dp),
        horizontalArrangement = Arrangement.spacedBy(2.dp),
        verticalAlignment = Alignment.Bottom,
    ) {
        val heights = listOf(
            (4f + 6f * ((sin(phase.toDouble()) + 1.0) * 0.5).toFloat()),
            (5f + 7f * ((sin(phase.toDouble() + 1.9) + 1.0) * 0.5).toFloat()),
            (4f + 6f * ((sin(phase.toDouble() + 3.8) + 1.0) * 0.5).toFloat()),
        )
        heights.forEach { h ->
            Box(
                modifier = Modifier
                    .width(2.5.dp)
                    .height(h.dp)
                    .clip(CircleShape)
                    .background(color),
            )
        }
    }
}

/**
 * Full-height harmonized right dashboard column for wide/landscape car displays (matching
 * CarPlay Dashboard & Android Auto Cielo spatial composition with zero right-side empty hole):
 * - Top card (`54%` height): Hero Media card with artwork glow, seekbar, transport, and integrated hide trigger
 * - Bottom card (`46%` height): Live Messages triage card always glanceable with zero extra taps
 * - Live 1:1 horizontal swipe-right gesture anywhere on the column collapses both cards into [CieloEdgePeekPill].
 */
@Composable
internal fun CieloWideDashboardColumn(
    nowPlaying: CarMediaHub.PlaybackSnapshot?,
    activeSessions: List<CarMediaHub.PlaybackSnapshot>,
    mediaActionStatus: String?,
    threads: List<ConversationThread>,
    speakingThreadKey: String?,
    listenerEnabled: Boolean,
    speechStatus: GeminiNanoSpeechEngine.EngineStatus,
    tokens: CieloTokens,
    compact: Boolean,
    onHideColumn: () -> Unit,
    onOpenMediaWindow: () -> Unit,
    onOpenMessagingWindow: (ConversationThread?) -> Unit,
    onToggleReadThread: (ConversationThread) -> Unit,
    onVoiceReplyThread: (ConversationThread) -> Unit,
    onQuickReply: (ConversationThread, String) -> Unit = { _, _ -> },
    onMarkRead: (ConversationThread) -> Unit,
    onSeekTo: (Long) -> Unit = { CarMediaHub.seekTo(it) },
    onOpenJumpTarget: (() -> Unit)? = null,
    onOpenContextTarget: (() -> Unit)? = null,
    onOpenQueue: (() -> Unit)? = null,
    modifier: Modifier = Modifier,
) {
    var dragX by remember { mutableFloatStateOf(0f) }
    val animatedDragX by animateFloatAsState(
        targetValue = dragX,
        animationSpec = CieloMotion.snappySpring(),
        label = "cieloWideColumnDragX",
    )

    Column(
        modifier = modifier
            .graphicsLayer {
                translationX = animatedDragX.coerceAtLeast(0f)
                alpha = (1f - (animatedDragX / 260f).coerceIn(0f, 0.55f))
            }
            .cieloSwipeInterceptor(
                allowHorizontal = true,
                allowVertical = false,
                horizontalDirection = +1,
                onDragStart = { dragX = 0f },
                onHorizontalDrag = { _, totalX ->
                    dragX = totalX.coerceIn(0f, 220f)
                },
                onHorizontalDragEnd = { totalX ->
                    if (totalX > 72f) {
                        onHideColumn()
                    }
                    dragX = 0f
                },
                onDragCancel = { dragX = 0f },
            ),
        verticalArrangement = Arrangement.spacedBy(10.dp),
    ) {
        CieloMediaCard(
            nowPlaying = nowPlaying,
            activeSessions = activeSessions,
            actionStatus = mediaActionStatus,
            tokens = tokens,
            compact = compact,
            fillHeight = true,
            onTogglePlayPause = { CarMediaHub.togglePlayPause() },
            onSkipPrevious = { CarMediaHub.skipPrevious() },
            onSkipNext = { CarMediaHub.skipNext() },
            onCycleSession = { CarMediaHub.cycleSession(it) },
            onOpenMediaWindow = onOpenMediaWindow,
            onCollapseColumn = onHideColumn,
            onSeekTo = onSeekTo,
            onOpenJumpTarget = onOpenJumpTarget,
            onOpenContextTarget = onOpenContextTarget,
            onOpenQueue = onOpenQueue,
            modifier = Modifier
                .weight(0.53f)
                .fillMaxWidth(),
        )

        CieloMessagesCard(
            threads = threads,
            speakingThreadKey = speakingThreadKey,
            listenerEnabled = listenerEnabled,
            speechStatus = speechStatus,
            tokens = tokens,
            compact = compact,
            fillHeight = true,
            onToggleReadThread = onToggleReadThread,
            onVoiceReplyThread = onVoiceReplyThread,
            onQuickReply = onQuickReply,
            onMarkRead = onMarkRead,
            onOpenMessagingWindow = onOpenMessagingWindow,
            modifier = Modifier
                .weight(0.47f)
                .fillMaxWidth(),
        )
    }
}

/**
 * Cielo's vertically swipeable floating dashboard card deck (used on narrow/portrait screens) with
 * **live 1:1 finger tracking**:
 * - Drag up/down (with rubber-band feel) to flip between Media and Messages cards.
 * - Drag outward toward the screen edge (or tap the car-safe hide button) to collapse into
 *   [CieloEdgePeekPill] for full-screen edge-to-edge navigation.
 */
@Composable
internal fun CieloSwipeableCardDeck(
    activeCard: CieloDeckCard,
    isWideLayout: Boolean,
    nowPlaying: CarMediaHub.PlaybackSnapshot?,
    activeSessions: List<CarMediaHub.PlaybackSnapshot>,
    mediaActionStatus: String?,
    threads: List<ConversationThread>,
    speakingThreadKey: String?,
    listenerEnabled: Boolean,
    speechStatus: GeminiNanoSpeechEngine.EngineStatus,
    tokens: CieloTokens,
    compact: Boolean,
    onSwitchCard: (CieloDeckCard) -> Unit,
    onHideDeck: () -> Unit,
    onOpenMediaWindow: () -> Unit,
    onOpenMessagingWindow: (ConversationThread?) -> Unit,
    onToggleReadThread: (ConversationThread) -> Unit,
    onVoiceReplyThread: (ConversationThread) -> Unit,
    onQuickReply: (ConversationThread, String) -> Unit = { _, _ -> },
    onMarkRead: (ConversationThread) -> Unit,
    onOpenJumpTarget: (() -> Unit)? = null,
    onOpenContextTarget: (() -> Unit)? = null,
    onOpenQueue: (() -> Unit)? = null,
) {
    var dragX by remember { mutableFloatStateOf(0f) }
    var dragY by remember { mutableFloatStateOf(0f) }
    val animatedDragX by animateFloatAsState(
        targetValue = dragX,
        animationSpec = CieloMotion.snappySpring(),
        label = "cieloDeckDragX",
    )
    val animatedDragY by animateFloatAsState(
        targetValue = dragY,
        animationSpec = CieloMotion.snappySpring(),
        label = "cieloDeckDragY",
    )

    Column(
        modifier = Modifier
            .graphicsLayer {
                translationX = animatedDragX
                translationY = animatedDragY * 0.45f
                alpha = if (isWideLayout && animatedDragX > 0f) {
                    (1f - (animatedDragX / 240f).coerceIn(0f, 0.55f))
                } else {
                    1f
                }
            }
            .cieloSwipeInterceptor(
                key1 = activeCard,
                key2 = isWideLayout,
                allowHorizontal = isWideLayout,
                allowVertical = true,
                horizontalDirection = +1,
                onDragStart = {
                    dragX = 0f
                    dragY = 0f
                },
                onHorizontalDrag = { _, totalX ->
                    dragX = totalX.coerceIn(0f, 200f)
                    dragY = 0f
                },
                onVerticalDrag = { _, totalY ->
                    dragY = totalY.coerceIn(-96f, 96f)
                    dragX = 0f
                },
                onHorizontalDragEnd = { totalX ->
                    if (isWideLayout && totalX > 72f) {
                        onHideDeck()
                    }
                    dragX = 0f
                    dragY = 0f
                },
                onVerticalDragEnd = { totalY ->
                    if (abs(totalY) > 48f) {
                        val next = if (activeCard == CieloDeckCard.MEDIA) {
                            CieloDeckCard.MESSAGING
                        } else {
                            CieloDeckCard.MEDIA
                        }
                        onSwitchCard(next)
                    }
                    dragX = 0f
                    dragY = 0f
                },
                onDragCancel = {
                    dragX = 0f
                    dragY = 0f
                },
            ),
        verticalArrangement = Arrangement.spacedBy(CieloTouch.MinSpacing),
        horizontalAlignment = Alignment.End,
    ) {
        // Car-safe Cielo floating deck pill bar (all targets >= 52dp height)
        Row(
            modifier = Modifier
                .clip(CircleShape)
                .background(tokens.railSurface)
                .border(1.25.dp, tokens.outline, CircleShape)
                .padding(horizontal = 6.dp, vertical = 4.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(6.dp),
        ) {
            CieloDeckTabChip(
                label = "Media",
                selected = activeCard == CieloDeckCard.MEDIA,
                dotColor = if (nowPlaying?.isPlaying == true) tokens.playingGreen else null,
                tokens = tokens,
                onClick = { onSwitchCard(CieloDeckCard.MEDIA) },
            )
            CieloDeckTabChip(
                label = if (threads.isEmpty()) "Messages" else "Msgs (${threads.size})",
                selected = activeCard == CieloDeckCard.MESSAGING,
                dotColor = if (threads.isNotEmpty()) tokens.messageBadgeBg else null,
                tokens = tokens,
                onClick = { onSwitchCard(CieloDeckCard.MESSAGING) },
            )
            Box(
                modifier = Modifier
                    .size(CieloTouch.CompactTarget)
                    .clip(CircleShape)
                    .background(tokens.tonalContainer)
                    .cieloTactileClickable(onClick = onHideDeck),
                contentAlignment = Alignment.Center,
            ) {
                Icon(
                    imageVector = if (isWideLayout) CarIcons.ChevronRight else CarIcons.Close,
                    contentDescription = "Hide card for full-screen map",
                    tint = tokens.textSecondary,
                    modifier = Modifier.size(22.dp),
                )
            }
        }

        AnimatedContent(
            targetState = activeCard,
            transitionSpec = {
                val direction = if (targetState == CieloDeckCard.MESSAGING) 1 else -1
                (slideInVertically(
                    initialOffsetY = { direction * (it / 3) },
                    animationSpec = CieloMotion.expressiveSpring(),
                ) + fadeIn(animationSpec = tween(180))) togetherWith
                    (slideOutVertically(
                        targetOffsetY = { -direction * (it / 3) },
                        animationSpec = CieloMotion.snappySpring(),
                    ) + fadeOut(animationSpec = tween(140)))
            },
            label = "cieloDeckFlip",
        ) { card ->
            when (card) {
                CieloDeckCard.MEDIA -> CieloMediaCard(
                    nowPlaying = nowPlaying,
                    activeSessions = activeSessions,
                    actionStatus = mediaActionStatus,
                    tokens = tokens,
                    compact = compact,
                    onTogglePlayPause = { CarMediaHub.togglePlayPause() },
                    onSkipPrevious = { CarMediaHub.skipPrevious() },
                    onSkipNext = { CarMediaHub.skipNext() },
                    onCycleSession = { CarMediaHub.cycleSession(it) },
                    onOpenMediaWindow = onOpenMediaWindow,
                    onOpenJumpTarget = onOpenJumpTarget,
                    onOpenContextTarget = onOpenContextTarget,
                    onOpenQueue = onOpenQueue,
                    modifier = Modifier.fillMaxWidth(),
                )

                CieloDeckCard.MESSAGING -> CieloMessagesCard(
                    threads = threads,
                    speakingThreadKey = speakingThreadKey,
                    listenerEnabled = listenerEnabled,
                    speechStatus = speechStatus,
                    tokens = tokens,
                    compact = compact,
                    onToggleReadThread = onToggleReadThread,
                    onVoiceReplyThread = onVoiceReplyThread,
                    onQuickReply = onQuickReply,
                    onMarkRead = onMarkRead,
                    onOpenMessagingWindow = onOpenMessagingWindow,
                    modifier = Modifier.fillMaxWidth(),
                )
            }
        }
    }
}

@Composable
private fun CieloDeckTabChip(
    label: String,
    selected: Boolean,
    dotColor: Color?,
    tokens: CieloTokens,
    onClick: () -> Unit,
) {
    Row(
        modifier = Modifier
            .defaultMinSize(minHeight = CieloTouch.CompactTarget)
            .clip(CircleShape)
            .background(if (selected) tokens.primaryContainer else Color.Transparent)
            .cieloTactileClickable(onClick = onClick)
            .padding(horizontal = 14.dp, vertical = 10.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(6.dp),
    ) {
        if (dotColor != null) {
            Box(
                modifier = Modifier
                    .size(8.dp)
                    .clip(CircleShape)
                    .background(dotColor),
            )
        }
        Text(
            text = label,
            color = if (selected) tokens.onPrimaryContainer else tokens.textSecondary,
            style = TextStyle(
                fontSize = CieloType.Label,
                fontWeight = if (selected) FontWeight.Bold else FontWeight.SemiBold,
                fontFeatureSettings = "tnum",
            ),
            maxLines = 1,
        )
    }
}

/**
 * Compact edge peek handle shown when the driver swipes the floating Cielo card deck away for
 * unobstructed full-screen 3D navigation. Tap or pull left with live 1:1 drag follow-through.
 */
@Composable
internal fun CieloEdgePeekPill(
    isPlaying: Boolean,
    unreadCount: Int,
    tokens: CieloTokens,
    onExpand: () -> Unit,
) {
    var pullX by remember { mutableFloatStateOf(0f) }
    val animatedPull by animateFloatAsState(
        targetValue = pullX,
        animationSpec = CieloMotion.snappySpring(),
        label = "cieloPeekPull",
    )
    val shape = RoundedCornerShape(topStart = 24.dp, bottomStart = 24.dp, topEnd = 10.dp, bottomEnd = 10.dp)
    Column(
        modifier = Modifier
            .defaultMinSize(minWidth = CieloTouch.CompactTarget, minHeight = 88.dp)
            .graphicsLayer { translationX = animatedPull }
            .cieloStainedGlass(
                shape = shape,
                baseColor = tokens.railSurface,
                accentColor = tokens.primary,
                tokens = tokens,
                glassId = "peek",
                cornerRadiusDp = 24,
                elevation = 14.dp,
            )
            .cieloSwipeInterceptor(
                allowHorizontal = true,
                allowVertical = false,
                horizontalDirection = -1,
                onDragStart = { pullX = 0f },
                onHorizontalDrag = { _, totalX -> pullX = totalX.coerceIn(-68f, 0f) },
                onHorizontalDragEnd = { totalX ->
                    if (totalX < -24f) onExpand()
                    pullX = 0f
                },
                onDragCancel = { pullX = 0f },
            )
            .cieloTactileClickable(onClick = onExpand)
            .padding(horizontal = 12.dp, vertical = 16.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.spacedBy(8.dp),
    ) {
        Icon(
            imageVector = CarIcons.ChevronLeft,
            contentDescription = "Show Media & Messages card",
            tint = tokens.primary,
            modifier = Modifier.size(24.dp),
        )
        if (isPlaying) {
            CieloPlayingEqualizer(color = tokens.playingGreen)
        }
        if (unreadCount > 0) {
            Box(
                modifier = Modifier
                    .clip(CircleShape)
                    .background(tokens.messageBadgeBg)
                    .padding(horizontal = 6.dp, vertical = 2.dp),
            ) {
                Text(
                    text = if (unreadCount > 9) "9+" else "$unreadCount",
                    color = tokens.messageBadgeText,
                    style = TextStyle(
                        fontSize = CieloType.RailBadge,
                        fontWeight = FontWeight.ExtraBold,
                        fontFeatureSettings = "tnum",
                    ),
                )
            }
        }
    }
}

/**
 * Cielo's redesigned edge-pinned voice waveform pill: sits cleanly along the navigation rail
 * edge instead of obscuring the center of the 3D map while listening/polishing a destination.
 */
@Composable
internal fun CieloEdgeVoiceBar(
    phase: NavVoicePhase,
    micLevel: Float,
    tokens: CieloTokens,
    compact: Boolean,
    onFinishEarly: () -> Unit,
    onCancel: () -> Unit,
) {
    val infinite = rememberInfiniteTransition(label = "cieloVoiceWave")
    val wavePhase by infinite.animateFloat(
        initialValue = 0f,
        targetValue = 6.2831855f,
        animationSpec = infiniteRepeatable(
            animation = tween(1200, easing = LinearEasing),
            repeatMode = RepeatMode.Restart,
        ),
        label = "wavePhase",
    )

    val glowBrush = Brush.horizontalGradient(
        colors = listOf(
            Color(0xFF4285F4),
            Color(0xFF9B72CB),
            Color(0xFFD96570),
            tokens.primary,
        ),
    )
    val shape = RoundedCornerShape(28.dp)

    Row(
        modifier = Modifier
            .widthIn(max = 580.dp)
            .cieloStainedGlass(
                shape = shape,
                baseColor = tokens.bannerSurface,
                accentColor = Color(0xFF9B72CB),
                tokens = tokens,
                glassId = "voice",
                cornerRadiusDp = 28,
                borderWidth = 0.dp,
                elevation = 22.dp,
            )
            .border(1.75.dp, glowBrush, shape)
            .padding(horizontal = if (compact) 14.dp else 18.dp, vertical = if (compact) 8.dp else 10.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        // Animated expressive 4-bar waveform
        Row(
            horizontalArrangement = Arrangement.spacedBy(3.5.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            val baseLevel = if (phase is NavVoicePhase.Streaming) micLevel.coerceIn(0.2f, 1f) else 0.55f
            repeat(4) { i ->
                val wave = ((sin(wavePhase + i * 1.1f) + 1f) * 0.5f)
                val barHeight = (10f + (24f * baseLevel * (0.45f + 0.55f * wave))).dp
                Box(
                    modifier = Modifier
                        .width(4.5.dp)
                        .height(barHeight)
                        .clip(CircleShape)
                        .background(if (i % 2 == 0) tokens.primary else Color(0xFF9B72CB)),
                )
            }
        }

        Column(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(2.dp)) {
            Text(
                text = when (phase) {
                    is NavVoicePhase.Streaming -> if (phase.liveText.isNotBlank()) "“${phase.liveText}”" else "Speak destination…"
                    is NavVoicePhase.Polishing -> "Routing “${phase.rawText}”…"
                    is NavVoicePhase.Routed -> "Navigating to “${phase.query}”"
                    is NavVoicePhase.Error -> phase.message
                    NavVoicePhase.Idle -> ""
                },
                color = tokens.textPrimary,
                fontSize = if (compact) CieloType.BodyCompact else CieloType.Body,
                fontWeight = FontWeight.Bold,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis,
            )
            val sub = when (phase) {
                is NavVoicePhase.Streaming -> "Maps Voice • ${phase.sourceLabel} • ${phase.modeLabel}"
                is NavVoicePhase.Polishing -> "Gemini Nano on-device cleanup"
                is NavVoicePhase.Routed -> "Route preview ready"
                is NavVoicePhase.Error -> "Voice destination search"
                NavVoicePhase.Idle -> ""
            }
            if (sub.isNotEmpty()) {
                Text(
                    text = sub,
                    color = tokens.textSecondary,
                    fontSize = CieloType.Meta,
                    fontWeight = FontWeight.Medium,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis,
                )
            }
        }

        if (phase is NavVoicePhase.Streaming) {
            Box(
                modifier = Modifier
                    .defaultMinSize(minWidth = 72.dp, minHeight = CieloTouch.CompactTarget)
                    .clip(CircleShape)
                    .background(tokens.primary)
                    .cieloTactileClickable(onClick = onFinishEarly)
                    .padding(horizontal = 20.dp, vertical = 10.dp),
                contentAlignment = Alignment.Center,
            ) {
                Text(
                    text = "Go",
                    color = tokens.onPrimary,
                    fontSize = CieloType.Action,
                    fontWeight = FontWeight.Bold,
                )
            }
        }

        if (phase is NavVoicePhase.Streaming || phase is NavVoicePhase.Error) {
            Box(
                modifier = Modifier
                    .size(CieloTouch.CompactTarget)
                    .clip(CircleShape)
                    .background(tokens.tonalContainer)
                    .cieloTactileClickable(onClick = onCancel),
                contentAlignment = Alignment.Center,
            ) {
                Icon(
                    imageVector = CarIcons.Close,
                    contentDescription = "Cancel voice",
                    tint = tokens.textPrimary,
                    modifier = Modifier.size(26.dp),
                )
            }
        }
    }
}

/**
 * Unified LLM Voice Assistant pill anchored along the Cielo rail edge.
 * Supports listening waveform, LLM classification status, interactive Send/Cancel confirmation
 * for voice-composed WhatsApp/SMS messages, and category-styled Navigate / Music / Messaging feedback.
 */
@Composable
internal fun CieloAssistantVoiceBar(
    phase: AssistantPhase,
    micLevel: Float,
    tokens: CieloTokens,
    compact: Boolean,
    onFinishEarly: () -> Unit,
    onConfirmSend: () -> Unit,
    onCancel: () -> Unit,
    onSwitchRecipient: () -> Unit = {},
) {
    val infinite = rememberInfiniteTransition(label = "cieloAssistantWave")
    val wavePhase by infinite.animateFloat(
        initialValue = 0f,
        targetValue = 6.2831855f,
        animationSpec = infiniteRepeatable(
            animation = tween(1200, easing = LinearEasing),
            repeatMode = RepeatMode.Restart,
        ),
        label = "assistantWavePhase",
    )

    val accessibleGreen = if (tokens.isDark) Color(0xFF22C55E) else Color(0xFF047857)
    val accentColor = when (phase) {
        is AssistantPhase.ConfirmMessage -> if (phase.isWhatsApp) accessibleGreen else tokens.primary
        is AssistantPhase.ConfirmCall -> accessibleGreen
        is AssistantPhase.Completed -> when (phase.category) {
            ResultCategory.NAVIGATION -> tokens.primary
            ResultCategory.MUSIC -> if (tokens.isDark) tokens.playingGreen else Color(0xFF047857)
            ResultCategory.MESSAGING -> accessibleGreen
            ResultCategory.CALL -> accessibleGreen
        }
        is AssistantPhase.Error -> if (tokens.isDark) Color(0xFFF59E0B) else Color(0xFFB45309)
        else -> Color(0xFF9B72CB)
    }

    val glowBrush = Brush.horizontalGradient(
        colors = listOf(
            Color(0xFF4285F4),
            accentColor,
            Color(0xFF9B72CB),
            tokens.primary,
        ),
    )
    val shape = RoundedCornerShape(28.dp)
    var dragY by remember(phase) { mutableFloatStateOf(0f) }
    val animatedDragY by animateFloatAsState(
        targetValue = dragY,
        animationSpec = CieloMotion.snappySpring(),
        label = "cieloAssistantDragY",
    )

    Row(
        modifier = Modifier
            .widthIn(max = 640.dp)
            .graphicsLayer {
                translationY = animatedDragY.coerceAtLeast(0f)
                alpha = (1f - (animatedDragY / 140f).coerceIn(0f, 0.70f))
            }
            .cieloStainedGlass(
                shape = shape,
                baseColor = tokens.bannerSurface,
                accentColor = accentColor,
                tokens = tokens,
                glassId = "voice",
                cornerRadiusDp = 28,
                borderWidth = 0.dp,
                elevation = 22.dp,
            )
            .border(1.75.dp, glowBrush, shape)
            .cieloSwipeInterceptor(
                key1 = phase,
                allowHorizontal = false,
                allowVertical = true,
                verticalDirection = +1,
                onDragStart = { dragY = 0f },
                onVerticalDrag = { _, totalY ->
                    dragY = totalY.coerceIn(0f, 140f)
                },
                onVerticalDragEnd = { totalY ->
                    if (totalY > 44f) onCancel()
                    dragY = 0f
                },
                onDragCancel = { dragY = 0f },
            )
            .padding(horizontal = if (compact) 14.dp else 18.dp, vertical = if (compact) 8.dp else 10.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        when (phase) {
            is AssistantPhase.Listening, is AssistantPhase.Thinking -> {
                Row(
                    horizontalArrangement = Arrangement.spacedBy(3.5.dp),
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    val baseLevel = if (phase is AssistantPhase.Listening) micLevel.coerceIn(0.2f, 1f) else 0.6f
                    repeat(4) { i ->
                        val wave = ((sin(wavePhase + i * 1.1f) + 1f) * 0.5f)
                        val barHeight = (10f + (24f * baseLevel * (0.45f + 0.55f * wave))).dp
                        Box(
                            modifier = Modifier
                                .width(4.5.dp)
                                .height(barHeight)
                                .clip(CircleShape)
                                .background(if (i % 2 == 0) tokens.primary else Color(0xFF9B72CB)),
                        )
                    }
                }
            }

            is AssistantPhase.ConfirmMessage -> {
                Box(
                    modifier = Modifier
                        .size(40.dp)
                        .clip(CircleShape)
                        .background(accentColor.copy(alpha = 0.18f)),
                    contentAlignment = Alignment.Center,
                ) {
                    Icon(
                        imageVector = CarIcons.Chat,
                        contentDescription = null,
                        tint = accentColor,
                        modifier = Modifier.size(22.dp),
                    )
                }
            }

            is AssistantPhase.ConfirmCall -> {
                Box(
                    modifier = Modifier
                        .size(40.dp)
                        .clip(CircleShape)
                        .background(accentColor.copy(alpha = 0.18f)),
                    contentAlignment = Alignment.Center,
                ) {
                    Icon(
                        imageVector = CarIcons.Phone,
                        contentDescription = null,
                        tint = accentColor,
                        modifier = Modifier.size(22.dp),
                    )
                }
            }

            is AssistantPhase.Completed -> {
                val icon = when (phase.category) {
                    ResultCategory.NAVIGATION -> CarIcons.Navigation
                    ResultCategory.MUSIC -> CarIcons.MusicNote
                    ResultCategory.MESSAGING -> CarIcons.Check
                    ResultCategory.CALL -> CarIcons.Phone
                }
                Box(
                    modifier = Modifier
                        .size(40.dp)
                        .clip(CircleShape)
                        .background(accentColor.copy(alpha = 0.18f)),
                    contentAlignment = Alignment.Center,
                ) {
                    Icon(
                        imageVector = icon,
                        contentDescription = null,
                        tint = accentColor,
                        modifier = Modifier.size(22.dp),
                    )
                }
            }

            is AssistantPhase.Error -> {
                Box(
                    modifier = Modifier
                        .size(40.dp)
                        .clip(CircleShape)
                        .background(accentColor.copy(alpha = 0.18f)),
                    contentAlignment = Alignment.Center,
                ) {
                    Icon(
                        imageVector = CarIcons.Mic,
                        contentDescription = null,
                        tint = accentColor,
                        modifier = Modifier.size(22.dp),
                    )
                }
            }

            AssistantPhase.Idle -> Unit
        }

        Column(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(2.dp)) {
            val primaryText = when (phase) {
                is AssistantPhase.Listening -> if (phase.liveText.isNotBlank()) "“${phase.liveText}”" else "Navigate, call, message, or play music…"
                is AssistantPhase.Thinking -> "Understanding “${phase.transcript}”…"
                is AssistantPhase.ConfirmMessage -> "“${phase.messageBody}”"
                is AssistantPhase.ConfirmCall -> "Call ${phase.recipientName}?"
                is AssistantPhase.Completed -> phase.title
                is AssistantPhase.Error -> phase.message
                AssistantPhase.Idle -> ""
            }
            val secondaryText = when (phase) {
                is AssistantPhase.Listening -> "Voice Assistant • ${phase.sourceLabel} • ${phase.modeLabel}"
                is AssistantPhase.Thinking -> phase.backendLabel
                is AssistantPhase.ConfirmMessage -> {
                    if (phase.recipientDetail.isNotBlank() &&
                        !phase.recipientDetail.equals(phase.channelLabel, ignoreCase = true)
                    ) {
                        "Send ${phase.channelLabel} to ${phase.recipientName} • ${phase.recipientDetail}"
                    } else {
                        "Send ${phase.channelLabel} to ${phase.recipientName}"
                    }
                }
                is AssistantPhase.ConfirmCall -> {
                    phase.recipientDetail.ifBlank { phase.phoneNumber }
                }
                is AssistantPhase.Completed -> phase.subtitle
                is AssistantPhase.Error -> phase.detail
                AssistantPhase.Idle -> ""
            }
            Text(
                text = primaryText,
                color = tokens.textPrimary,
                fontSize = if (compact) CieloType.BodyCompact else CieloType.Body,
                fontWeight = FontWeight.Bold,
                maxLines = if (phase is AssistantPhase.ConfirmMessage) 2 else 1,
                overflow = TextOverflow.Ellipsis,
            )
            if (secondaryText.isNotEmpty()) {
                Text(
                    text = secondaryText,
                    color = tokens.textSecondary,
                    fontSize = CieloType.Meta,
                    fontWeight = FontWeight.Medium,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis,
                )
            }
        }

        if (phase is AssistantPhase.Listening) {
            Box(
                modifier = Modifier
                    .defaultMinSize(minWidth = 72.dp, minHeight = CieloTouch.CompactTarget)
                    .clip(CircleShape)
                    .background(tokens.primary)
                    .cieloTactileClickable(onClick = onFinishEarly)
                    .padding(horizontal = 20.dp, vertical = 10.dp),
                contentAlignment = Alignment.Center,
            ) {
                Text(
                    text = "Go",
                    color = tokens.onPrimary,
                    fontSize = CieloType.Action,
                    fontWeight = FontWeight.Bold,
                )
            }
        }

        val hasAlternates = when (phase) {
            is AssistantPhase.ConfirmMessage -> phase.alternates.isNotEmpty()
            is AssistantPhase.ConfirmCall -> phase.alternates.isNotEmpty()
            else -> false
        }
        if (hasAlternates) {
            Box(
                modifier = Modifier
                    .defaultMinSize(
                        minWidth = if (compact) CieloTouch.CompactTarget else 78.dp,
                        minHeight = CieloTouch.CompactTarget,
                    )
                    .clip(CircleShape)
                    .background(tokens.tonalContainer)
                    .cieloTactileClickable(onClick = onSwitchRecipient)
                    .padding(horizontal = if (compact) 10.dp else 14.dp, vertical = 10.dp),
                contentAlignment = Alignment.Center,
            ) {
                Text(
                    text = "Switch",
                    color = tokens.textPrimary,
                    fontSize = CieloType.Action,
                    fontWeight = FontWeight.SemiBold,
                    maxLines = 1,
                    softWrap = false,
                )
            }
        }

        if (phase is AssistantPhase.ConfirmMessage) {
            val sendBg = if (phase.isWhatsApp) Color(0xFF15803D) else tokens.primary
            val sendFg = if (phase.isWhatsApp) Color.White else tokens.onPrimary
            Row(
                modifier = Modifier
                    .defaultMinSize(
                        minWidth = if (compact) CieloTouch.CompactTarget else 96.dp,
                        minHeight = CieloTouch.CompactTarget,
                    )
                    .clip(CircleShape)
                    .background(sendBg)
                    .cieloTactileClickable(onClick = onConfirmSend)
                    .padding(horizontal = if (compact) 0.dp else 18.dp, vertical = 10.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(6.dp, Alignment.CenterHorizontally),
            ) {
                Icon(
                    imageVector = CarIcons.Send,
                    contentDescription = "Send message",
                    tint = sendFg,
                    modifier = Modifier.size(if (compact) 23.dp else 18.dp),
                )
                if (!compact) {
                    Text(
                        text = "Send",
                        color = sendFg,
                        fontSize = CieloType.Action,
                        fontWeight = FontWeight.Bold,
                        maxLines = 1,
                        softWrap = false,
                    )
                }
            }
        }

        if (phase is AssistantPhase.ConfirmCall) {
            val callBg = Color(0xFF15803D)
            val callFg = Color.White
            Row(
                modifier = Modifier
                    .defaultMinSize(
                        minWidth = if (compact) CieloTouch.CompactTarget else 96.dp,
                        minHeight = CieloTouch.CompactTarget,
                    )
                    .clip(CircleShape)
                    .background(callBg)
                    .cieloTactileClickable(onClick = onConfirmSend)
                    .padding(horizontal = if (compact) 0.dp else 18.dp, vertical = 10.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(6.dp, Alignment.CenterHorizontally),
            ) {
                Icon(
                    imageVector = CarIcons.Phone,
                    contentDescription = "Place phone call",
                    tint = callFg,
                    modifier = Modifier.size(if (compact) 23.dp else 18.dp),
                )
                if (!compact) {
                    Text(
                        text = "Call",
                        color = callFg,
                        fontSize = CieloType.Action,
                        fontWeight = FontWeight.Bold,
                        maxLines = 1,
                        softWrap = false,
                    )
                }
            }
        }

        if (phase is AssistantPhase.Listening ||
            phase is AssistantPhase.Thinking ||
            phase is AssistantPhase.ConfirmMessage ||
            phase is AssistantPhase.ConfirmCall ||
            phase is AssistantPhase.Error
        ) {
            Box(
                modifier = Modifier
                    .size(CieloTouch.CompactTarget)
                    .clip(CircleShape)
                    .background(tokens.tonalContainer)
                    .cieloTactileClickable(onClick = onCancel),
                contentAlignment = Alignment.Center,
            ) {
                Icon(
                    imageVector = CarIcons.Close,
                    contentDescription = "Cancel voice assistant",
                    tint = tokens.textPrimary,
                    modifier = Modifier.size(26.dp),
                )
            }
        }
    }
}

