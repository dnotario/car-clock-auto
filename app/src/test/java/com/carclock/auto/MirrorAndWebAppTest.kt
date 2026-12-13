package com.carclock.auto

import com.carclock.auto.launcher.MirrorTouchMapper
import com.carclock.auto.launcher.WebAppStore
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

/**
 * Unit tests for [MirrorTouchMapper] coordinate inverse-mapping (portrait, landscape, foldable)
 * and [WebAppStore] URL normalization + serialization.
 */
class MirrorAndWebAppTest {

    @Test
    fun mapsCenterOfPortraitPhonePillarboxedOn1280x720CarScreen() {
        // Portrait phone 1080x2400 center-fit into 1280x720:
        // scale = 720 / 2400 = 0.3 -> scaledW = 324, offsetX = (1280 - 324) / 2 = 478
        val center = MirrorTouchMapper.mapCarToPhone(
            carX = 640f,
            carY = 360f,
            carW = 1280,
            carH = 720,
            phoneW = 1080,
            phoneH = 2400,
        )!!
        assertEquals(540f, center.x, 1.0f)
        assertEquals(1200f, center.y, 1.0f)

        // Left black pillarbox bar returns null
        assertNull(
            MirrorTouchMapper.mapCarToPhone(
                carX = 100f,
                carY = 360f,
                carW = 1280,
                carH = 720,
                phoneW = 1080,
                phoneH = 2400,
            ),
        )
    }

    @Test
    fun mapsLandscapePhoneLetterboxedOnCarScreen() {
        // Wide phone 2400x1080 center-fit into 1280x720:
        // scale = 1280 / 2400 = 0.5333 -> scaledH = 576, offsetY = (720 - 576) / 2 = 72
        val topEdge = MirrorTouchMapper.mapCarToPhone(
            carX = 640f,
            carY = 72f,
            carW = 1280,
            carH = 720,
            phoneW = 2400,
            phoneH = 1080,
        )!!
        assertEquals(1200f, topEdge.x, 1.0f)
        assertEquals(0f, topEdge.y, 1.0f)

        // Top black letterbox bar returns null
        assertNull(
            MirrorTouchMapper.mapCarToPhone(
                carX = 640f,
                carY = 20f,
                carW = 1280,
                carH = 720,
                phoneW = 2400,
                phoneH = 1080,
            ),
        )
    }

    @Test
    fun mapsUnfoldedPixelFoldDisplayCleanly() {
        // Near-square unfolded Pixel Fold 2076x2152 into 1280x720
        val center = MirrorTouchMapper.mapCarToPhone(
            carX = 640f,
            carY = 360f,
            carW = 1280,
            carH = 720,
            phoneW = 2076,
            phoneH = 2152,
        )!!
        assertEquals(1038f, center.x, 1.5f)
        assertEquals(1076f, center.y, 1.5f)
    }

    @Test
    fun normalizesWebAppUrlsIncludingLocalLanHttpAndImplicitHttps() {
        assertEquals("https://youtube.com", WebAppStore.normalizeUrl("youtube.com"))
        assertEquals("https://app.plex.tv/desktop", WebAppStore.normalizeUrl("  https://app.plex.tv/desktop  "))
        assertEquals("http://192.168.1.50:8123", WebAppStore.normalizeUrl("http://192.168.1.50:8123"))
    }

    @Test(expected = IllegalArgumentException::class)
    fun rejectsJavascriptWebAppUrl() {
        WebAppStore.normalizeUrl("javascript:alert(1)")
    }

    @Test(expected = IllegalArgumentException::class)
    fun rejectsFileWebAppUrl() {
        WebAppStore.normalizeUrl("file:///etc/hosts")
    }

    @Test
    fun roundTripsWebAppSerialization() {
        val custom = WebAppStore.createValidated(
            name = "Home Assistant",
            rawUrl = "http://homeassistant.local:8123",
            desktopMode = true,
            index = 2,
        )
        val all = WebAppStore.DEFAULT_APPS + custom
        val raw = WebAppStore.serialize(all)
        val restored = WebAppStore.deserialize(raw)

        assertEquals(all.size, restored.size)
        assertEquals(all.last().name, restored.last().name)
        assertEquals(all.last().url, restored.last().url)
        assertTrue(restored.last().desktopMode)
        assertTrue(restored.last().fullScreen)
    }

    @Test
    fun extractsUrlFromSharedBrowserText() {
        assertEquals(
            "https://youtu.be/dQw4w9WgXcQ",
            WebAppStore.extractUrlFromSharedText("Check this out: https://youtu.be/dQw4w9WgXcQ"),
        )
        assertEquals(
            "https://app.plex.tv",
            WebAppStore.extractUrlFromSharedText("app.plex.tv"),
        )
        assertNull(WebAppStore.extractUrlFromSharedText("   "))
    }

    @Test
    fun mergesInstalledPwasAheadOfSavedWithoutUrlDuplicates() {
        val installed = listOf(
            WebAppStore.WebApp(
                id = "webapk-org.chromium.webapk.1",
                name = "YouTube Installed",
                url = "https://m.youtube.com/",
                accentArgb = 0xFFEF4444L,
                installedPwaPackage = "org.chromium.webapk.1",
            ),
            WebAppStore.WebApp(
                id = "webapk-org.chromium.webapk.2",
                name = "Home Assistant",
                url = "https://ha.example.com",
                accentArgb = 0xFF38BDF8L,
                installedPwaPackage = "org.chromium.webapk.2",
            ),
        )
        val merged = WebAppStore.mergeInstalledAndSaved(installed, WebAppStore.DEFAULT_APPS)
        assertEquals("YouTube Installed", merged[0].name)
        assertEquals("Home Assistant", merged[1].name)
        // Duplicate m.youtube.com from DEFAULT_APPS was deduplicated
        assertEquals(installed.size + WebAppStore.DEFAULT_APPS.size - 1, merged.size)
    }
}
