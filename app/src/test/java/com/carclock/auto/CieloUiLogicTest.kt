package com.carclock.auto

import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp
import com.carclock.auto.media.CarMediaHub
import com.carclock.auto.nav.CarNavHub
import com.carclock.auto.ui.CieloOverlayWindow
import com.carclock.auto.ui.CieloShape
import com.carclock.auto.ui.CieloTouch
import com.carclock.auto.ui.cieloTokens
import com.carclock.auto.ui.computeCieloMapInsets
import com.carclock.auto.ui.formatMediaDuration
import com.carclock.auto.ui.formatRelativeTime
import com.carclock.auto.ui.harmonizeSeedForMode
import com.carclock.auto.ui.wcagContrastRatio
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

/**
 * Unit tests verifying Cielo UX rubric invariants:
 * - Spatial safe insets & optical framing math
 * - WCAG AAA/AA automotive contrast guarantees across Light & Dark modes with extreme artwork seeds
 * - Car-safe minimum touch target sizes and concentric corner geometry
 * - Glanceable duration & relative timestamp formatting
 * - Multi-session media cycling
 */
class CieloUiLogicTest {

    @Test
    fun formatsMapSafeInsetsBridgeScriptAndClampsNegatives() {
        val insets = CarNavHub.MapSafeInsets(topDp = 82, rightDp = 320, bottomDp = -10, leftDp = 82)
        assertEquals(
            "window.NavBridge&&window.NavBridge.setSafeInsets(82,320,0,82);",
            insets.toBridgeScript(),
        )
        assertEquals(
            "window.NavBridge&&window.NavBridge.setSafeInsets(0,0,0,0);",
            CarNavHub.MapSafeInsets.Zero.toBridgeScript(),
        )
    }

    @Test
    fun computesWideAndPortraitMapInsetsForCollapsedExpandedAndWindowStates() {
        val wideDeckVisible = computeCieloMapInsets(
            isWideLayout = true,
            railWidthDp = 70,
            dockHeightDp = 68,
            deckVisible = true,
            deckWidthDp = 300,
            deckHeightDp = 204,
            openWindow = CieloOverlayWindow.NONE,
            windowWidthDp = 460,
            headsUpVisible = false,
            voiceBarVisible = false,
        )
        assertEquals(CarNavHub.MapSafeInsets(topDp = 0, rightDp = 318, bottomDp = 0, leftDp = 86), wideDeckVisible)

        val wideDeckCollapsed = computeCieloMapInsets(
            isWideLayout = true,
            railWidthDp = 70,
            dockHeightDp = 68,
            deckVisible = false,
            deckWidthDp = 300,
            deckHeightDp = 204,
            openWindow = CieloOverlayWindow.NONE,
            windowWidthDp = 460,
            headsUpVisible = true,
            voiceBarVisible = true,
        )
        assertEquals(CarNavHub.MapSafeInsets(topDp = 82, rightDp = 48, bottomDp = 78, leftDp = 86), wideDeckCollapsed)

        val wideMediaWindow = computeCieloMapInsets(
            isWideLayout = true,
            railWidthDp = 70,
            dockHeightDp = 68,
            deckVisible = false,
            deckWidthDp = 300,
            deckHeightDp = 204,
            openWindow = CieloOverlayWindow.MEDIA,
            windowWidthDp = 460,
            headsUpVisible = false,
            voiceBarVisible = false,
        )
        assertEquals(478, wideMediaWindow.rightDp)

        val wideSettingsWindow = computeCieloMapInsets(
            isWideLayout = true,
            railWidthDp = 70,
            dockHeightDp = 68,
            deckVisible = false,
            deckWidthDp = 300,
            deckHeightDp = 204,
            openWindow = CieloOverlayWindow.SETTINGS,
            windowWidthDp = 460,
            headsUpVisible = false,
            voiceBarVisible = false,
        )
        assertEquals(478, wideSettingsWindow.rightDp)
        assertEquals(86, wideSettingsWindow.leftDp)

        val portraitDeck = computeCieloMapInsets(
            isWideLayout = false,
            railWidthDp = 62,
            dockHeightDp = 60,
            deckVisible = true,
            deckWidthDp = 320,
            deckHeightDp = 182,
            openWindow = CieloOverlayWindow.NONE,
            windowWidthDp = 320,
            headsUpVisible = false,
            voiceBarVisible = false,
        )
        assertEquals(0, portraitDeck.leftDp)
        assertEquals(0, portraitDeck.rightDp)
        assertEquals(60 + 18 + 182 + 10, portraitDeck.bottomDp)
    }

    @Test
    fun enforcesWcagContrastAcrossLightAndDarkModesWithExtremeArtworkSeeds() {
        val extremeSeeds = listOf(
            null,
            Color.Black,
            Color.White,
            Color(0xFFFFFF00), // Neon yellow
            Color(0xFF0A1426), // Near-black navy
            Color(0xFFEF4444), // Bright red
            Color(0xFF22C55E), // Vivid green
            Color(0xFFA855F7), // Vivid purple
        )
        for (nightMode in listOf(false, true)) {
            for (seed in extremeSeeds) {
                val t = cieloTokens(nightMode = nightMode, artworkSeed = seed)
                val opaqueCard = t.cardSurface.copy(alpha = 1f)
                assertEquals(nightMode, t.isDark)
                assertTrue(
                    "Primary text must satisfy WCAG AAA (>= 7:1) for night=$nightMode seed=$seed",
                    wcagContrastRatio(t.textPrimary, opaqueCard) >= 7.0f,
                )
                assertTrue(
                    "Secondary text must satisfy WCAG AA (>= 4.5:1) for night=$nightMode seed=$seed",
                    wcagContrastRatio(t.textSecondary, opaqueCard) >= 4.5f,
                )
                assertTrue(
                    "Primary accent on card must be >= 4.5:1 for night=$nightMode seed=$seed",
                    wcagContrastRatio(t.primary, opaqueCard) >= 4.5f,
                )
                assertTrue(
                    "onPrimary text on primary button must be >= 4.5:1 for night=$nightMode seed=$seed",
                    wcagContrastRatio(t.onPrimary, t.primary) >= 4.5f,
                )
                assertTrue(
                    "onPrimaryContainer must satisfy WCAG AAA (>= 7:1) for night=$nightMode seed=$seed",
                    wcagContrastRatio(t.onPrimaryContainer, t.primaryContainer) >= 7.0f,
                )
            }
        }

        val liftedForDark = harmonizeSeedForMode(Color(0xFF102040), nightMode = true)
        val darkenedForLight = harmonizeSeedForMode(Color(0xFFE0F2FE), nightMode = false)
        assertTrue(liftedForDark.blue > 0.45f)
        assertTrue(darkenedForLight.red < 0.7f)
    }

    @Test
    fun enforcesAutomotiveTouchTargetsAndConcentricCornerHierarchy() {
        assertTrue(CieloTouch.CompactTarget >= 44.dp)
        assertTrue(CieloTouch.StandardTarget >= 48.dp)
        assertTrue(CieloTouch.PrimaryTarget >= 52.dp)
        assertTrue(CieloTouch.MinSpacing >= 8.dp)

        assertTrue(CieloShape.RailRadius >= CieloShape.CardRadius)
        assertTrue(CieloShape.WindowRadius >= CieloShape.CardRadius)
        assertTrue(CieloShape.CardRadius > CieloShape.TileRadius)
        assertTrue(CieloShape.TileRadius > CieloShape.ArtRadius)
        assertTrue(CieloShape.ArtRadius > CieloShape.PillRadius)
    }

    @Test
    fun cyclesMultipleActiveMediaSessionsCleanlyWithWrapAround() {
        val spotify = CarMediaHub.PlaybackSnapshot(
            packageName = "com.spotify.music",
            appLabel = "Spotify",
            title = "Track A",
            subtitle = "Artist A",
            isPlaying = true,
            canSkipPrevious = true,
            canSkipNext = true,
        )
        val podcasts = spotify.copy(packageName = "au.com.shiftyjelly.pocketcasts", appLabel = "Pocket Casts")
        val ytMusic = spotify.copy(packageName = "com.google.android.apps.youtube.music", appLabel = "YT Music")
        val list = listOf(spotify, podcasts, ytMusic)

        assertEquals(
            "au.com.shiftyjelly.pocketcasts",
            CarMediaHub.nextSessionPackage(list, "com.spotify.music", +1),
        )
        assertEquals(
            "com.google.android.apps.youtube.music",
            CarMediaHub.nextSessionPackage(list, "com.spotify.music", -1),
        )
        assertEquals(
            "com.spotify.music",
            CarMediaHub.nextSessionPackage(list, "com.google.android.apps.youtube.music", +1),
        )
        assertNull(CarMediaHub.nextSessionPackage(emptyList(), null, +1))
    }

    @Test
    fun formatsMediaDurationsAndRelativeMessageTimestampsCleanly() {
        assertEquals("0:00", formatMediaDuration(0L))
        assertEquals("0:45", formatMediaDuration(45_000L))
        assertEquals("3:07", formatMediaDuration(187_000L))
        assertEquals("1:05:09", formatMediaDuration((3600 + 5 * 60 + 9) * 1000L))

        val now = 1_700_000_000_000L
        assertEquals("", formatRelativeTime(0L, now))
        assertEquals("Now", formatRelativeTime(now - 25_000L, now))
        assertEquals("5m", formatRelativeTime(now - 5 * 60_000L, now))
        assertEquals("2h", formatRelativeTime(now - 2 * 3_600_000L, now))
        assertEquals("3d", formatRelativeTime(now - 3 * 86_400_000L, now))
    }
}
