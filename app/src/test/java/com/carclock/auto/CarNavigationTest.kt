package com.carclock.auto

import com.carclock.auto.nav.CarGpsFix
import com.carclock.auto.nav.CarNavAssets
import com.carclock.auto.nav.CarNavHub
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Before
import org.junit.Test

class CarNavigationTest {

    @Before
    fun setUp() {
        CarNavHub.clearForTests()
    }

    @Test
    fun navAssetsStartUrlEncodesDayAndNightTheme() {
        assertEquals("https://nav.carclock.local/index.html?theme=night", CarNavAssets.startUrl(nightMode = true))
        assertEquals("https://nav.carclock.local/index.html?theme=day", CarNavAssets.startUrl(nightMode = false))
        assertTrue(CarNavAssets.isVirtualHost("nav.carclock.local"))
        assertTrue(CarNavAssets.isVirtualHost("NAV.CARCLOCK.LOCAL"))
        assertFalse(CarNavAssets.isVirtualHost("tiles.openfreemap.org"))
        assertFalse(CarNavAssets.isVirtualHost(null))
    }

    @Test
    fun navAssetsResolvesSafePathsAndRejectsTraversal() {
        assertEquals("nav/index.html", CarNavAssets.resolveAssetPath("/"))
        assertEquals("nav/index.html", CarNavAssets.resolveAssetPath(""))
        assertEquals("nav/assets/index-abc.js", CarNavAssets.resolveAssetPath("/assets/index-abc.js"))
        assertNull(CarNavAssets.resolveAssetPath("/../secret.txt"))
        assertNull(CarNavAssets.resolveAssetPath("/assets/../../etc/passwd"))
        assertNull(CarNavAssets.resolveAssetPath("/assets\\index.js"))
    }

    @Test
    fun navAssetsReturnsExpectedMimeTypes() {
        assertEquals("text/html", CarNavAssets.mimeTypeFor("nav/index.html"))
        assertEquals("application/javascript", CarNavAssets.mimeTypeFor("nav/assets/app.js"))
        assertEquals("text/css", CarNavAssets.mimeTypeFor("nav/assets/app.css"))
        assertEquals("application/json", CarNavAssets.mimeTypeFor("nav/data.json"))
        assertEquals("image/svg+xml", CarNavAssets.mimeTypeFor("nav/icon.svg"))
    }

    @Test
    fun gpsFixFormatsBridgeScriptSafely() {
        val fix = CarGpsFix(
            lat = 47.6062095,
            lon = -122.3320708,
            headingDeg = 182.5,
            speedMps = 13.42,
            accuracyM = 4.2f,
        )
        val js = fix.toBridgeScript()
        assertEquals(
            "window.NavBridge&&window.NavBridge.setGps({lat:47.6062095,lon:-122.3320708,heading:182.50,speedMps:13.42,accuracy:4.2});",
            js,
        )

        val invalid = CarGpsFix(lat = Double.NaN, lon = -122.33)
        assertNull(invalid.toBridgeScript())
    }

    @Test
    fun navHubQueuesAndEscapesDestinationRequests() {
        assertFalse(CarNavHub.sendSearchDestination("   "))
        assertTrue(CarNavHub.sendSearchDestination("Pike's Place\nMarket", autoPreview = true))

        val req = CarNavHub.pendingDestination.value
        assertNotNull(req)
        assertTrue(CarNavHub.openNavTabToken.value > 0L)
        assertEquals(
            "window.NavBridge&&window.NavBridge.search('Pike\\'s Place\\nMarket',true);",
            CarNavHub.toBridgeScript(req!!),
        )

        CarNavHub.consumeDestination(req.id)
        assertNull(CarNavHub.pendingDestination.value)

        assertTrue(CarNavHub.sendCoordinates(37.7897, -122.4014, "Ferry 'Building'"))
        val coordReq = CarNavHub.pendingDestination.value!!
        assertEquals(
            "window.NavBridge&&window.NavBridge.setDestination(37.7897000,-122.4014000,'Ferry \\'Building\\'');",
            CarNavHub.toBridgeScript(coordReq),
        )
    }

    @Test
    fun navHubExtractsCleanDestinationFromVoiceTranscripts() {
        assertEquals("Pike Place Market", CarNavHub.extractDestinationQuery("Navigate to Pike Place Market."))
        assertEquals("nearest Starbucks", CarNavHub.extractDestinationQuery("Please take me to nearest Starbucks?"))
        assertEquals("Golden Gate Bridge", CarNavHub.extractDestinationQuery("Hey car, drive me to Golden Gate Bridge!"))
        assertEquals("Space Needle", CarNavHub.extractDestinationQuery("Find Space Needle"))
        assertEquals("123 Main Street", CarNavHub.extractDestinationQuery("  123   Main Street. "))
    }

    @Test
    fun navAssetsNormalizesAndValidatesLiveSourceOverrides() {
        assertNull(CarNavAssets.normalizeBaseUrl(null))
        assertNull(CarNavAssets.normalizeBaseUrl("   "))
        assertNull(CarNavAssets.normalizeBaseUrl("javascript:alert(1)"))
        assertNull(CarNavAssets.normalizeBaseUrl("file:///etc/passwd"))

        assertEquals(
            "https://dnotario.github.io/my-auto/",
            CarNavAssets.normalizeBaseUrl("  HTTPS://DNOTARIO.GITHUB.IO/my-auto/#section  "),
        )
        assertEquals(
            "http://127.0.0.1:5173/",
            CarNavAssets.normalizeBaseUrl("http://127.0.0.1:5173"),
        )

        assertEquals(
            "https://dnotario.github.io/my-auto/?theme=night",
            CarNavAssets.startUrl(nightMode = true, customBaseUrl = CarNavAssets.LIVE_PAGES_URL),
        )
        assertEquals(
            "http://127.0.0.1:5173/?fps=1&theme=day",
            CarNavAssets.startUrl(nightMode = false, customBaseUrl = "http://127.0.0.1:5173/?fps=1"),
        )

        assertTrue(CarNavAssets.isAllowedUrl("https://nav.carclock.local/index.html", null))
        assertFalse(CarNavAssets.isAllowedUrl("https://evil.example/phish", null))
        assertTrue(CarNavAssets.isAllowedUrl("https://dnotario.github.io/my-auto/assets/app.js", CarNavAssets.LIVE_PAGES_URL))
        assertFalse(CarNavAssets.isAllowedUrl("https://evil.example/", CarNavAssets.LIVE_PAGES_URL))
        assertTrue(CarNavAssets.isAllowedUrl("http://127.0.0.1:5173/src/main.js", CarNavAssets.LOCAL_DEV_URL))
        assertFalse(CarNavAssets.isAllowedUrl("http://127.0.0.1:9999/", CarNavAssets.LOCAL_DEV_URL))
    }

    @Test
    fun navHubTracksLiveWebSourceOverrideAndReloads() {
        assertNull(CarNavHub.navSourceUrl.value)
        assertFalse(CarNavHub.setNavSourceUrl(null, "not-a-url"))
        assertNull(CarNavHub.navSourceUrl.value)

        assertTrue(CarNavHub.setNavSourceUrl(null, CarNavAssets.LOCAL_DEV_URL))
        assertEquals("http://127.0.0.1:5173/", CarNavHub.navSourceUrl.value)
        val firstReload = CarNavHub.navReloadToken.value
        assertTrue(firstReload > 0L)

        CarNavHub.requestNavReload()
        assertTrue(CarNavHub.navReloadToken.value > firstReload)

        assertTrue(CarNavHub.setNavSourceUrl(null, ""))
        assertNull(CarNavHub.navSourceUrl.value)
    }
}
