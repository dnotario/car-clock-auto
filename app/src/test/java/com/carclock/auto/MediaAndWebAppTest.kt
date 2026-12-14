package com.carclock.auto

import android.content.ComponentName
import android.media.session.PlaybackState
import com.carclock.auto.launcher.WebAppStore
import com.carclock.auto.media.CarMediaHub
import com.carclock.auto.media.MediaAppDiscovery
import com.carclock.auto.media.MediaAppDiscovery.MediaAppEntry
import com.carclock.auto.media.SpotifyAppRemoteConfig
import com.carclock.auto.media.SpotifyRemoteBridge
import com.spotify.android.appremote.api.error.AuthenticationFailedException
import com.spotify.android.appremote.api.error.CouldNotFindSpotifyApp
import com.spotify.android.appremote.api.error.NotLoggedInException
import com.spotify.android.appremote.api.error.OfflineModeException
import com.spotify.android.appremote.api.error.UserNotAuthorizedException
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

/**
 * Unit tests for [MediaAppDiscovery], [CarMediaHub] state selection, and [WebAppStore].
 */
class MediaAndWebAppTest {

    @Test
    fun mergesBrowsableAndActiveSessionAppsWithoutDuplicatesAndPrioritizesPlaying() {
        val spotifySvc = ComponentName("com.spotify.music", "com.spotify.music.MediaBrowserService")
        val vlcSvc = ComponentName("org.videolan.vlc", "org.videolan.vlc.MediaParsingService")
        val pocketSvc = ComponentName("au.com.shiftyjelly.pocketcasts", "au.com.shiftyjelly.pocketcasts.BrowserService")

        val browsable = listOf(
            MediaAppEntry("org.videolan.vlc", "VLC", browserService = vlcSvc, isCarMedia = false),
            MediaAppEntry("com.spotify.music", "Spotify", browserService = spotifySvc, isCarMedia = true),
            MediaAppEntry("au.com.shiftyjelly.pocketcasts", "Pocket Casts", browserService = pocketSvc, isCarMedia = true),
        )
        val sessions = listOf(
            MediaAppEntry("au.com.shiftyjelly.pocketcasts", "Pocket Casts", hasActiveSession = true, isPlaying = true),
            MediaAppEntry("com.example.radio", "Stream Radio", hasActiveSession = true, isPlaying = false),
        )

        val merged = MediaAppDiscovery.mergeMediaApps(browsable, sessions)
        assertEquals(4, merged.size)

        // Playing app comes first, keeping its browserService intact!
        assertEquals("au.com.shiftyjelly.pocketcasts", merged[0].packageName)
        assertTrue(merged[0].isPlaying)
        assertTrue(merged[0].hasActiveSession)
        assertTrue(merged[0].canBrowse)

        // Next: active session-only app
        assertEquals("com.example.radio", merged[1].packageName)
        assertTrue(merged[1].hasActiveSession)
        assertFalse(merged[1].canBrowse)

        // Next: car-media browsable app (Spotify) ahead of non-car-media browsable app (VLC)
        assertEquals("com.spotify.music", merged[2].packageName)
        assertTrue(merged[2].isCarMedia)
        assertEquals("org.videolan.vlc", merged[3].packageName)
    }

    @Test
    fun selectsPrimaryNowPlayingSnapshotPreferringPlayingThenPreferredPackage() {
        val pausedSpotify = CarMediaHub.PlaybackSnapshot(
            packageName = "com.spotify.music",
            appLabel = "Spotify",
            title = "Paused Song",
            subtitle = "Artist • Spotify",
            isPlaying = false,
            canSkipPrevious = true,
            canSkipNext = true,
        )
        val playingPodcast = CarMediaHub.PlaybackSnapshot(
            packageName = "au.com.shiftyjelly.pocketcasts",
            appLabel = "Pocket Casts",
            title = "Episode 42",
            subtitle = "Podcast • Pocket Casts",
            isPlaying = true,
            canSkipPrevious = true,
            canSkipNext = true,
        )

        assertEquals(
            "au.com.shiftyjelly.pocketcasts",
            CarMediaHub.selectPrimarySnapshot(listOf(pausedSpotify, playingPodcast), preferredPackage = "com.spotify.music")?.packageName,
        )
        assertEquals(
            "com.spotify.music",
            CarMediaHub.selectPrimarySnapshot(
                listOf(playingPodcast.copy(isPlaying = false), pausedSpotify),
                preferredPackage = "com.spotify.music",
            )?.packageName,
        )
        assertNull(CarMediaHub.selectPrimarySnapshot(emptyList(), preferredPackage = null))
    }

    @Test
    fun recognizesActivePlaybackStates() {
        assertTrue(CarMediaHub.isPlayingState(PlaybackState.STATE_PLAYING))
        assertTrue(CarMediaHub.isPlayingState(PlaybackState.STATE_BUFFERING))
        assertFalse(CarMediaHub.isPlayingState(PlaybackState.STATE_PAUSED))
        assertFalse(CarMediaHub.isPlayingState(PlaybackState.STATE_STOPPED))
        assertFalse(CarMediaHub.isPlayingState(PlaybackState.STATE_NONE))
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
        assertEquals("YouTube Installed", merged.first().name)
        assertEquals("Home Assistant", merged[1].name)
        assertEquals(1, merged.count { it.url.trimEnd('/') == "https://m.youtube.com" })
    }

    @Test
    fun validatesSpotifyClientIdRedirectUriAndPackageMatching() {
        assertTrue(SpotifyAppRemoteConfig.isValidClientId("0123456789abcdef0123456789abcdef"))
        assertTrue(SpotifyAppRemoteConfig.isValidClientId("  0123456789abcdef0123456789abcdef  "))
        assertFalse(SpotifyAppRemoteConfig.isValidClientId(""))
        assertFalse(SpotifyAppRemoteConfig.isValidClientId("too-short"))
        assertFalse(SpotifyAppRemoteConfig.isValidClientId("0123456789abcdef with spaces"))

        assertEquals(
            SpotifyAppRemoteConfig.DEFAULT_REDIRECT_URI,
            SpotifyAppRemoteConfig.normalizeRedirectUri("   "),
        )
        assertTrue(SpotifyAppRemoteConfig.isValidRedirectUri("carclockauto://spotify-callback"))
        assertTrue(SpotifyAppRemoteConfig.isValidRedirectUri("https://example.com/callback"))
        assertFalse(SpotifyAppRemoteConfig.isValidRedirectUri("not a valid uri"))

        assertTrue(SpotifyAppRemoteConfig.isSpotifyPackage("com.spotify.music"))
        assertTrue(SpotifyAppRemoteConfig.isSpotifyPackage("com.spotify.music.canary"))
        assertFalse(SpotifyAppRemoteConfig.isSpotifyPackage("org.videolan.vlc"))
        assertFalse(SpotifyAppRemoteConfig.isSpotifyPackage(null))
    }

    @Test
    fun formatsApkSha1FingerprintInColonHex() {
        // SHA-1("abc") = A9993E364706816ABA3E25717850C26C9CD0D89D
        val sha1 = SpotifyAppRemoteConfig.formatSha1Fingerprint("abc".toByteArray(Charsets.UTF_8))
        assertEquals("A9:99:3E:36:47:06:81:6A:BA:3E:25:71:78:50:C2:6C:9C:D0:D8:9D", sha1)
    }

    @Test
    fun buildsStableSpotifyBrowseIdsAndActionableConnectionErrors() {
        assertEquals("playlist-1", SpotifyRemoteBridge.buildBrowseId("playlist-1", "spotify:playlist:1", "Road Trip"))
        assertEquals("spotify:playlist:1", SpotifyRemoteBridge.buildBrowseId("  ", "spotify:playlist:1", "Road Trip"))
        assertEquals("Road Trip", SpotifyRemoteBridge.buildBrowseId(null, null, "Road Trip"))
        assertEquals("spotify-item", SpotifyRemoteBridge.buildBrowseId(null, "", " "))

        assertTrue(
            SpotifyRemoteBridge.describeConnectionError(CouldNotFindSpotifyApp(), showAuthView = false)
                .contains("not installed"),
        )
        assertTrue(
            SpotifyRemoteBridge.describeConnectionError(NotLoggedInException("not logged in", null), showAuthView = false)
                .contains("Sign in"),
        )
        assertTrue(
            SpotifyRemoteBridge.describeConnectionError(UserNotAuthorizedException("unauth", null), showAuthView = false)
                .contains("Connect & Authorize Spotify"),
        )
        assertTrue(
            SpotifyRemoteBridge.describeConnectionError(UserNotAuthorizedException("unauth", null), showAuthView = true)
                .contains("canceled or denied"),
        )
        assertTrue(
            SpotifyRemoteBridge.describeConnectionError(AuthenticationFailedException("bad client", null), showAuthView = true)
                .contains("SHA-1"),
        )
        assertTrue(
            SpotifyRemoteBridge.describeConnectionError(OfflineModeException("offline", null), showAuthView = false)
                .contains("Offline Mode"),
        )
    }
}
