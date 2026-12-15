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
}
