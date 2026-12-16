package com.carclock.auto

import android.content.ComponentName
import android.media.session.PlaybackState
import com.carclock.auto.launcher.WebAppStore
import com.carclock.auto.media.CarMediaHub
import com.carclock.auto.media.MediaAppDiscovery
import com.carclock.auto.media.MediaAppDiscovery.MediaAppEntry
import com.carclock.auto.media.SpotifyAppRemoteConfig
import com.carclock.auto.media.SpotifyRemoteBridge
import com.carclock.auto.media.SpotifyWebApi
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
    fun resolvesYouTubeAppPreferringInstalledPwaThenSavedThenBuiltInFallback() {
        val installedYt = WebAppStore.WebApp(
            id = "webapk-org.chromium.webapk.yt",
            name = "YouTube PWA",
            url = "https://m.youtube.com/",
            accentArgb = 0xFFEF4444L,
            fullScreen = true,
            installedPwaPackage = "org.chromium.webapk.yt",
        )
        val ytMusic = WebAppStore.WebApp(
            id = "custom-ytmusic",
            name = "YouTube Music",
            url = "https://music.youtube.com",
            accentArgb = 0xFFEF4444L,
        )
        val customYt = WebAppStore.WebApp(
            id = "custom-yt",
            name = "YouTube Desktop",
            url = "https://www.youtube.com",
            accentArgb = 0xFFEF4444L,
            desktopMode = true,
        )

        assertTrue(WebAppStore.isYouTubeApp(WebAppStore.YOUTUBE_APP))
        assertTrue(WebAppStore.isYouTubeApp(installedYt))
        assertTrue(WebAppStore.isYouTubeApp(customYt))
        assertFalse(WebAppStore.isYouTubeApp(ytMusic))

        // Prefers installed PWA over saved
        assertEquals(
            "webapk-org.chromium.webapk.yt",
            WebAppStore.findYouTubeApp(saved = listOf(customYt), installed = listOf(ytMusic, installedYt)).id,
        )
        // Prefers saved YouTube when no installed YouTube PWA exists
        assertEquals(
            "custom-yt",
            WebAppStore.findYouTubeApp(saved = listOf(ytMusic, customYt), installed = emptyList()).id,
        )
        // Falls back to built-in YOUTUBE_APP even if user deleted all saved web apps
        assertEquals(
            WebAppStore.YOUTUBE_APP,
            WebAppStore.findYouTubeApp(saved = listOf(ytMusic), installed = emptyList()),
        )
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
                .contains("Sign In with Spotify (Browser)"),
        )
        assertTrue(
            SpotifyRemoteBridge.describeConnectionError(UserNotAuthorizedException("unauth", null), showAuthView = true)
                .contains("Sign In with Spotify (Browser)"),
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

    @Test
    fun computesRfc7636PkceChallengeAndBuildsAuthorizeUrl() {
        // RFC 7636 Appendix B test vector
        val verifier = "dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk"
        assertEquals(
            "E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM",
            SpotifyWebApi.computeCodeChallenge(verifier),
        )

        val url = SpotifyWebApi.buildAuthorizeUrl(
            clientId = "0123456789abcdef0123456789abcdef",
            redirectUri = "carclockauto://spotify-callback",
            codeChallenge = "E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM",
            state = "state123",
        )
        assertTrue(url.startsWith("https://accounts.spotify.com/authorize?"))
        assertTrue(url.contains("client_id=0123456789abcdef0123456789abcdef"))
        assertTrue(url.contains("response_type=code"))
        assertTrue(url.contains("code_challenge_method=S256"))
        assertTrue(url.contains("redirect_uri=carclockauto%3A%2F%2Fspotify-callback"))
        assertTrue(url.contains("playlist-read-private"))
        assertTrue(url.contains("app-remote-control"))
    }

    @Test
    fun parsesSpotifyCallbackQueryForCodeAndErrors() {
        val ok = SpotifyWebApi.parseCallbackQuery("code=AQD123&state=xyz987")
        assertEquals("AQD123", ok.code)
        assertEquals("xyz987", ok.state)
        assertNull(ok.error)

        val denied = SpotifyWebApi.parseCallbackQuery("error=access_denied&error_description=User+declined&state=xyz987")
        assertNull(denied.code)
        assertEquals("access_denied", denied.error)
        assertEquals("User declined", denied.errorDescription)
    }

    @Test
    fun parsesSpotify2026PlaylistsAndPlaylistItemsJson() {
        val playlistsJson = """
            {
              "items": [
                {
                  "id": "pl1",
                  "name": "Road Trip",
                  "uri": "spotify:playlist:pl1",
                  "owner": { "display_name": "Diego" },
                  "items": { "total": 42 },
                  "images": [
                    { "url": "https://img/640.jpg", "width": 640 },
                    { "url": "https://img/300.jpg", "width": 300 }
                  ]
                },
                {
                  "id": "pl2",
                  "name": "Legacy Count",
                  "uri": "spotify:playlist:pl2",
                  "owner": { "display_name": "Alex" },
                  "tracks": { "total": 10 }
                }
              ]
            }
        """.trimIndent()
        val playlists = SpotifyWebApi.parsePlaylistsJson(playlistsJson)
        assertEquals(2, playlists.size)
        assertEquals("Road Trip", playlists[0].title)
        assertEquals("Diego • 42 items", playlists[0].subtitle)
        assertEquals("https://img/300.jpg", playlists[0].imageUrl)
        assertTrue(playlists[0].isBrowsable)
        assertEquals("web:playlist:pl1", playlists[0].nextNodeId)
        assertEquals("Alex • 10 items", playlists[1].subtitle)

        val itemsJson = """
            {
              "items": [
                {
                  "item": {
                    "id": "tr1",
                    "type": "track",
                    "name": "Midnight City",
                    "uri": "spotify:track:tr1",
                    "artists": [{ "name": "M83" }],
                    "album": { "name": "Hurry Up", "images": [{ "url": "https://img/alb.jpg", "width": 300 }] }
                  }
                },
                {
                  "track": {
                    "id": "tr2",
                    "type": "track",
                    "name": "Fallback Field Track",
                    "uri": "spotify:track:tr2",
                    "artists": [{ "name": "Artist B" }]
                  }
                }
              ]
            }
        """.trimIndent()
        val items = SpotifyWebApi.parsePlaylistItemsJson(itemsJson, "pl1")
        assertEquals(3, items.size) // Play All + 2 tracks
        assertEquals("Play All", items[0].title)
        assertEquals("spotify:playlist:pl1", items[0].contextUri)
        assertEquals("Midnight City", items[1].title)
        assertEquals("M83 • Hurry Up", items[1].subtitle)
        assertEquals("spotify:track:tr1", items[1].spotifyUri)
        assertEquals("spotify:playlist:pl1", items[1].contextUri)
        assertEquals("Fallback Field Track", items[2].title)
    }

    @Test
    fun selectsBestSpotifyDeviceAndBuildsPlayRequestBody() {
        val devices = SpotifyWebApi.parseDevicesJson(
            """
            {
              "devices": [
                { "id": "tv1", "name": "Living Room TV", "type": "TV", "is_active": false, "is_restricted": false },
                { "id": "phone1", "name": "Pixel", "type": "Smartphone", "is_active": false, "is_restricted": false },
                { "id": "restricted1", "name": "Locked", "type": "Speaker", "is_active": true, "is_restricted": true }
              ]
            }
            """.trimIndent(),
        )
        assertEquals("phone1", SpotifyWebApi.pickPlaybackDevice(devices)?.id)

        val withOffset = SpotifyWebApi.buildPlayRequestBody("spotify:track:abc", "spotify:playlist:pl1")
        assertTrue(withOffset.contains("\"context_uri\":\"spotify:playlist:pl1\""))
        assertTrue(withOffset.contains("\"offset\":{\"uri\":\"spotify:track:abc\"}"))

        val singleTrack = SpotifyWebApi.buildPlayRequestBody("spotify:track:abc", null)
        assertTrue(singleTrack.contains("\"uris\":[\"spotify:track:abc\"]"))
    }

    @Test
    fun parsesSpotifyPlaybackStateForMusicAndPodcastAndLibraryContains() {
        val musicJson = """
            {
              "is_playing": true,
              "shuffle_state": true,
              "repeat_state": "context",
              "progress_ms": 45000,
              "currently_playing_type": "track",
              "context": { "uri": "spotify:playlist:roadtrip1" },
              "item": {
                "type": "track",
                "uri": "spotify:track:tr42",
                "name": "Midnight City",
                "duration_ms": 244000,
                "artists": [{ "name": "M83" }],
                "album": {
                  "id": "alb99",
                  "uri": "spotify:album:alb99",
                  "name": "Hurry Up",
                  "images": [{ "url": "https://img/alb.jpg", "width": 300 }]
                }
              }
            }
        """.trimIndent()
        val music = SpotifyWebApi.parsePlaybackStateJson(musicJson)!!
        assertFalse(music.isPodcast)
        assertTrue(music.isPlaying)
        assertTrue(music.isShuffling)
        assertEquals(CarMediaHub.RepeatMode.ALL, music.repeatMode)
        assertEquals("spotify:track:tr42", music.trackUri)
        assertEquals("spotify:album:alb99", music.albumUri)
        assertEquals("spotify:playlist:roadtrip1", music.contextUri)
        assertEquals("M83", music.artist)
        assertEquals("Hurry Up", music.album)

        val podcastJson = """
            {
              "is_playing": true,
              "shuffle_state": false,
              "repeat_state": "off",
              "progress_ms": 120000,
              "currently_playing_type": "episode",
              "item": {
                "type": "episode",
                "uri": "spotify:episode:ep77",
                "name": "Episode 77: Car Audio",
                "duration_ms": 3600000,
                "show": {
                  "id": "show12",
                  "uri": "spotify:show:show12",
                  "name": "Waveform",
                  "publisher": "Vox Media"
                }
              }
            }
        """.trimIndent()
        val pod = SpotifyWebApi.parsePlaybackStateJson(podcastJson)!!
        assertTrue(pod.isPodcast)
        assertEquals("spotify:episode:ep77", pod.trackUri)
        assertEquals("spotify:show:show12", pod.albumUri)
        assertEquals("Waveform", pod.album)
        assertEquals("Vox Media", pod.artist)

        assertEquals(true, SpotifyWebApi.parseLibraryContainsJson("[true]"))
        assertEquals(false, SpotifyWebApi.parseLibraryContainsJson("[false]"))
        assertNull(SpotifyWebApi.parseLibraryContainsJson("[]"))
        assertTrue(SpotifyWebApi.OAUTH_SCOPES.contains("user-library-modify"))
        assertTrue(SpotifyWebApi.rootFolders().any { it.id == SpotifyWebApi.NODE_QUEUE })
    }

    @Test
    fun parsesSpotifyQueueAndCatalogSearchResults() {
        val queueJson = """
            {
              "currently_playing": {
                "id": "cur1",
                "type": "track",
                "name": "Current Song",
                "uri": "spotify:track:cur1",
                "artists": [{ "name": "Band A" }]
              },
              "queue": [
                {
                  "id": "q1",
                  "type": "track",
                  "name": "Next Track",
                  "uri": "spotify:track:q1",
                  "artists": [{ "name": "Band B" }]
                },
                {
                  "id": "ep1",
                  "type": "episode",
                  "name": "Next Episode",
                  "uri": "spotify:episode:ep1",
                  "show": { "name": "Daily Tech" }
                }
              ]
            }
        """.trimIndent()
        val queueItems = SpotifyWebApi.parseQueueJson(queueJson)
        assertEquals(3, queueItems.size)
        assertTrue(queueItems[0].subtitle.startsWith("Now Playing"))
        assertFalse(queueItems[0].canQueue)
        assertTrue(queueItems[1].subtitle.startsWith("Up Next #1"))
        assertTrue(queueItems[1].canQueue)
        assertTrue(queueItems[2].subtitle.startsWith("Up Next #2"))
        assertTrue(queueItems[2].canQueue)

        val searchJson = """
            {
              "tracks": {
                "items": [{
                  "id": "t1", "type": "track", "name": "Harder Better",
                  "uri": "spotify:track:t1", "artists": [{ "name": "Daft Punk" }]
                }]
              },
              "shows": {
                "items": [{
                  "id": "sh1", "name": "Lex Fridman Podcast",
                  "uri": "spotify:show:sh1", "publisher": "Lex Fridman"
                }]
              },
              "albums": {
                "items": [{
                  "id": "al1", "name": "Discovery",
                  "uri": "spotify:album:al1", "artists": [{ "name": "Daft Punk" }]
                }]
              }
            }
        """.trimIndent()
        val results = SpotifyWebApi.parseSearchResultsJson(searchJson)
        assertEquals(3, results.size)
        assertEquals("Harder Better", results[0].title)
        assertTrue(results[0].canQueue)
        assertEquals("Lex Fridman Podcast", results[1].title)
        assertTrue(results[1].isBrowsable)
        assertEquals("${SpotifyWebApi.PREFIX_SHOW}sh1", results[1].nextNodeId)
        assertEquals("Discovery", results[2].title)
        assertEquals("${SpotifyWebApi.PREFIX_ALBUM}al1", results[2].nextNodeId)
    }

    @Test
    fun resolvesSpotifyJumpTargetsRepeatModesAndPodcastSpeedCycle() {
        val podcastSnap = CarMediaHub.PlaybackSnapshot(
            packageName = "com.spotify.music",
            appLabel = "Spotify",
            title = "Episode 42",
            subtitle = "Waveform • Spotify",
            album = "Waveform",
            isPlaying = true,
            canSkipPrevious = true,
            canSkipNext = true,
            albumUri = "spotify:show:show123",
            isPodcast = true,
        )
        val podTarget = CarMediaHub.resolveJumpTarget(podcastSnap)!!
        assertEquals("Episodes", podTarget.label)
        assertEquals("Waveform", podTarget.title)
        assertEquals("${SpotifyWebApi.PREFIX_SHOW}show123", podTarget.webNodeId)

        val musicSnap = CarMediaHub.PlaybackSnapshot(
            packageName = "com.spotify.music",
            appLabel = "Spotify",
            title = "Midnight City",
            subtitle = "M83 • Spotify",
            album = "Hurry Up",
            isPlaying = true,
            canSkipPrevious = true,
            canSkipNext = true,
            albumUri = "spotify:album:alb456",
            contextUri = "spotify:playlist:pl789",
            contextTitle = "Night Drive",
            isPodcast = false,
        )
        val musicTarget = CarMediaHub.resolveJumpTarget(musicSnap)!!
        assertEquals("Album", musicTarget.label)
        assertEquals("${SpotifyWebApi.PREFIX_ALBUM}alb456", musicTarget.webNodeId)

        val ctxTarget = CarMediaHub.resolveContextTarget(musicSnap)!!
        assertEquals("Night Drive", ctxTarget.title)
        assertEquals("${SpotifyWebApi.PREFIX_PLAYLIST}pl789", ctxTarget.webNodeId)

        val nonSpotify = musicSnap.copy(packageName = "org.videolan.vlc")
        assertNull(CarMediaHub.resolveJumpTarget(nonSpotify))

        assertEquals(CarMediaHub.RepeatMode.ALL, CarMediaHub.nextRepeatMode(CarMediaHub.RepeatMode.OFF))
        assertEquals(CarMediaHub.RepeatMode.ONE, CarMediaHub.nextRepeatMode(CarMediaHub.RepeatMode.ALL))
        assertEquals(CarMediaHub.RepeatMode.OFF, CarMediaHub.nextRepeatMode(CarMediaHub.RepeatMode.ONE))

        assertEquals("1x", CarMediaHub.formatPlaybackSpeed(1.0f))
        assertEquals("1.2x", CarMediaHub.formatPlaybackSpeed(1.2f))
        assertEquals("1.5x", CarMediaHub.formatPlaybackSpeed(1.5f))
        assertEquals("2x", CarMediaHub.formatPlaybackSpeed(2.0f))

        val s12 = SpotifyRemoteBridge.nextPodcastSpeed(1.0f)
        assertEquals(1.2f, SpotifyRemoteBridge.speedToFloat(s12), 0.01f)
        val s15 = SpotifyRemoteBridge.nextPodcastSpeed(1.2f)
        assertEquals(1.5f, SpotifyRemoteBridge.speedToFloat(s15), 0.01f)
    }

    @Test
    fun classifiesAndFiltersSpotifySearchItems() {
        val items = listOf(
            CarMediaHub.BrowseItem("spotify:track:t1", "Instant Crush", "Song • Daft Punk", false, true, canQueue = true),
            CarMediaHub.BrowseItem("web:album:a1", "Random Access Memories", "Album • Daft Punk", true, true),
            CarMediaHub.BrowseItem("web:playlist:p1", "This Is Daft Punk", "Playlist • Spotify", true, true),
            CarMediaHub.BrowseItem("web:show:s1", "Electronic Pioneers", "Podcast • Synth FM", true, true),
            CarMediaHub.BrowseItem("spotify:episode:e1", "The Discovery Era", "Episode • 42 min", false, true, canQueue = true),
        )
        assertEquals(com.carclock.auto.ui.CieloSpotifySearchFilter.SONGS, com.carclock.auto.ui.classifySpotifySearchItem(items[0]))
        assertEquals(com.carclock.auto.ui.CieloSpotifySearchFilter.ALBUMS, com.carclock.auto.ui.classifySpotifySearchItem(items[1]))
        assertEquals(com.carclock.auto.ui.CieloSpotifySearchFilter.PLAYLISTS, com.carclock.auto.ui.classifySpotifySearchItem(items[2]))
        assertEquals(com.carclock.auto.ui.CieloSpotifySearchFilter.PODCASTS, com.carclock.auto.ui.classifySpotifySearchItem(items[3]))
        assertEquals(com.carclock.auto.ui.CieloSpotifySearchFilter.PODCASTS, com.carclock.auto.ui.classifySpotifySearchItem(items[4]))

        assertEquals(5, com.carclock.auto.ui.filterSpotifySearchItems(items, com.carclock.auto.ui.CieloSpotifySearchFilter.ALL).size)
        assertEquals(1, com.carclock.auto.ui.filterSpotifySearchItems(items, com.carclock.auto.ui.CieloSpotifySearchFilter.SONGS).size)
        assertEquals(2, com.carclock.auto.ui.filterSpotifySearchItems(items, com.carclock.auto.ui.CieloSpotifySearchFilter.PODCASTS).size)
        assertEquals(1, com.carclock.auto.ui.filterSpotifySearchItems(items, com.carclock.auto.ui.CieloSpotifySearchFilter.ALBUMS).size)
        assertEquals(1, com.carclock.auto.ui.filterSpotifySearchItems(items, com.carclock.auto.ui.CieloSpotifySearchFilter.PLAYLISTS).size)
    }

    @Test
    fun recordsAndDeduplicatesPhoneKeyboardHistory() {
        var hist = emptyList<String>()
        hist = com.carclock.auto.ui.PhoneKeyboardHistory.record(hist, "  Daft Punk  ", maxItems = 3)
        hist = com.carclock.auto.ui.PhoneKeyboardHistory.record(hist, "M83", maxItems = 3)
        hist = com.carclock.auto.ui.PhoneKeyboardHistory.record(hist, "Waveform", maxItems = 3)
        assertEquals(listOf("Waveform", "M83", "Daft Punk"), hist)

        // Case-insensitive dedup promotes query back to the front without duplicating
        hist = com.carclock.auto.ui.PhoneKeyboardHistory.record(hist, "daft punk", maxItems = 3)
        assertEquals(listOf("daft punk", "Waveform", "M83"), hist)

        // New query evicts oldest beyond maxItems; blank queries are ignored
        hist = com.carclock.auto.ui.PhoneKeyboardHistory.record(hist, "Kavinsky", maxItems = 3)
        assertEquals(listOf("Kavinsky", "daft punk", "Waveform"), hist)
        assertEquals(hist, com.carclock.auto.ui.PhoneKeyboardHistory.record(hist, "   ", maxItems = 3))
    }

    @Test
    fun mediaPlaybackNeverLaunchesSpotifyUiActivity() {
        val webApiSrc = java.io.File("src/main/java/com/carclock/auto/media/SpotifyWebApi.kt").readText()
        val hubSrc = java.io.File("src/main/java/com/carclock/auto/media/CarMediaHub.kt").readText()

        assertFalse(
            "SpotifyWebApi must never call launchSpotifyUriFallback to open the Spotify app UI",
            webApiSrc.contains("launchSpotifyUriFallback"),
        )
        assertFalse(
            "SpotifyWebApi must never start Spotify Activity via ACTION_VIEW with SPOTIFY_PACKAGE",
            webApiSrc.contains("setPackage(SpotifyAppRemoteConfig.SPOTIFY_PACKAGE)"),
        )
        assertFalse(
            "CarMediaHub must never launch external media app UIs via startActivity during playback/search",
            hubSrc.contains("startActivity("),
        )
        assertTrue(
            "SpotifyWebApi should use silent background App Remote connect (showAuthView=false) when Connect returns 404",
            webApiSrc.contains("connectAndPlayUriSilently("),
        )
        assertTrue(
            "SpotifyWebApi should wake Spotify silently in background instead of launching its Activity",
            webApiSrc.contains("wakeSpotifyServiceInBackground("),
        )
    }
}
