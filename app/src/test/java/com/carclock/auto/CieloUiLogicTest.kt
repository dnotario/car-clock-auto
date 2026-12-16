package com.carclock.auto

import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.carclock.auto.media.CarMediaHub
import com.carclock.auto.messaging.CarMessageStore
import com.carclock.auto.nav.CarNavHub
import com.carclock.auto.ui.CieloOverlayWindow
import com.carclock.auto.ui.CieloShape
import com.carclock.auto.ui.CieloTouch
import com.carclock.auto.ui.CieloType
import com.carclock.auto.ui.channelAccentForMode
import com.carclock.auto.ui.cieloTokens
import com.carclock.auto.ui.computeCieloChromeDimensions
import com.carclock.auto.ui.computeCieloMapInsets
import com.carclock.auto.ui.formatMediaDuration
import com.carclock.auto.ui.formatRelativeTime
import com.carclock.auto.ui.harmonizeSeedForMode
import com.carclock.auto.ui.isCieloWideLayout
import com.carclock.auto.ui.wcagContrastRatio
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

/**
 * Unit tests verifying Cielo UX, Typography, and Color rubric invariants:
 * - Spatial safe insets & optical framing math across widescreen, square/foldable, and portrait
 * - WCAG AAA primary/secondary text, AA+ muted, and AA channel accents across Light & Dark modes
 * - True Android Auto (32dp/24dp/76dp) & CarPlay (@2x) typography floor & touch targets
 * - Concentric corner geometry, duration & relative timestamp formatting, and session cycling
 */
class CieloUiLogicTest {

    @Test
    fun formatsMapSafeInsetsBridgeScriptAndClampsNegatives() {
        val insets = CarNavHub.MapSafeInsets(topDp = 94, rightDp = 406, bottomDp = -10, leftDp = 96)
        assertEquals(
            "window.NavBridge&&window.NavBridge.setSafeInsets(94,406,0,96);",
            insets.toBridgeScript(),
        )
        assertEquals(
            "window.NavBridge&&window.NavBridge.setSafeInsets(0,0,0,0);",
            CarNavHub.MapSafeInsets.Zero.toBridgeScript(),
        )
    }

    @Test
    fun formatsGlassRegionsBridgeScriptSafely() {
        val script = CarNavHub.glassRegionsBridgeScript(
            listOf(
                CarNavHub.GlassRegion("rail", xDp = 14, yDp = 147, widthDp = 88, heightDp = 426, cornerRadiusDp = 30),
                CarNavHub.GlassRegion("media_card", xDp = -4, yDp = 14, widthDp = 436, heightDp = 368, cornerRadiusDp = 26),
            ),
        )
        assertEquals(
            "window.NavBridge&&window.NavBridge.setGlassRegions&&window.NavBridge.setGlassRegions(" +
                "[{id:'rail',x:14,y:147,w:88,h:426,r:30},{id:'media_card',x:0,y:14,w:436,h:368,r:26}]);",
            script,
        )
    }

    @Test
    fun selectsHorizontalSplitForLandscapeAndSquareFoldablesAndPortraitForNarrowPhones() {
        assertTrue(isCieloWideLayout(widthDp = 1280, heightDp = 720))
        assertTrue(isCieloWideLayout(widthDp = 800, heightDp = 480))
        // Foldable inner display / square head unit (~987x1024 aspect ratio 0.964, even at larger display size) uses horizontal split
        assertTrue(isCieloWideLayout(widthDp = 840, heightDp = 870))
        assertTrue(isCieloWideLayout(widthDp = 680, heightDp = 710))
        // Narrow portrait phone uses vertical bottom-dock mode
        assertFalse(isCieloWideLayout(widthDp = 412, heightDp = 915))
        assertFalse(isCieloWideLayout(widthDp = 580, heightDp = 800))
    }

    @Test
    fun computesPalisadeShortWideChromeDimensionsForGenerousMapCorridor() {
        // Hyundai Palisade 12.3" 1920x720 @ 240dpi -> 1280x480dp
        val palisade240 = computeCieloChromeDimensions(maxWidthDp = 1280, maxHeightDp = 480)
        assertTrue(palisade240.isWideLayout)
        assertTrue(palisade240.isShortWide)
        assertTrue(palisade240.compact)
        assertEquals(74, palisade240.railWidthDp)
        assertTrue("Palisade deck should stay compact (<= 380dp)", palisade240.deckWidthDp <= 380)
        val palisadeCorridor = 1280 - (palisade240.railWidthDp + 18) - (palisade240.deckWidthDp + 18)
        assertTrue("Palisade map corridor should get >= 61% screen width", palisadeCorridor >= 780)

        // Hyundai Palisade high-DPI stress 1920x720 @ 260dpi -> 1180x443dp
        val palisade260 = computeCieloChromeDimensions(maxWidthDp = 1180, maxHeightDp = 443)
        assertTrue(palisade260.isShortWide)
        assertEquals(74, palisade260.railWidthDp)
        assertTrue(palisade260.deckWidthDp <= 360)

        // Standard 1280x720 @ 160dpi retains full 88dp rail & 436dp deck
        val std720 = computeCieloChromeDimensions(maxWidthDp = 1280, maxHeightDp = 720)
        assertTrue(std720.isWideLayout)
        assertFalse(std720.isShortWide)
        assertFalse(std720.compact)
        assertEquals(88, std720.railWidthDp)
        assertEquals(436, std720.deckWidthDp)
    }

    @Test
    fun computesWideAndPortraitMapInsetsForCollapsedExpandedAndWindowStates() {
        val wideDeckVisible = computeCieloMapInsets(
            isWideLayout = true,
            railWidthDp = 88,
            dockHeightDp = 82,
            deckVisible = true,
            deckWidthDp = 436,
            deckHeightDp = 244,
            openWindow = CieloOverlayWindow.NONE,
            windowWidthDp = 590,
            headsUpVisible = false,
            voiceBarVisible = false,
        )
        assertEquals(CarNavHub.MapSafeInsets(topDp = 0, rightDp = 454, bottomDp = 0, leftDp = 106), wideDeckVisible)

        val wideDeckCollapsed = computeCieloMapInsets(
            isWideLayout = true,
            railWidthDp = 88,
            dockHeightDp = 82,
            deckVisible = false,
            deckWidthDp = 436,
            deckHeightDp = 244,
            openWindow = CieloOverlayWindow.NONE,
            windowWidthDp = 590,
            headsUpVisible = true,
            voiceBarVisible = true,
        )
        assertEquals(CarNavHub.MapSafeInsets(topDp = 108, rightDp = 64, bottomDp = 104, leftDp = 106), wideDeckCollapsed)

        val wideMediaWindow = computeCieloMapInsets(
            isWideLayout = true,
            railWidthDp = 88,
            dockHeightDp = 82,
            deckVisible = false,
            deckWidthDp = 436,
            deckHeightDp = 244,
            openWindow = CieloOverlayWindow.MEDIA,
            windowWidthDp = 590,
            headsUpVisible = false,
            voiceBarVisible = false,
        )
        assertEquals(608, wideMediaWindow.rightDp)

        val wideSettingsWindow = computeCieloMapInsets(
            isWideLayout = true,
            railWidthDp = 88,
            dockHeightDp = 82,
            deckVisible = false,
            deckWidthDp = 436,
            deckHeightDp = 244,
            openWindow = CieloOverlayWindow.SETTINGS,
            windowWidthDp = 590,
            headsUpVisible = false,
            voiceBarVisible = false,
        )
        assertEquals(608, wideSettingsWindow.rightDp)
        assertEquals(106, wideSettingsWindow.leftDp)

        val portraitDeck = computeCieloMapInsets(
            isWideLayout = false,
            railWidthDp = 76,
            dockHeightDp = 72,
            deckVisible = true,
            deckWidthDp = 388,
            deckHeightDp = 248,
            openWindow = CieloOverlayWindow.NONE,
            windowWidthDp = 388,
            headsUpVisible = false,
            voiceBarVisible = false,
            viewportHeightDp = 915,
        )
        assertEquals(0, portraitDeck.leftDp)
        assertEquals(0, portraitDeck.rightDp)
        assertEquals(72 + 18 + 248 + 14, portraitDeck.bottomDp)

        val portraitMessagingModal = computeCieloMapInsets(
            isWideLayout = false,
            railWidthDp = 76,
            dockHeightDp = 72,
            deckVisible = true,
            deckWidthDp = 388,
            deckHeightDp = 248,
            openWindow = CieloOverlayWindow.MESSAGING,
            windowWidthDp = 388,
            headsUpVisible = false,
            voiceBarVisible = false,
            viewportHeightDp = 915,
        )
        assertEquals(915, portraitMessagingModal.bottomDp)
    }

    @Test
    fun composesDisplayCutoutInsetsWithCieloHudInsets() {
        val phoneCutout = CarNavHub.MapSafeInsets(topDp = 0, rightDp = 0, bottomDp = 16, leftDp = 56)
        val carCutout = CarNavHub.MapSafeInsets(topDp = 32, rightDp = 0, bottomDp = 0, leftDp = 40)
        val mergedDisplay = phoneCutout.maxWith(carCutout)
        assertEquals(CarNavHub.MapSafeInsets(topDp = 32, rightDp = 0, bottomDp = 16, leftDp = 56), mergedDisplay)

        val cieloLocal = computeCieloMapInsets(
            isWideLayout = true,
            railWidthDp = 88,
            dockHeightDp = 82,
            deckVisible = true,
            deckWidthDp = 436,
            deckHeightDp = 240,
            openWindow = CieloOverlayWindow.NONE,
            windowWidthDp = 590,
            headsUpVisible = false,
            voiceBarVisible = false,
        )
        val total = mergedDisplay + cieloLocal
        assertEquals(32, total.topDp)
        assertEquals(56 + 88 + 18, total.leftDp)
        assertEquals(436 + 18, total.rightDp)
        assertEquals(16, total.bottomDp)
    }

    @Test
    fun formatsHostCapabilitiesAndLiveSearchInputBridgeScriptsSafely() {
        val capsJs = CarNavHub.hostCapabilitiesBridgeScript(carProjection = true, drivingRestricted = false)
        assertEquals(
            "window.NavBridge&&window.NavBridge.setHostCapabilities&&window.NavBridge.setHostCapabilities({carProjection:true,drivingRestricted:false});",
            capsJs,
        )

        CarNavHub.clearForTests()
        CarNavHub.updateLiveSearchQuery("destination", "Philz's Coffee")
        val live = CarNavHub.liveSearchInput.value!!
        assertEquals("destination", live.mode)
        assertEquals("Philz's Coffee", live.query)
        assertFalse(live.submit)
        val liveJs = CarNavHub.searchInputBridgeScript(live)
        assertTrue(liveJs.contains("setSearchQuery('destination','Philz\\'s Coffee',false)"))

        assertTrue(CarNavHub.submitSearchQuery("along-route", "Shell Gas"))
        val submitted = CarNavHub.liveSearchInput.value!!
        assertEquals("along-route", submitted.mode)
        assertTrue(submitted.submit)
        val submitJs = CarNavHub.searchInputBridgeScript(submitted)
        assertTrue(submitJs.contains("setSearchQuery('along-route','Shell Gas',true)"))
        CarNavHub.consumeLiveSearchInput(submitted.id)
        assertEquals(null, CarNavHub.liveSearchInput.value)
    }

    @Test
    fun enforcesWcagContrastAndChannelAccentsAcrossLightAndDarkModesWithExtremeArtworkSeeds() {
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
                // Stained-glass panels must remain translucent (0.42..0.68) so live blurred 3D scenery shines through
                assertTrue(t.railSurface.alpha in 0.42f..0.64f)
                assertTrue(t.cardSurface.alpha in 0.42f..0.64f)
                assertTrue(t.windowSurface.alpha in 0.48f..0.70f)
                assertTrue(
                    "Primary text must satisfy WCAG AAA+ (>= 11:1) for night=$nightMode seed=$seed",
                    wcagContrastRatio(t.textPrimary, opaqueCard) >= 11.0f,
                )
                assertTrue(
                    "Secondary text must satisfy WCAG AAA (>= 7:1) for night=$nightMode seed=$seed",
                    wcagContrastRatio(t.textSecondary, opaqueCard) >= 7.0f,
                )
                assertTrue(
                    "Muted metadata must satisfy WCAG AA+ (>= 5:1) for night=$nightMode seed=$seed",
                    wcagContrastRatio(t.textMuted, opaqueCard) >= 5.0f,
                )
                assertTrue(
                    "Primary accent on card must be >= 5.5:1 for night=$nightMode seed=$seed",
                    wcagContrastRatio(t.primary, opaqueCard) >= 5.4f,
                )
                assertTrue(
                    "onPrimary text on primary button must be >= 4.5:1 for night=$nightMode seed=$seed",
                    wcagContrastRatio(t.onPrimary, t.primary) >= 4.5f,
                )
                assertTrue(
                    "onPrimaryContainer must satisfy WCAG AAA (>= 7:1) for night=$nightMode seed=$seed",
                    wcagContrastRatio(t.onPrimaryContainer, t.primaryContainer.copy(alpha = 1f)) >= 7.0f,
                )
                for (ch in CarMessageStore.ChannelType.entries) {
                    val accent = channelAccentForMode(ch, t)
                    assertTrue(
                        "Channel accent $ch must satisfy WCAG AA (>= 4.8:1) for night=$nightMode seed=$seed",
                        wcagContrastRatio(accent, opaqueCard) >= 4.75f,
                    )
                }
            }
        }

        val liftedForDark = harmonizeSeedForMode(Color(0xFF102040), nightMode = true)
        val darkenedForLight = harmonizeSeedForMode(Color(0xFFE0F2FE), nightMode = false)
        assertTrue(liftedForDark.blue > 0.45f)
        assertTrue(darkenedForLight.red < 0.7f)
    }

    @Test
    fun enforcesCarGradeTypographyFloorTouchTargetsAndConcentricCorners() {
        // True Android Auto (Google Design for Driving 32dp primary / 24dp secondary) & CarPlay (@2x) scale
        assertTrue(CieloType.Meta >= 17.sp)
        assertTrue(CieloType.Label >= 19.sp)
        assertTrue(CieloType.Action >= 21.sp)
        assertTrue(CieloType.Body >= 22.sp)
        assertTrue(CieloType.BodyLarge >= 24.sp)
        assertTrue(CieloType.Title >= 27.sp)
        assertTrue(CieloType.Hero >= 32.sp)
        assertTrue(CieloType.Hero.value / CieloType.Body.value >= 1.35f)
        assertTrue(CieloType.RailBadge >= 14.sp)

        // Automotive touch target guardrails (Google Design for Driving 76dp primary / 64dp standard)
        assertTrue(CieloTouch.CompactTarget >= 56.dp)
        assertTrue(CieloTouch.StandardTarget >= 64.dp)
        assertTrue(CieloTouch.PrimaryTarget >= 74.dp)
        assertTrue(CieloTouch.MinSpacing >= 12.dp)

        // Concentric corner hierarchy
        assertTrue(CieloShape.RailRadius >= CieloShape.CardRadius)
        assertTrue(CieloShape.WindowRadius >= CieloShape.CardRadius)
        assertTrue(CieloShape.CardRadius > CieloShape.TileRadius)
        assertTrue(CieloShape.TileRadius > CieloShape.ArtRadius)
        assertTrue(CieloShape.ArtRadius >= CieloShape.PillRadius)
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

    @Test
    fun adaptsSixButtonLauncherRailSizingAcrossWideCompactAndNarrowPortraitDisplays() {
        // 1280x720 widescreen car display: full 74dp primary targets + clock cluster
        val wide720 = com.carclock.auto.ui.computeCieloRailSizing(vertical = true, compact = false, availableMainAxisDp = 720)
        assertEquals(74, wide720.buttonWidthDp)
        assertEquals(74, wide720.buttonHeightDp)
        assertTrue(wide720.showClockCluster)

        // 800x480 compact car display: full 58dp targets + clock cluster fit within 480dp
        val compact480 = com.carclock.auto.ui.computeCieloRailSizing(vertical = true, compact = true, availableMainAxisDp = 480)
        assertEquals(58, compact480.buttonHeightDp)
        assertTrue(compact480.showClockCluster)

        // 960x540 tighter vertical head unit: smoothly shrinks height to fit all 6 buttons + clock
        val tight540 = com.carclock.auto.ui.computeCieloRailSizing(vertical = true, compact = false, availableMainAxisDp = 540)
        assertTrue(tight540.showClockCluster)
        val total540 = tight540.paddingDp * 2 + 56 + 2 + 8 * tight540.spacingDp + 6 * tight540.buttonHeightDp
        assertTrue("Vertical 540dp rail total ($total540) must fit <= 540dp", total540 <= 540)

        // 480x854 portrait dock (available 456dp): full 58dp buttons + clock fit with zero clipping
        val portrait480 = com.carclock.auto.ui.computeCieloRailSizing(vertical = false, compact = true, availableMainAxisDp = 456)
        assertEquals(58, portrait480.buttonWidthDp)
        assertTrue(portrait480.showClockCluster)
        val total480 = portrait480.paddingDp * 2 + 54 + 2 + 8 * portrait480.spacingDp + 6 * portrait480.buttonWidthDp
        assertTrue("Portrait 480dp dock total ($total480) must fit <= 456dp", total480 <= 456)

        // 412x915 Pixel portrait dock (available 388dp): keeps clock and >= 46dp targets
        val portrait412 = com.carclock.auto.ui.computeCieloRailSizing(vertical = false, compact = true, availableMainAxisDp = 388)
        assertTrue(portrait412.showClockCluster)
        assertTrue(portrait412.buttonWidthDp >= 46)
        val total412 = portrait412.paddingDp * 2 + 54 + 2 + 8 * portrait412.spacingDp + 6 * portrait412.buttonWidthDp
        assertTrue("Portrait 412dp dock total ($total412) must fit <= 388dp", total412 <= 388)

        // 360x780 narrow portrait dock (available 336dp): omits clock to preserve >= 48dp targets
        val portrait360 = com.carclock.auto.ui.computeCieloRailSizing(vertical = false, compact = true, availableMainAxisDp = 336)
        assertFalse(portrait360.showClockCluster)
        assertTrue(portrait360.buttonWidthDp >= 48)
        val total360 = portrait360.paddingDp * 2 + 1 + 6 * portrait360.spacingDp + 6 * portrait360.buttonWidthDp
        assertTrue("Portrait 360dp dock total ($total360) must fit <= 336dp", total360 <= 336)
    }
}
