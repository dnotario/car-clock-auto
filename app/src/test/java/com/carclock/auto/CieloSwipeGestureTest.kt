package com.carclock.auto

import androidx.activity.ComponentActivity
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.width
import androidx.compose.material3.MaterialTheme
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.remember
import androidx.compose.ui.Modifier
import androidx.compose.ui.test.junit4.createAndroidComposeRule
import androidx.compose.ui.test.onAllNodesWithContentDescription
import androidx.compose.ui.test.onNodeWithContentDescription
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performTouchInput
import androidx.compose.ui.test.swipeRight
import androidx.compose.ui.test.swipeUp
import androidx.compose.ui.unit.dp
import com.carclock.auto.media.CarMediaHub
import com.carclock.auto.messaging.CarMessageStore.ChannelType
import com.carclock.auto.messaging.CarMessageStore.ConversationThread
import com.carclock.auto.messaging.CarMessageStore.MessageLine
import com.carclock.auto.speech.GeminiNanoSpeechEngine
import com.carclock.auto.ui.CieloMessageHeadsUpBanner
import com.carclock.auto.ui.CieloSwipeExclusionRegistry
import com.carclock.auto.ui.CieloWideDashboardColumn
import com.carclock.auto.ui.LocalCieloSwipeExclusion
import com.carclock.auto.ui.cieloTokens
import androidx.compose.foundation.layout.height
import androidx.compose.runtime.mutableStateOf
import androidx.compose.ui.test.getUnclippedBoundsInRoot
import androidx.compose.ui.test.onAllNodesWithText
import androidx.compose.ui.test.swipeDown
import com.carclock.auto.speech.CarVoiceAssistant
import com.carclock.auto.ui.CieloAssistantVoiceBar
import com.carclock.auto.ui.CieloMediaCard
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode

/**
 * Verifies that full-surface directional swiping works starting from ANYWHERE on Cielo cards and
 * banners — including directly on top of clickable buttons, track info, and quick-reply chips —
 * without firing accidental clicks, while normal taps and horizontal playback scrubbing remain
 * 100% responsive without collapsing the enclosing dashboard column.
 */
@RunWith(RobolectricTestRunner::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = [35], qualifiers = "w1280dp-h720dp-mdpi")
class CieloSwipeGestureTest {

    @get:Rule
    val composeRule = createAndroidComposeRule<ComponentActivity>()

    private fun sampleSnapshot() = CarMediaHub.PlaybackSnapshot(
        packageName = "com.spotify.music",
        appLabel = "Spotify",
        title = "Midnight City",
        subtitle = "M83 • Spotify",
        artist = "M83",
        album = "Hurry Up, We're Dreaming",
        isPlaying = true,
        canSkipPrevious = true,
        canSkipNext = true,
        canSeek = true,
        canSave = true,
        canToggleShuffle = true,
        canToggleRepeat = true,
        artwork = null,
        durationMs = 244_000L,
        positionMs = 112_000L,
    )

    private fun sampleThread() = ConversationThread(
        key = "wa-maya",
        packageName = "com.whatsapp",
        appLabel = "WhatsApp",
        channel = ChannelType.WHATSAPP,
        title = "Maya Lin",
        isGroup = false,
        messages = listOf(
            MessageLine("Maya Lin", "Parking is open right now!", System.currentTimeMillis(), fromUser = false),
        ),
        lastTimeMs = System.currentTimeMillis(),
        canReply = true,
        canMarkRead = true,
    )

    @Test
    fun swipingRightOnClickableButtonsInsideMediaAndMessagesCardsCollapsesWithoutClicking() {
        var hideCount = 0
        var openMediaCount = 0
        var listenCount = 0
        var quickReplyCount = 0

        val tokens = cieloTokens(nightMode = true)
        val snap = sampleSnapshot()
        val thread = sampleThread()
        val speech = GeminiNanoSpeechEngine.EngineStatus(
            phase = GeminiNanoSpeechEngine.EnginePhase.READY,
            speechMode = GeminiNanoSpeechEngine.SpeechMode.ADVANCED,
            detail = "Ready",
        )

        composeRule.setContent {
            val exclusion = remember { CieloSwipeExclusionRegistry() }
            CompositionLocalProvider(LocalCieloSwipeExclusion provides exclusion) {
                MaterialTheme {
                    Box(modifier = Modifier.fillMaxSize()) {
                        CieloWideDashboardColumn(
                            nowPlaying = snap,
                            activeSessions = listOf(snap),
                            mediaActionStatus = null,
                            threads = listOf(thread),
                            speakingThreadKey = null,
                            listenerEnabled = true,
                            speechStatus = speech,
                            tokens = tokens,
                            compact = false,
                            onHideColumn = { hideCount++ },
                            onOpenMediaWindow = { openMediaCount++ },
                            onOpenMessagingWindow = {},
                            onToggleReadThread = { listenCount++ },
                            onVoiceReplyThread = {},
                            onQuickReply = { _, _ -> quickReplyCount++ },
                            onMarkRead = {},
                            modifier = Modifier
                                .width(436.dp)
                                .fillMaxHeight(),
                        )
                    }
                }
            }
        }

        // 1. Swipe right starting directly on the clickable Track Hero ("Midnight City")
        composeRule.onNodeWithText("Midnight City").performTouchInput {
            swipeRight(startX = centerLeft.x, endX = centerLeft.x + 260f, durationMillis = 180L)
        }
        composeRule.waitForIdle()
        assertEquals("Swiping right on Media track title must collapse column", 1, hideCount)
        assertEquals("Swiping right must NOT trigger accidental Media click", 0, openMediaCount)

        // 2. Swipe right starting directly on the clickable "Listen" button inside Messages card
        composeRule.onNodeWithText("Listen").performTouchInput {
            swipeRight(startX = centerLeft.x, endX = centerLeft.x + 260f, durationMillis = 180L)
        }
        composeRule.waitForIdle()
        assertEquals("Swiping right on Messages Listen button must collapse column", 2, hideCount)
        assertEquals("Swiping right must NOT trigger accidental Listen click", 0, listenCount)

        // 3. Swipe right starting directly on the clickable "On my way" quick-reply chip
        composeRule.onNodeWithText("On my way").performTouchInput {
            swipeRight(startX = centerLeft.x, endX = centerLeft.x + 260f, durationMillis = 180L)
        }
        composeRule.waitForIdle()
        assertEquals("Swiping right on Quick Reply chip must collapse column", 3, hideCount)
        assertEquals("Swiping right must NOT trigger accidental Quick Reply", 0, quickReplyCount)

        // 4. Normal taps on buttons still fire immediately without triggering collapse
        composeRule.onNodeWithText("Listen").performClick()
        composeRule.onNodeWithText("On my way").performClick()
        composeRule.waitForIdle()
        assertEquals(1, listenCount)
        assertEquals(1, quickReplyCount)
        assertEquals(3, hideCount)
    }

    @Test
    fun draggingRightOnPlaybackScrubberSeeksWithoutCollapsingDashboardColumn() {
        var hideCount = 0
        var lastSeekMs: Long? = null
        val tokens = cieloTokens(nightMode = true)
        val snap = sampleSnapshot()
        val thread = sampleThread()
        val speech = GeminiNanoSpeechEngine.EngineStatus(
            phase = GeminiNanoSpeechEngine.EnginePhase.READY,
            speechMode = GeminiNanoSpeechEngine.SpeechMode.ADVANCED,
            detail = "Ready",
        )

        composeRule.setContent {
            val exclusion = remember { CieloSwipeExclusionRegistry() }
            CompositionLocalProvider(LocalCieloSwipeExclusion provides exclusion) {
                MaterialTheme {
                    Box(modifier = Modifier.fillMaxSize()) {
                        CieloWideDashboardColumn(
                            nowPlaying = snap,
                            activeSessions = listOf(snap),
                            mediaActionStatus = null,
                            threads = listOf(thread),
                            speakingThreadKey = null,
                            listenerEnabled = true,
                            speechStatus = speech,
                            tokens = tokens,
                            compact = false,
                            onHideColumn = { hideCount++ },
                            onOpenMediaWindow = {},
                            onOpenMessagingWindow = {},
                            onToggleReadThread = {},
                            onVoiceReplyThread = {},
                            onMarkRead = {},
                            onSeekTo = { lastSeekMs = it },
                            modifier = Modifier
                                .width(436.dp)
                                .fillMaxHeight(),
                        )
                    }
                }
            }
        }
        composeRule.waitForIdle()

        // Drag right across the interactive scrubber bar: must seek, must NOT collapse column
        composeRule.onNodeWithContentDescription("Playback progress").performTouchInput {
            swipeRight(startX = width * 0.20f, endX = width * 0.80f, durationMillis = 180L)
        }
        composeRule.waitForIdle()
        assertEquals("Dragging right on playback scrubber must NOT collapse column", 0, hideCount)
        val seekVal = lastSeekMs
        assertTrue(
            "Dragging right on playback scrubber must invoke onSeekTo toward ~80%, got $seekVal",
            seekVal != null && seekVal > 150_000L,
        )

        // Dragging right on the track title above the scrubber must still collapse column
        composeRule.onNodeWithText("Midnight City").performTouchInput {
            swipeRight(startX = centerLeft.x, endX = centerLeft.x + 260f, durationMillis = 180L)
        }
        composeRule.waitForIdle()
        assertEquals("Swiping right on track title must still collapse column", 1, hideCount)
    }

    @Test
    fun swipingUpOnReplyButtonInsideHeadsUpBannerDismissesWithoutClicking() {
        var dismissed = false
        var voiceReplied = false
        val tokens = cieloTokens(nightMode = false)
        val thread = sampleThread()

        composeRule.setContent {
            MaterialTheme {
                Box(modifier = Modifier.fillMaxSize()) {
                    CieloMessageHeadsUpBanner(
                        thread = thread,
                        isSpeakingThisThread = false,
                        autoDismissDurationMs = 9_000L,
                        tokens = tokens,
                        compact = false,
                        onToggleListen = {},
                        onVoiceReply = { voiceReplied = true },
                        onOpenThread = {},
                        onDismiss = { dismissed = true },
                    )
                }
            }
        }

        composeRule.onNodeWithText("Reply").performTouchInput {
            swipeUp(startY = bottomCenter.y, endY = bottomCenter.y - 160f, durationMillis = 160L)
        }
        composeRule.waitForIdle()
        assertTrue("Swiping up starting on Reply button must dismiss heads-up banner", dismissed)
        assertFalse("Swiping up must NOT trigger accidental Reply click", voiceReplied)
    }

    @Test
    fun changingSongTitleLengthAndMetadataCausesZeroVerticalShiftOnMediaControls() {
        val tokens = cieloTokens(nightMode = true)
        val shortSnap = sampleSnapshot().copy(
            title = "One",
            album = "",
            contextTitle = "",
            durationMs = 200_000L,
        )
        val longSnap = sampleSnapshot().copy(
            title = "A Very Long Track Title That Would Normally Wrap Onto Multiple Lines On Car Displays (2026 Remaster)",
            album = "Deluxe Edition",
            contextTitle = "Late Night Highway Synthwave Mix",
            durationMs = 0L, // Transient 0 duration between tracks
        )
        val currentSnap = mutableStateOf(shortSnap)
        val currentStatus = mutableStateOf<String?>(null)

        composeRule.setContent {
            MaterialTheme {
                Box(modifier = Modifier.fillMaxSize()) {
                    CieloMediaCard(
                        nowPlaying = currentSnap.value,
                        activeSessions = listOf(currentSnap.value),
                        actionStatus = currentStatus.value,
                        tokens = tokens,
                        compact = false,
                        fillHeight = false,
                        onTogglePlayPause = {},
                        onSkipPrevious = {},
                        onSkipNext = {},
                        onCycleSession = {},
                        onOpenMediaWindow = {},
                        onOpenJumpTarget = {},
                        onOpenQueue = {},
                        modifier = Modifier.width(420.dp),
                    )
                }
            }
        }
        composeRule.waitForIdle()
        val initialPauseTop = composeRule.onNodeWithContentDescription("Pause").getUnclippedBoundsInRoot().top
        val initialScrubberTop = composeRule.onNodeWithContentDescription("Playback progress").getUnclippedBoundsInRoot().top

        // Switch to long title + context + action status + transient 0 duration
        currentSnap.value = longSnap
        currentStatus.value = "Saved to Liked Songs"
        composeRule.waitForIdle()

        val updatedPauseTop = composeRule.onNodeWithContentDescription("Pause").getUnclippedBoundsInRoot().top
        val updatedScrubberTop = composeRule.onNodeWithContentDescription("Playback progress").getUnclippedBoundsInRoot().top
        assertEquals("Play/Pause button must NOT shift vertically on title/metadata change", initialPauseTop.value, updatedPauseTop.value, 0.5f)
        assertEquals("Scrubber must NOT shift vertically on title/metadata change", initialScrubberTop.value, updatedScrubberTop.value, 0.5f)
    }

    @Test
    fun narrowCardSwitchesDockButtonsToAdaptiveIconOnlyWithoutCropping() {
        val tokens = cieloTokens(nightMode = true)
        val snap = sampleSnapshot()
        val cardWidth = mutableStateOf(320.dp)
        var albumClicks = 0
        var queueClicks = 0

        composeRule.setContent {
            MaterialTheme {
                Box(modifier = Modifier.fillMaxSize()) {
                    CieloMediaCard(
                        nowPlaying = snap,
                        activeSessions = listOf(snap),
                        actionStatus = null,
                        tokens = tokens,
                        compact = true,
                        onTogglePlayPause = {},
                        onSkipPrevious = {},
                        onSkipNext = {},
                        onCycleSession = {},
                        onOpenMediaWindow = {},
                        onOpenJumpTarget = { albumClicks++ },
                        onOpenQueue = { queueClicks++ },
                        modifier = Modifier.width(cardWidth.value),
                    )
                }
            }
        }
        composeRule.waitForIdle()

        // At 320dp, Album & Queue labels would crop, so dock collapses cleanly to Icon-Only while staying clickable
        assertTrue(
            "At 320dp narrow width, Album button must collapse to Icon-Only instead of cropping text",
            composeRule.onAllNodesWithText("Album").fetchSemanticsNodes().isEmpty(),
        )
        assertTrue(
            "At 320dp narrow width, Queue button must collapse to Icon-Only instead of cropping text",
            composeRule.onAllNodesWithText("Queue").fetchSemanticsNodes().isEmpty(),
        )
        composeRule.onNodeWithContentDescription("Album").performClick()
        composeRule.onNodeWithContentDescription("Queue").performClick()
        assertEquals(1, albumClicks)
        assertEquals(1, queueClicks)

        // At 436dp wide car width, full uncropped labels appear cleanly
        cardWidth.value = 436.dp
        composeRule.waitForIdle()
        assertTrue(
            "At 436dp wide width, Album label fits cleanly and must be shown",
            composeRule.onAllNodesWithText("Album").fetchSemanticsNodes().isNotEmpty(),
        )
        assertTrue(
            "At 436dp wide width, Queue label fits cleanly and must be shown",
            composeRule.onAllNodesWithText("Queue").fetchSemanticsNodes().isNotEmpty(),
        )
    }

    @Test
    fun swipingDownOnAssistantBarDismissesWithoutTriggeringSend() {
        var cancelled = false
        var sent = false
        val tokens = cieloTokens(nightMode = false)

        composeRule.setContent {
            MaterialTheme {
                Box(modifier = Modifier.fillMaxSize()) {
                    CieloAssistantVoiceBar(
                        phase = CarVoiceAssistant.AssistantPhase.ConfirmMessage(
                            recipientName = "Maya Lin",
                            recipientDetail = "WhatsApp",
                            channelLabel = "WhatsApp",
                            isWhatsApp = true,
                            threadKey = "wa-maya",
                            phoneNumber = null,
                            messageBody = "Be right there in 4 minutes!",
                            backendLabel = "Gemini Nano",
                        ),
                        micLevel = 0f,
                        tokens = tokens,
                        compact = false,
                        onFinishEarly = {},
                        onConfirmSend = { sent = true },
                        onCancel = { cancelled = true },
                    )
                }
            }
        }

        composeRule.onNodeWithText("Send").performTouchInput {
            swipeDown(startY = topCenter.y, endY = topCenter.y + 160f, durationMillis = 160L)
        }
        composeRule.waitForIdle()
        assertTrue("Swiping down on Assistant bar must cancel/dismiss", cancelled)
        assertFalse("Swiping down must NOT accidentally send the message", sent)
    }

    @Test
    fun confirmCallBarRendersSwitchAndCallActionsAndDismissesOnSwipeDown() {
        var switched = false
        var called = false
        var cancelled = false
        val tokens = cieloTokens(nightMode = true)

        composeRule.setContent {
            MaterialTheme {
                Box(modifier = Modifier.fillMaxSize()) {
                    CieloAssistantVoiceBar(
                        phase = CarVoiceAssistant.AssistantPhase.ConfirmCall(
                            recipientName = "Alex Rivera",
                            recipientDetail = "Mobile • +1 206-555-0199",
                            phoneNumber = "+1 206-555-0199",
                            backendLabel = "Gemini Cloud",
                            alternates = listOf(
                                CarVoiceAssistant.ContactChoice(
                                    displayName = "Alex Chen",
                                    phoneNumber = "+1 206-555-0188",
                                    label = "Mobile",
                                    contactId = "c9",
                                ),
                            ),
                        ),
                        micLevel = 0f,
                        tokens = tokens,
                        compact = false,
                        onFinishEarly = {},
                        onConfirmSend = { called = true },
                        onCancel = { cancelled = true },
                        onSwitchRecipient = { switched = true },
                    )
                }
            }
        }

        composeRule.onNodeWithText("Call Alex Rivera?").assertExists()
        composeRule.onNodeWithText("Switch").performClick()
        composeRule.waitForIdle()
        assertTrue("Tapping Switch must cycle alternate contact", switched)
        assertFalse("Tapping Switch must NOT place the call", called)

        composeRule.onNodeWithText("Call").performTouchInput {
            swipeDown(startY = topCenter.y, endY = topCenter.y + 160f, durationMillis = 160L)
        }
        composeRule.waitForIdle()
        assertTrue("Swiping down on ConfirmCall must dismiss", cancelled)
        assertFalse("Swiping down must NOT accidentally dial", called)
    }

    @Test
    fun largeFontScaleAdaptsButtonsAndPreservesZeroVerticalJank() {
        val tokens = cieloTokens(nightMode = true)
        val shortSnap = sampleSnapshot().copy(
            title = "One",
            album = "",
            contextTitle = "",
            durationMs = 200_000L,
        )
        val longSnap = sampleSnapshot().copy(
            title = "A Very Long Track Title That Must Never Wrap Or Push Buttons Around At 1.3x Font Scale",
            album = "Deluxe Remastered Edition",
            contextTitle = "Night Drive Synthwave Highway Classics",
            durationMs = 0L,
        )
        val currentSnap = mutableStateOf(shortSnap)
        var albumClicked = false
        var queueClicked = false

        composeRule.setContent {
            val baseDensity = androidx.compose.ui.platform.LocalDensity.current
            CompositionLocalProvider(
                androidx.compose.ui.platform.LocalDensity provides androidx.compose.ui.unit.Density(
                    density = baseDensity.density,
                    fontScale = 1.3f,
                ),
            ) {
                MaterialTheme {
                    Box(modifier = Modifier.fillMaxSize()) {
                        CieloMediaCard(
                            nowPlaying = currentSnap.value,
                            activeSessions = listOf(currentSnap.value),
                            actionStatus = null,
                            tokens = tokens,
                            compact = false,
                            fillHeight = false,
                            onTogglePlayPause = {},
                            onSkipPrevious = {},
                            onSkipNext = {},
                            onCycleSession = {},
                            onOpenMediaWindow = {},
                            onOpenJumpTarget = { albumClicked = true },
                            onOpenQueue = { queueClicked = true },
                            modifier = Modifier.width(420.dp),
                        )
                    }
                }
            }
        }
        composeRule.waitForIdle()

        val initialPauseTop = composeRule.onNodeWithContentDescription("Pause").getUnclippedBoundsInRoot().top
        val initialScrubberTop = composeRule.onNodeWithContentDescription("Playback progress").getUnclippedBoundsInRoot().top

        // Both Album & Queue must remain accessible & clickable via contentDescription even when adapted at 1.3x
        composeRule.onNodeWithContentDescription("Album").performClick()
        composeRule.onNodeWithContentDescription("Queue").performClick()
        assertTrue("Album dock button must stay clickable at 1.3x font scale", albumClicked)
        assertTrue("Queue dock button must stay clickable at 1.3x font scale", queueClicked)

        // Switching to a very long title + context + transient 0 duration at 1.3x must keep 0.0px vertical shift
        currentSnap.value = longSnap
        composeRule.waitForIdle()
        val updatedPauseTop = composeRule.onNodeWithContentDescription("Pause").getUnclippedBoundsInRoot().top
        val updatedScrubberTop = composeRule.onNodeWithContentDescription("Playback progress").getUnclippedBoundsInRoot().top
        assertEquals("Play/Pause must NOT shift vertically at 1.3x font scale", initialPauseTop.value, updatedPauseTop.value, 0.5f)
        assertEquals("Scrubber must NOT shift vertically at 1.3x font scale", initialScrubberTop.value, updatedScrubberTop.value, 0.5f)
    }

    @Test
    fun changingMessagePreviewLengthCausesZeroVerticalShiftOnMessagesCard() {
        val tokens = cieloTokens(nightMode = true)
        val shortThread = sampleThread().copy(
            messages = listOf(MessageLine("Maya Lin", "Ok", System.currentTimeMillis(), false)),
        )
        val longThread = sampleThread().copy(
            messages = listOf(
                MessageLine(
                    "Maya Lin",
                    "Hey! Just pulled into the parking structure on Kearny St — level 2 near the elevator is wide open, take your time!",
                    System.currentTimeMillis(),
                    false,
                ),
            ),
        )
        val activeThread = mutableStateOf(shortThread)

        composeRule.setContent {
            MaterialTheme {
                Box(modifier = Modifier.fillMaxSize()) {
                    com.carclock.auto.ui.CieloMessagesCard(
                        threads = listOf(activeThread.value),
                        speakingThreadKey = null,
                        listenerEnabled = true,
                        speechStatus = GeminiNanoSpeechEngine.EngineStatus(),
                        tokens = tokens,
                        compact = false,
                        fillHeight = false,
                        onToggleReadThread = {},
                        onVoiceReplyThread = {},
                        onQuickReply = { _, _ -> },
                        onMarkRead = {},
                        onOpenMessagingWindow = {},
                        modifier = Modifier.width(420.dp),
                    )
                }
            }
        }
        composeRule.waitForIdle()
        val initialListenTop = composeRule.onNodeWithContentDescription("Listen").getUnclippedBoundsInRoot().top
        val initialReplyTop = composeRule.onNodeWithContentDescription("Reply").getUnclippedBoundsInRoot().top

        activeThread.value = longThread
        composeRule.waitForIdle()
        val updatedListenTop = composeRule.onNodeWithContentDescription("Listen").getUnclippedBoundsInRoot().top
        val updatedReplyTop = composeRule.onNodeWithContentDescription("Reply").getUnclippedBoundsInRoot().top

        assertEquals("Listen button must NOT shift vertically on message preview change", initialListenTop.value, updatedListenTop.value, 0.5f)
        assertEquals("Reply button must NOT shift vertically on message preview change", initialReplyTop.value, updatedReplyTop.value, 0.5f)
    }

    @Test
    fun launcherBarExposesYouTubeEntryWithParkOnlyLockAndFitsNarrowDock() {
        var youtubeClicks = 0
        val drivingState = mutableStateOf(false)
        val verticalState = mutableStateOf(true)
        val tokens = cieloTokens(nightMode = true)

        composeRule.setContent {
            MaterialTheme {
                Box(modifier = Modifier.fillMaxSize()) {
                    if (verticalState.value) {
                        com.carclock.auto.ui.CieloFloatingRail(
                            vertical = true,
                            openWindow = com.carclock.auto.ui.CieloOverlayWindow.NONE,
                            deckVisible = true,
                            isPlaying = true,
                            unreadCount = 2,
                            voiceListening = false,
                            voiceModeIsReply = false,
                            tokens = tokens,
                            compact = false,
                            drivingRestricted = drivingState.value,
                            onMapsClick = {},
                            onMediaClick = {},
                            onMessagesClick = {},
                            onYouTubeClick = { youtubeClicks++ },
                            onVoiceClick = {},
                            onSettingsClick = {},
                            modifier = Modifier.width(88.dp),
                        )
                    } else {
                        Box(modifier = Modifier.width(336.dp).height(72.dp)) {
                            com.carclock.auto.ui.CieloFloatingRail(
                                vertical = false,
                                openWindow = com.carclock.auto.ui.CieloOverlayWindow.NONE,
                                deckVisible = true,
                                isPlaying = true,
                                unreadCount = 2,
                                voiceListening = false,
                                voiceModeIsReply = false,
                                tokens = tokens,
                                compact = true,
                                drivingRestricted = drivingState.value,
                                onMapsClick = {},
                                onMediaClick = {},
                                onMessagesClick = {},
                                onYouTubeClick = { youtubeClicks++ },
                                onVoiceClick = {},
                                onSettingsClick = {},
                                modifier = Modifier.height(72.dp),
                            )
                        }
                    }
                }
            }
        }
        composeRule.waitForIdle()

        // 1. Parked vertical rail: YouTube entry is clickable and fires onYouTubeClick
        composeRule.onNodeWithContentDescription("YouTube").performClick()
        composeRule.waitForIdle()
        assertEquals("Tapping YouTube in parked launcher bar must launch YouTube", 1, youtubeClicks)

        // 2. Driving vertical rail: YouTube entry switches to Park-only state and ignores taps
        drivingState.value = true
        composeRule.waitForIdle()
        composeRule.onNodeWithContentDescription("YouTube (Park to watch)").performClick()
        composeRule.waitForIdle()
        assertEquals("Tapping YouTube while driving must NOT launch YouTube", 1, youtubeClicks)

        // 3. Narrow 336dp horizontal dock (360dp phone with 12dp margins): all 6 buttons fit cleanly inside 336dp
        drivingState.value = false
        verticalState.value = false
        composeRule.waitForIdle()
        val ytBounds = composeRule.onNodeWithContentDescription("YouTube").getUnclippedBoundsInRoot()
        val voiceBounds = composeRule.onNodeWithContentDescription("Voice assistant").getUnclippedBoundsInRoot()
        assertTrue("YouTube button must be visible inside 336dp dock, got $ytBounds", ytBounds.right <= 336.dp)
        assertTrue("Rightmost Voice button must not clip past 336dp dock, got $voiceBounds", voiceBounds.right <= 336.dp)
        composeRule.onNodeWithContentDescription("YouTube").performClick()
        composeRule.waitForIdle()
        assertEquals("Tapping YouTube in parked horizontal dock must launch YouTube", 2, youtubeClicks)
    }

    @Test
    fun ultrawideDashboardCardsHaveNoRightArrowsAndNeverClip() {
        var hideCount = 0
        var listenCount = 0
        var replyCount = 0
        val tokens = cieloTokens(nightMode = true)
        val podcastSnap = sampleSnapshot().copy(
            title = "Ian Bremmer: The Biggest Geopolitical Risks",
            artist = "Spotify",
            album = "Prof G Markets",
            isPodcast = true,
            durationMs = 2_328_000L,
            positionMs = 186_000L,
        )
        val chatThread = sampleThread().copy(
            title = "SEVAL DRI",
            isGroup = true,
            messages = listOf(
                MessageLine(
                    "Vidya Daundkar",
                    "Narsi Villori is the owner of the Models API. Rahul can help review it tomorrow.",
                    System.currentTimeMillis() - 10_800_000L,
                    false,
                ),
            ),
        )
        val speech = GeminiNanoSpeechEngine.EngineStatus(
            phase = GeminiNanoSpeechEngine.EnginePhase.READY,
            speechMode = GeminiNanoSpeechEngine.SpeechMode.ADVANCED,
            detail = "Ready",
        )

        // Exact ultrawide car head-unit height (~540dp display -> 512dp column height after 14dp top/bottom padding)
        composeRule.setContent {
            val exclusion = remember { CieloSwipeExclusionRegistry() }
            CompositionLocalProvider(LocalCieloSwipeExclusion provides exclusion) {
                MaterialTheme {
                    Box(modifier = Modifier.fillMaxSize()) {
                        CieloWideDashboardColumn(
                            nowPlaying = podcastSnap,
                            activeSessions = listOf(podcastSnap),
                            mediaActionStatus = null,
                            threads = listOf(chatThread),
                            speakingThreadKey = null,
                            listenerEnabled = true,
                            speechStatus = speech,
                            tokens = tokens,
                            compact = false,
                            onHideColumn = { hideCount++ },
                            onOpenMediaWindow = {},
                            onOpenMessagingWindow = {},
                            onToggleReadThread = { listenCount++ },
                            onVoiceReplyThread = { replyCount++ },
                            onQuickReply = { _, _ -> },
                            onMarkRead = {},
                            modifier = Modifier
                                .width(420.dp)
                                .height(512.dp),
                        )
                    }
                }
            }
        }
        composeRule.waitForIdle()

        // 1. Neither Media nor Messaging card should expose a redundant right-arrow button
        assertEquals(
            "Media card must not show a right-arrow hide button",
            0,
            composeRule.onAllNodesWithContentDescription("Hide dashboard cards for full-screen map").fetchSemanticsNodes().size,
        )
        assertEquals(
            "Messaging card must not show a right-arrow open button",
            0,
            composeRule.onAllNodesWithContentDescription("Open Messages").fetchSemanticsNodes().size,
        )

        // 2. Both primary Messaging actions ("Listen" & "Reply") must sit completely inside the 512dp column (zero clipping!)
        val listenBounds = composeRule.onNodeWithContentDescription("Listen").getUnclippedBoundsInRoot()
        val replyBounds = composeRule.onNodeWithContentDescription("Reply").getUnclippedBoundsInRoot()
        val pauseBounds = composeRule.onNodeWithContentDescription("Pause").getUnclippedBoundsInRoot()
        assertTrue("Listen button bottom (${listenBounds.bottom}) must stay cleanly inside 512dp column", listenBounds.bottom <= 510.dp)
        assertTrue("Reply button bottom (${replyBounds.bottom}) must stay cleanly inside 512dp column", replyBounds.bottom <= 510.dp)
        assertTrue("Media Pause button must sit inside top half of ultrawide column, got $pauseBounds", pauseBounds.bottom <= 270.dp)

        // 3. Tapping Listen/Reply and swiping right on the column both work cleanly
        composeRule.onNodeWithContentDescription("Listen").performClick()
        composeRule.onNodeWithContentDescription("Reply").performClick()
        composeRule.waitForIdle()
        assertEquals(1, listenCount)
        assertEquals(1, replyCount)

        composeRule.onNodeWithText("SEVAL DRI").performTouchInput {
            swipeRight(startX = centerLeft.x, endX = centerLeft.x + 240f, durationMillis = 180L)
        }
        composeRule.waitForIdle()
        assertEquals("Swiping right on ultrawide Messaging card must collapse column", 1, hideCount)
    }

    @Test
    fun browseSpotifyHeaderButtonOpensMediaWindowDirectly() {
        var openMediaClicks = 0
        var cycleSessionCalls = 0
        val tokens = cieloTokens(nightMode = true)
        val spotifySnap = sampleSnapshot()
        val otherSnap = spotifySnap.copy(packageName = "com.google.android.apps.youtube.music", appLabel = "YT Music")

        composeRule.setContent {
            MaterialTheme {
                Box(modifier = Modifier.fillMaxSize()) {
                    CieloMediaCard(
                        nowPlaying = spotifySnap,
                        activeSessions = listOf(spotifySnap, otherSnap),
                        actionStatus = null,
                        tokens = tokens,
                        compact = false,
                        fillHeight = false,
                        onTogglePlayPause = {},
                        onSkipPrevious = {},
                        onSkipNext = {},
                        onCycleSession = { cycleSessionCalls++ },
                        onOpenMediaWindow = { openMediaClicks++ },
                        modifier = Modifier.width(420.dp),
                    )
                }
            }
        }
        composeRule.waitForIdle()

        // Tapping the clear "Browse Spotify" pill always opens the Media browser even with 2 sessions
        composeRule.onNodeWithText("Browse Spotify").performClick()
        composeRule.waitForIdle()
        assertEquals("Tapping Browse Spotify must open Media browser window", 1, openMediaClicks)
        assertEquals("Tapping Browse Spotify must not hijack tap to cycle sessions", 0, cycleSessionCalls)

        // Separate source-switcher button cycles sessions cleanly
        composeRule.onNodeWithContentDescription("Switch media source").performClick()
        composeRule.waitForIdle()
        assertEquals("Tapping source switcher must cycle sessions", 1, cycleSessionCalls)
    }
}
