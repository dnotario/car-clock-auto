package com.carclock.auto

import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.graphics.Canvas
import android.graphics.LinearGradient
import android.graphics.Paint
import android.graphics.Shader
import androidx.activity.ComponentActivity
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.material3.MaterialTheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.ImageBitmap
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.test.junit4.createAndroidComposeRule
import androidx.compose.ui.unit.dp
import com.carclock.auto.media.CarMediaHub
import com.carclock.auto.media.MediaAppDiscovery
import com.carclock.auto.messaging.CarMessageStore.ChannelType
import com.carclock.auto.messaging.CarMessageStore.ConversationThread
import com.carclock.auto.messaging.CarMessageStore.MessageLine
import com.carclock.auto.speech.CarVoiceAssistant
import com.carclock.auto.speech.GeminiNanoSpeechEngine
import com.carclock.auto.ui.CieloAssistantVoiceBar
import com.carclock.auto.ui.CieloDeckCard
import com.carclock.auto.ui.CieloEdgeVoiceBar
import com.carclock.auto.ui.CieloFloatingRail
import com.carclock.auto.ui.CieloMediaWindow
import com.carclock.auto.ui.CieloMessageHeadsUpBanner
import com.carclock.auto.ui.CieloMessagingWindow
import com.carclock.auto.ui.CieloOverlayWindow
import com.carclock.auto.ui.CieloSpotifyVoicePhase
import com.carclock.auto.ui.CieloSwipeableCardDeck
import com.carclock.auto.ui.CieloVoiceReplyPhase
import com.carclock.auto.ui.CieloWideDashboardColumn
import com.carclock.auto.ui.NavVoicePhase
import com.carclock.auto.ui.cieloTokens
import com.carclock.auto.ui.extractArtworkSeedColor
import org.junit.Assert.assertTrue
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.Shadows
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode
import java.io.File
import java.io.FileOutputStream

/**
 * Headless JVM Robolectric Native-Graphics Compose screenshot test that renders the real
 * Jetpack Compose Cielo UI composables at 1280x720 car head-unit resolution directly over
 * real Drive3D 3D map frames (when `-Dcielo.maps.dir=...` and `-Dcielo.screenshots.dir=...`
 * are provided).
 */
@RunWith(RobolectricTestRunner::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = [35], qualifiers = "w1280dp-h720dp-mdpi")
class CieloScreenshotTest {

    @get:Rule
    val composeRule = createAndroidComposeRule<ComponentActivity>()

    private val mapsDir: File? get() = System.getProperty("cielo.maps.dir")?.let(::File)
    private val outDir: File? get() = System.getProperty("cielo.screenshots.dir")?.let(::File)

    private fun loadMapBg(fileName: String): ImageBitmap? {
        val f = mapsDir?.let { File(it, fileName) } ?: return null
        if (!f.isFile) return null
        return BitmapFactory.decodeFile(f.absolutePath)?.asImageBitmap()
    }

    private fun makeAlbumArt(topColor: Int, bottomColor: Int, accentColor: Int): ImageBitmap {
        val bmp = Bitmap.createBitmap(128, 128, Bitmap.Config.ARGB_8888)
        val c = Canvas(bmp)
        val p = Paint(Paint.ANTI_ALIAS_FLAG)
        p.shader = LinearGradient(0f, 0f, 128f, 128f, topColor, bottomColor, Shader.TileMode.CLAMP)
        c.drawRect(0f, 0f, 128f, 128f, p)
        p.shader = null
        p.color = accentColor
        c.drawCircle(86f, 44f, 34f, p)
        p.color = 0x55FFFFFF
        c.drawCircle(44f, 88f, 24f, p)
        return bmp.asImageBitmap()
    }

    private fun sampleData(): Triple<List<CarMediaHub.PlaybackSnapshot>, List<ConversationThread>, GeminiNanoSpeechEngine.EngineStatus> {
        val now = System.currentTimeMillis()
        val art1 = makeAlbumArt(0xFF1D4ED8.toInt(), 0xFF0F172A.toInt(), 0xFF38BDF8.toInt())
        val art2 = makeAlbumArt(0xFF9333EA.toInt(), 0xFF311042.toInt(), 0xFFF472B6.toInt())

        val spotifySnap = CarMediaHub.PlaybackSnapshot(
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
            isSaved = true,
            isShuffling = true,
            repeatMode = CarMediaHub.RepeatMode.ALL,
            trackUri = "spotify:track:1eyzqe2QqGZUmfcPZtrIyt",
            albumUri = "spotify:album:6R0ynY7ELXiVWqbvJZvzer",
            contextUri = "spotify:playlist:37i9dQZF1DXdLEN7aqioXM",
            contextTitle = "Night Drive Synthwave",
            artwork = art1,
            durationMs = 244_000L,
            positionMs = 112_000L,
        )
        val podcastSnap = CarMediaHub.PlaybackSnapshot(
            packageName = "au.com.shiftyjelly.pocketcasts",
            appLabel = "Pocket Casts",
            title = "Designing Car Interfaces",
            subtitle = "Waveform • Pocket Casts",
            artist = "Waveform",
            isPlaying = false,
            canSkipPrevious = true,
            canSkipNext = true,
            artwork = art2,
            durationMs = 2_400_000L,
            positionMs = 780_000L,
        )

        val threads = listOf(
            ConversationThread(
                key = "wa-maya",
                packageName = "com.whatsapp",
                appLabel = "WhatsApp",
                channel = ChannelType.WHATSAPP,
                title = "Maya Lin",
                isGroup = false,
                messages = listOf(
                    MessageLine("Maya Lin", "Hey! Are we still meeting near Coit Tower?", now - 180_000L, fromUser = false),
                    MessageLine("You", "Yep, just left downtown!", now - 90_000L, fromUser = true),
                    MessageLine("Maya Lin", "Awesome — grab a spot on Kearny St, parking is open right now!", now - 15_000L, fromUser = false),
                ),
                lastTimeMs = now - 15_000L,
                canReply = true,
                canMarkRead = true,
            ),
            ConversationThread(
                key = "sms-alex",
                packageName = "com.google.android.apps.messaging",
                appLabel = "Messages",
                channel = ChannelType.SMS,
                title = "Alex Rivera",
                isGroup = false,
                messages = listOf(
                    MessageLine("Alex Rivera", "Let me know when you're 5 minutes out.", now - 420_000L, fromUser = false),
                ),
                lastTimeMs = now - 420_000L,
                canReply = true,
                canMarkRead = true,
            ),
        )
        val speech = GeminiNanoSpeechEngine.EngineStatus(
            phase = GeminiNanoSpeechEngine.EnginePhase.READY,
            speechMode = GeminiNanoSpeechEngine.SpeechMode.ADVANCED,
            detail = "Gemini Nano Ready",
        )
        return Triple(listOf(spotifySnap, podcastSnap), threads, speech)
    }

    private fun captureScene(fileName: String, content: @Composable () -> Unit) {
        composeRule.mainClock.autoAdvance = false
        composeRule.setContent {
            MaterialTheme {
                Box(modifier = Modifier.fillMaxSize()) {
                    content()
                }
            }
        }
        repeat(6) {
            composeRule.mainClock.advanceTimeByFrame()
            Shadows.shadowOf(composeRule.activity.mainLooper).idle()
        }
        composeRule.mainClock.advanceTimeBy(360L)
        Shadows.shadowOf(composeRule.activity.mainLooper).idle()

        val rootView = composeRule.activity.window.decorView.findViewById<android.view.View>(android.R.id.content)
        val w = if (rootView.width > 0) rootView.width else 1280
        val h = if (rootView.height > 0) rootView.height else 720
        val bitmap = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888)
        val canvas = Canvas(bitmap)
        rootView.draw(canvas)

        assertTrue("Captured bitmap should be non-empty", bitmap.width > 0 && bitmap.height > 0)
        outDir?.let { dir ->
            dir.mkdirs()
            val outFile = File(dir, fileName)
            FileOutputStream(outFile).use { fos ->
                bitmap.compress(Bitmap.CompressFormat.PNG, 100, fos)
            }
        }
    }

    @Test
    fun renderCielo1NightDashboardMedia() {
        val (sessions, threads, speech) = sampleData()
        val nowPlaying = sessions.first()
        val tokens = cieloTokens(nightMode = true, artworkSeed = extractArtworkSeedColor(nowPlaying.artwork))
        val mapBg = loadMapBg("map_night_deck.png")

        captureScene("cielo_1_night_dashboard_media.png") {
            SceneFrame(mapBg = mapBg, fallbackBg = Color(0xFF0A101E)) {
                CieloFloatingRail(
                    vertical = true,
                    openWindow = CieloOverlayWindow.NONE,
                    deckVisible = true,
                    isPlaying = true,
                    unreadCount = threads.size,
                    voiceListening = false,
                    voiceModeIsReply = false,
                    tokens = tokens,
                    compact = false,
                    onMapsClick = {},
                    onMediaClick = {},
                    onMessagesClick = {},
                    onVoiceClick = {},
                    modifier = Modifier
                        .align(Alignment.CenterStart)
                        .padding(start = 14.dp)
                        .width(88.dp),
                )

                CieloWideDashboardColumn(
                    nowPlaying = nowPlaying,
                    activeSessions = sessions,
                    mediaActionStatus = null,
                    threads = threads,
                    speakingThreadKey = null,
                    listenerEnabled = true,
                    speechStatus = speech,
                    tokens = tokens,
                    compact = false,
                    onHideColumn = {},
                    onOpenMediaWindow = {},
                    onOpenMessagingWindow = {},
                    onToggleReadThread = {},
                    onVoiceReplyThread = {},
                    onMarkRead = {},
                    onOpenJumpTarget = {},
                    onOpenContextTarget = {},
                    onOpenQueue = {},
                    modifier = Modifier
                        .align(Alignment.CenterEnd)
                        .padding(top = 14.dp, bottom = 14.dp, end = 14.dp)
                        .width(436.dp)
                        .fillMaxHeight(),
                )
            }
        }
    }

    @Test
    fun renderCielo2DayLightModeHeadsUpAndMessagesCard() {
        val (sessions, threads, speech) = sampleData()
        val nowPlaying = sessions.first()
        val tokens = cieloTokens(nightMode = false, artworkSeed = extractArtworkSeedColor(nowPlaying.artwork))
        val mapBg = loadMapBg("map_day_deck.png")

        captureScene("cielo_2_day_light_mode_headsup.png") {
            SceneFrame(mapBg = mapBg, fallbackBg = Color(0xFFE5EDF5)) {
                CieloMessageHeadsUpBanner(
                    thread = threads.first(),
                    isSpeakingThisThread = true,
                    autoDismissDurationMs = 8_500L,
                    tokens = tokens,
                    compact = false,
                    onToggleListen = {},
                    onVoiceReply = {},
                    onOpenThread = {},
                    onDismiss = {},
                    modifier = Modifier
                        .align(Alignment.TopCenter)
                        .padding(top = 14.dp, start = 120.dp, end = 464.dp),
                )

                CieloFloatingRail(
                    vertical = true,
                    openWindow = CieloOverlayWindow.NONE,
                    deckVisible = true,
                    isPlaying = true,
                    unreadCount = threads.size,
                    voiceListening = false,
                    voiceModeIsReply = true,
                    tokens = tokens,
                    compact = false,
                    onMapsClick = {},
                    onMediaClick = {},
                    onMessagesClick = {},
                    onVoiceClick = {},
                    modifier = Modifier
                        .align(Alignment.CenterStart)
                        .padding(start = 14.dp)
                        .width(88.dp),
                )

                CieloWideDashboardColumn(
                    nowPlaying = nowPlaying,
                    activeSessions = sessions,
                    mediaActionStatus = null,
                    threads = threads,
                    speakingThreadKey = threads.first().key,
                    listenerEnabled = true,
                    speechStatus = speech,
                    tokens = tokens,
                    compact = false,
                    onHideColumn = {},
                    onOpenMediaWindow = {},
                    onOpenMessagingWindow = {},
                    onToggleReadThread = {},
                    onVoiceReplyThread = {},
                    onMarkRead = {},
                    onOpenJumpTarget = {},
                    onOpenContextTarget = {},
                    onOpenQueue = {},
                    modifier = Modifier
                        .align(Alignment.CenterEnd)
                        .padding(top = 14.dp, bottom = 14.dp, end = 14.dp)
                        .width(436.dp)
                        .fillMaxHeight(),
                )
            }
        }
    }

    @Test
    fun renderCielo3NightOverlappingMediaWindowAndEdgeVoiceBar() {
        val (sessions, threads, _) = sampleData()
        val nowPlaying = sessions.first()
        val tokens = cieloTokens(nightMode = true, artworkSeed = extractArtworkSeedColor(nowPlaying.artwork))
        val mapBg = loadMapBg("map_night_window.png")

        val spotifyApp = MediaAppDiscovery.MediaAppEntry(
            packageName = "com.spotify.music",
            label = "Spotify",
            hasActiveSession = true,
            isPlaying = true,
            isCarMedia = true,
        )
        val browserState = CarMediaHub.BrowserState(
            app = spotifyApp,
            stack = listOf(CarMediaHub.BrowseNode("root", "Your Library")),
            items = listOf(
                CarMediaHub.BrowseItem("web:playlist:pl1", "Night Drive Synthwave", "Playlist • 42 tracks", isBrowsable = true, isPlayable = true, icon = nowPlaying.artwork),
                CarMediaHub.BrowseItem("spotify:track:1eyzqe2QqGZUmfcPZtrIyt", "Midnight City", "M83 • Hurry Up, We're Dreaming", isBrowsable = false, isPlayable = true, icon = nowPlaying.artwork, canQueue = true),
                CarMediaHub.BrowseItem("spotify:track:nightcall", "Nightcall", "Kavinsky • OutRun", isBrowsable = false, isPlayable = true, canQueue = true),
                CarMediaHub.BrowseItem("web:album:alb2", "Pacific Coast Highway", "Album • 12 tracks", isBrowsable = true, isPlayable = true),
            ),
        )

        captureScene("cielo_3_night_media_window.png") {
            SceneFrame(mapBg = mapBg, fallbackBg = Color(0xFF0A101E)) {
                CieloFloatingRail(
                    vertical = true,
                    openWindow = CieloOverlayWindow.MEDIA,
                    deckVisible = true,
                    isPlaying = true,
                    unreadCount = threads.size,
                    voiceListening = true,
                    voiceModeIsReply = false,
                    tokens = tokens,
                    compact = false,
                    onMapsClick = {},
                    onMediaClick = {},
                    onMessagesClick = {},
                    onVoiceClick = {},
                    modifier = Modifier
                        .align(Alignment.CenterStart)
                        .padding(start = 14.dp)
                        .width(88.dp),
                )

                CieloMediaWindow(
                    apps = listOf(spotifyApp),
                    nowPlaying = nowPlaying,
                    activeSessions = sessions,
                    browserState = browserState,
                    sessionAccessGranted = true,
                    spotifyConfigured = true,
                    actionStatus = null,
                    isWideLayout = true,
                    tokens = tokens,
                    compact = false,
                    onRefresh = {},
                    onSelectApp = {},
                    onSelectSession = {},
                    onOpenFolder = {},
                    onPlayItem = {},
                    onNavigateUp = {},
                    onCloseWindow = {},
                    onStartVoiceSearch = {},
                    onOpenKeyboardSearch = {},
                    onOpenQueue = {},
                    onOpenJumpTarget = {},
                    modifier = Modifier
                        .align(Alignment.CenterEnd)
                        .padding(top = 14.dp, bottom = 14.dp, end = 14.dp)
                        .width(590.dp)
                        .fillMaxHeight(),
                )

                Box(
                    modifier = Modifier
                        .align(Alignment.BottomStart)
                        .padding(start = 120.dp, bottom = 14.dp, end = 618.dp),
                ) {
                    CieloEdgeVoiceBar(
                        phase = NavVoicePhase.Streaming(
                            sourceLabel = "Car Mic",
                            modeLabel = "Gemini Nano",
                            liveText = "Navigate to Golden Gate Bridge",
                        ),
                        micLevel = 0.72f,
                        tokens = tokens,
                        compact = false,
                        onFinishEarly = {},
                        onCancel = {},
                    )
                }
            }
        }
    }

    @Test
    fun renderCielo4DayDrivingMessagingWindowWithNanoDraft() {
        val (sessions, threads, speech) = sampleData()
        val tokens = cieloTokens(nightMode = false, artworkSeed = null)
        val mapBg = loadMapBg("map_day_window.png")

        captureScene("cielo_4_day_messaging_driving.png") {
            SceneFrame(mapBg = mapBg, fallbackBg = Color(0xFFE5EDF5)) {
                CieloFloatingRail(
                    vertical = true,
                    openWindow = CieloOverlayWindow.MESSAGING,
                    deckVisible = true,
                    isPlaying = sessions.first().isPlaying,
                    unreadCount = threads.size,
                    voiceListening = false,
                    voiceModeIsReply = true,
                    tokens = tokens,
                    compact = false,
                    onMapsClick = {},
                    onMediaClick = {},
                    onMessagesClick = {},
                    onVoiceClick = {},
                    modifier = Modifier
                        .align(Alignment.CenterStart)
                        .padding(start = 14.dp)
                        .width(88.dp),
                )

                CieloMessagingWindow(
                    threads = threads,
                    channelFilter = null,
                    openThread = threads.first(),
                    speakingThreadKey = null,
                    drivingRestricted = true,
                    isWideLayout = true,
                    listenerEnabled = true,
                    speechStatus = speech,
                    voiceReplyPhase = CieloVoiceReplyPhase.DraftReady(
                        threadKey = threads.first().key,
                        threadTitle = threads.first().title,
                        text = "On my way, should be there in 6 minutes!",
                        cleanedByNano = true,
                    ),
                    micLevel = 0f,
                    feedbackBanner = null,
                    tokens = tokens,
                    compact = false,
                    onSelectFilter = {},
                    onOpenThread = {},
                    onBackToInbox = {},
                    onToggleReadThread = {},
                    onMarkRead = {},
                    onStartVoiceReply = {},
                    onFinishVoiceReply = {},
                    onCancelVoiceReply = {},
                    onSendReply = { _, _ -> },
                    onCloseWindow = {},
                    modifier = Modifier
                        .align(Alignment.CenterEnd)
                        .padding(top = 14.dp, bottom = 14.dp, end = 14.dp)
                        .width(590.dp)
                        .fillMaxHeight(),
                )
            }
        }
    }

    @Test
    fun renderCielo5SettingsWindow() {
        val (sessions, threads, _) = sampleData()
        val tokens = cieloTokens(nightMode = true, artworkSeed = extractArtworkSeedColor(sessions.first().artwork))
        val mapBg = loadMapBg("map_night_settings.png") ?: loadMapBg("map_night_window.png")

        captureScene("cielo_5_settings_window.png") {
            SceneFrame(mapBg = mapBg, fallbackBg = Color(0xFF0A101E)) {
                CieloFloatingRail(
                    vertical = true,
                    openWindow = CieloOverlayWindow.SETTINGS,
                    deckVisible = true,
                    isPlaying = true,
                    unreadCount = threads.size,
                    voiceListening = false,
                    voiceModeIsReply = false,
                    tokens = tokens,
                    compact = false,
                    onMapsClick = {},
                    onMediaClick = {},
                    onMessagesClick = {},
                    onVoiceClick = {},
                    onSettingsClick = {},
                    modifier = Modifier
                        .align(Alignment.CenterStart)
                        .padding(start = 14.dp)
                        .width(88.dp),
                )

                com.carclock.auto.ui.CieloSettingsWindow(
                    carState = com.carclock.auto.car.CarUiState(
                        headUnitName = "Honda Civic",
                        drivingRestricted = false,
                        nightMode = true,
                        speedKmh = 0,
                        videoInfo = "1280x720 60fps",
                    ),
                    themeOverride = com.carclock.auto.ui.CieloThemeOverride.AUTO,
                    audioStatus = "Streaming 48000 Hz stereo",
                    audioCaptureAuthorized = true,
                    gpsFix = com.carclock.auto.nav.CarGpsFix(
                        lat = 37.7749,
                        lon = -122.4194,
                        headingDeg = 90.0,
                        speedMps = 0.0,
                        accuracyM = 5.0f,
                        source = com.carclock.auto.nav.CarGpsFix.Source.CAR_HEAD_UNIT,
                    ),
                    webApps = emptyList(),
                    tokens = tokens,
                    compact = false,
                    isWideLayout = true,
                    spotifyStatusText = "Web API signed in • App Remote connected",
                    spotifyConnected = true,
                    onOpenMediaWindow = {},
                    onRefreshMedia = {},
                    onSelectTheme = {},
                    onExitToCar = {},
                    onTestCarAudio = {},
                    onRequestAudioCapture = {},
                    onRecenterGps = {},
                    onOpenWebApp = {},
                    onCloseWindow = {},
                    modifier = Modifier
                        .align(Alignment.CenterEnd)
                        .padding(top = 14.dp, bottom = 14.dp, end = 14.dp)
                        .width(590.dp)
                        .fillMaxHeight(),
                )
            }
        }
    }

    @Test
    @Config(sdk = [35], qualifiers = "w987dp-h1024dp-mdpi")
    fun renderCielo6SquareFoldableMessaging() {
        val (sessions, threads, speech) = sampleData()
        val tokens = cieloTokens(nightMode = true, artworkSeed = null)
        val mapBg = loadMapBg("map_square_foldable_window.png")

        captureScene("cielo_6_square_foldable_messaging.png") {
            SceneFrame(mapBg = mapBg, fallbackBg = Color(0xFF0A101E)) {
                CieloFloatingRail(
                    vertical = true,
                    openWindow = CieloOverlayWindow.MESSAGING,
                    deckVisible = true,
                    isPlaying = sessions.first().isPlaying,
                    unreadCount = threads.size,
                    voiceListening = false,
                    voiceModeIsReply = true,
                    tokens = tokens,
                    compact = true,
                    onMapsClick = {},
                    onMediaClick = {},
                    onMessagesClick = {},
                    onVoiceClick = {},
                    onSettingsClick = {},
                    modifier = Modifier
                        .align(Alignment.CenterStart)
                        .padding(start = 14.dp)
                        .width(76.dp),
                )

                CieloMessagingWindow(
                    threads = threads,
                    channelFilter = null,
                    openThread = null,
                    speakingThreadKey = null,
                    drivingRestricted = false,
                    isWideLayout = true,
                    listenerEnabled = true,
                    speechStatus = speech,
                    voiceReplyPhase = CieloVoiceReplyPhase.Idle,
                    micLevel = 0f,
                    feedbackBanner = null,
                    tokens = tokens,
                    compact = true,
                    onSelectFilter = {},
                    onOpenThread = {},
                    onBackToInbox = {},
                    onToggleReadThread = {},
                    onMarkRead = {},
                    onStartVoiceReply = {},
                    onFinishVoiceReply = {},
                    onCancelVoiceReply = {},
                    onSendReply = { _, _ -> },
                    onCloseWindow = {},
                    modifier = Modifier
                        .align(Alignment.CenterEnd)
                        .padding(top = 14.dp, bottom = 14.dp, end = 14.dp)
                        .width(450.dp)
                        .fillMaxHeight(),
                )
            }
        }
    }

    @Test
    fun renderCielo7PhoneCameraCutoutSafeInsets() {
        val (sessions, threads, speech) = sampleData()
        val nowPlaying = sessions.first()
        val tokens = cieloTokens(nightMode = true, artworkSeed = extractArtworkSeedColor(nowPlaying.artwork))
        val mapBg = loadMapBg("map_phone_cutout.png")

        captureScene("cielo_7_phone_camera_cutout.png") {
            SceneFrame(mapBg = mapBg, fallbackBg = Color(0xFF0A101E)) {
                // Simulated physical phone camera punch-hole inside the 56dp left display cutout zone
                Box(
                    modifier = Modifier
                        .align(Alignment.CenterStart)
                        .padding(start = 14.dp)
                        .size(28.dp)
                        .background(Color.Black, androidx.compose.foundation.shape.CircleShape),
                )

                // Safe-inset padded UI container (56dp left cutout honored — zero UI enters cutout zone)
                Box(
                    modifier = Modifier
                        .fillMaxSize()
                        .padding(
                            androidx.compose.foundation.layout.PaddingValues.Absolute(
                                left = 56.dp,
                            ),
                        ),
                ) {
                    CieloFloatingRail(
                        vertical = true,
                        openWindow = CieloOverlayWindow.NONE,
                        deckVisible = true,
                        isPlaying = true,
                        unreadCount = threads.size,
                        voiceListening = false,
                        voiceModeIsReply = false,
                        tokens = tokens,
                        compact = false,
                        onMapsClick = {},
                        onMediaClick = {},
                        onMessagesClick = {},
                        onVoiceClick = {},
                        modifier = Modifier
                            .align(Alignment.CenterStart)
                            .padding(start = 14.dp)
                            .width(88.dp),
                    )

                    CieloWideDashboardColumn(
                        nowPlaying = nowPlaying,
                        activeSessions = sessions,
                        mediaActionStatus = null,
                        threads = threads,
                        speakingThreadKey = null,
                        listenerEnabled = true,
                        speechStatus = speech,
                        tokens = tokens,
                        compact = false,
                        onHideColumn = {},
                        onOpenMediaWindow = {},
                        onOpenMessagingWindow = {},
                        onToggleReadThread = {},
                        onVoiceReplyThread = {},
                        onMarkRead = {},
                        modifier = Modifier
                            .align(Alignment.CenterEnd)
                            .padding(top = 14.dp, bottom = 14.dp, end = 14.dp)
                            .width(418.dp)
                            .fillMaxHeight(),
                    )
                }
            }
        }
    }

    @Test
    fun renderCielo8ExploreMode() {
        val (sessions, threads, speech) = sampleData()
        val nowPlaying = sessions.first()
        val tokens = cieloTokens(nightMode = true, artworkSeed = extractArtworkSeedColor(nowPlaying.artwork))
        val mapBg = loadMapBg("map_night_explore.png")

        captureScene("cielo_8_explore_mode.png") {
            SceneFrame(mapBg = mapBg, fallbackBg = Color(0xFF0A101E)) {
                CieloFloatingRail(
                    vertical = true,
                    openWindow = CieloOverlayWindow.NONE,
                    deckVisible = true,
                    isPlaying = true,
                    unreadCount = threads.size,
                    voiceListening = false,
                    voiceModeIsReply = false,
                    tokens = tokens,
                    compact = false,
                    onMapsClick = {},
                    onMediaClick = {},
                    onMessagesClick = {},
                    onVoiceClick = {},
                    modifier = Modifier
                        .align(Alignment.CenterStart)
                        .padding(start = 14.dp)
                        .width(88.dp),
                )

                CieloWideDashboardColumn(
                    nowPlaying = nowPlaying,
                    activeSessions = sessions,
                    mediaActionStatus = null,
                    threads = threads,
                    speakingThreadKey = null,
                    listenerEnabled = true,
                    speechStatus = speech,
                    tokens = tokens,
                    compact = false,
                    onHideColumn = {},
                    onOpenMediaWindow = {},
                    onOpenMessagingWindow = {},
                    onToggleReadThread = {},
                    onVoiceReplyThread = {},
                    onMarkRead = {},
                    modifier = Modifier
                        .align(Alignment.CenterEnd)
                        .padding(top = 14.dp, bottom = 14.dp, end = 14.dp)
                        .width(436.dp)
                        .fillMaxHeight(),
                )
            }
        }
    }

    @Test
    fun renderCielo9RoutePreviewMode() {
        val (sessions, threads, speech) = sampleData()
        val nowPlaying = sessions.first()
        val tokens = cieloTokens(nightMode = false, artworkSeed = extractArtworkSeedColor(nowPlaying.artwork))
        val mapBg = loadMapBg("map_day_preview.png")

        captureScene("cielo_9_route_preview.png") {
            SceneFrame(mapBg = mapBg, fallbackBg = Color(0xFFE6ECF5)) {
                CieloFloatingRail(
                    vertical = true,
                    openWindow = CieloOverlayWindow.NONE,
                    deckVisible = true,
                    isPlaying = true,
                    unreadCount = threads.size,
                    voiceListening = false,
                    voiceModeIsReply = false,
                    tokens = tokens,
                    compact = false,
                    onMapsClick = {},
                    onMediaClick = {},
                    onMessagesClick = {},
                    onVoiceClick = {},
                    modifier = Modifier
                        .align(Alignment.CenterStart)
                        .padding(start = 14.dp)
                        .width(88.dp),
                )

                CieloWideDashboardColumn(
                    nowPlaying = nowPlaying,
                    activeSessions = sessions,
                    mediaActionStatus = null,
                    threads = threads,
                    speakingThreadKey = null,
                    listenerEnabled = true,
                    speechStatus = speech,
                    tokens = tokens,
                    compact = false,
                    onHideColumn = {},
                    onOpenMediaWindow = {},
                    onOpenMessagingWindow = {},
                    onToggleReadThread = {},
                    onVoiceReplyThread = {},
                    onMarkRead = {},
                    modifier = Modifier
                        .align(Alignment.CenterEnd)
                        .padding(top = 14.dp, bottom = 14.dp, end = 14.dp)
                        .width(436.dp)
                        .fillMaxHeight(),
                )
            }
        }
    }

    @Test
    fun renderCielo10NightPodcastCard() {
        val (_, threads, speech) = sampleData()
        val podArt = makeAlbumArt(0xFF7C3AED.toInt(), 0xFF1E1B4B.toInt(), 0xFFF59E0B.toInt())
        val spotifyPodcast = CarMediaHub.PlaybackSnapshot(
            packageName = "com.spotify.music",
            appLabel = "Spotify",
            title = "Designing Car Interfaces for 65 MPH",
            subtitle = "Waveform • Spotify",
            artist = "Waveform",
            album = "Waveform: The MKBHD Podcast",
            isPlaying = true,
            canSkipPrevious = true,
            canSkipNext = true,
            canSeek = true,
            isPodcast = true,
            canSave = true,
            isSaved = true,
            playbackSpeed = 1.5f,
            trackUri = "spotify:episode:ep123",
            albumUri = "spotify:show:show99",
            contextUri = "spotify:show:show99",
            contextTitle = "Waveform: The MKBHD Podcast",
            artwork = podArt,
            durationMs = 3_420_000L,
            positionMs = 1_140_000L,
        )
        val tokens = cieloTokens(nightMode = true, artworkSeed = extractArtworkSeedColor(podArt))
        val mapBg = loadMapBg("map_night_deck.png")

        captureScene("cielo_10_night_podcast_card.png") {
            SceneFrame(mapBg = mapBg, fallbackBg = Color(0xFF0A101E)) {
                CieloFloatingRail(
                    vertical = true,
                    openWindow = CieloOverlayWindow.NONE,
                    deckVisible = true,
                    isPlaying = true,
                    unreadCount = threads.size,
                    voiceListening = false,
                    voiceModeIsReply = false,
                    tokens = tokens,
                    compact = false,
                    onMapsClick = {},
                    onMediaClick = {},
                    onMessagesClick = {},
                    onVoiceClick = {},
                    modifier = Modifier
                        .align(Alignment.CenterStart)
                        .padding(start = 14.dp)
                        .width(88.dp),
                )

                CieloWideDashboardColumn(
                    nowPlaying = spotifyPodcast,
                    activeSessions = listOf(spotifyPodcast),
                    mediaActionStatus = null,
                    threads = threads,
                    speakingThreadKey = null,
                    listenerEnabled = true,
                    speechStatus = speech,
                    tokens = tokens,
                    compact = false,
                    onHideColumn = {},
                    onOpenMediaWindow = {},
                    onOpenMessagingWindow = {},
                    onToggleReadThread = {},
                    onVoiceReplyThread = {},
                    onMarkRead = {},
                    onOpenJumpTarget = {},
                    onOpenContextTarget = {},
                    onOpenQueue = {},
                    modifier = Modifier
                        .align(Alignment.CenterEnd)
                        .padding(top = 14.dp, bottom = 14.dp, end = 14.dp)
                        .width(436.dp)
                        .fillMaxHeight(),
                )
            }
        }
    }

    @Test
    fun renderCielo11NightSpotifyPodcastEpisodesWindow() {
        val (_, threads, _) = sampleData()
        val podArt = makeAlbumArt(0xFF7C3AED.toInt(), 0xFF1E1B4B.toInt(), 0xFFF59E0B.toInt())
        val spotifyPodcast = CarMediaHub.PlaybackSnapshot(
            packageName = "com.spotify.music",
            appLabel = "Spotify",
            title = "Designing Car Interfaces for 65 MPH",
            subtitle = "Waveform • Spotify",
            artist = "Waveform",
            album = "Waveform: The MKBHD Podcast",
            isPlaying = true,
            canSkipPrevious = true,
            canSkipNext = true,
            canSeek = true,
            isPodcast = true,
            canSave = true,
            isSaved = true,
            playbackSpeed = 1.5f,
            trackUri = "spotify:episode:ep123",
            albumUri = "spotify:show:show99",
            artwork = podArt,
            durationMs = 3_420_000L,
            positionMs = 1_140_000L,
        )
        val tokens = cieloTokens(nightMode = true, artworkSeed = extractArtworkSeedColor(podArt))
        val mapBg = loadMapBg("map_night_window.png")
        val spotifyApp = MediaAppDiscovery.MediaAppEntry(
            packageName = "com.spotify.music",
            label = "Spotify",
            hasActiveSession = true,
            isPlaying = true,
            isCarMedia = true,
        )
        val browserState = CarMediaHub.BrowserState(
            app = spotifyApp,
            stack = listOf(
                CarMediaHub.BrowseNode("root", "Your Library"),
                CarMediaHub.BrowseNode("web:show:show99", "Waveform Episodes"),
            ),
            items = listOf(
                CarMediaHub.BrowseItem("spotify:episode:ep123", "Designing Car Interfaces for 65 MPH", "Episode • 57 min • Today", isBrowsable = false, isPlayable = true, icon = podArt, canQueue = true),
                CarMediaHub.BrowseItem("spotify:episode:ep122", "Apple CarPlay Ultra Hands-On", "Episode • 48 min • 3 days ago", isBrowsable = false, isPlayable = true, canQueue = true),
                CarMediaHub.BrowseItem("spotify:episode:ep121", "The Future of EV Infotainment", "Episode • 62 min • Last week", isBrowsable = false, isPlayable = true, canQueue = true),
                CarMediaHub.BrowseItem("spotify:episode:ep120", "Why Physical Buttons Are Coming Back", "Episode • 51 min • 2 weeks ago", isBrowsable = false, isPlayable = true, canQueue = true),
            ),
        )

        captureScene("cielo_11_night_spotify_podcast_episodes.png") {
            SceneFrame(mapBg = mapBg, fallbackBg = Color(0xFF0A101E)) {
                CieloFloatingRail(
                    vertical = true,
                    openWindow = CieloOverlayWindow.MEDIA,
                    deckVisible = true,
                    isPlaying = true,
                    unreadCount = threads.size,
                    voiceListening = false,
                    voiceModeIsReply = false,
                    tokens = tokens,
                    compact = false,
                    onMapsClick = {},
                    onMediaClick = {},
                    onMessagesClick = {},
                    onVoiceClick = {},
                    modifier = Modifier
                        .align(Alignment.CenterStart)
                        .padding(start = 14.dp)
                        .width(88.dp),
                )

                CieloMediaWindow(
                    apps = listOf(spotifyApp),
                    nowPlaying = spotifyPodcast,
                    activeSessions = listOf(spotifyPodcast),
                    browserState = browserState,
                    sessionAccessGranted = true,
                    spotifyConfigured = true,
                    actionStatus = null,
                    isWideLayout = true,
                    tokens = tokens,
                    compact = false,
                    onRefresh = {},
                    onSelectApp = {},
                    onSelectSession = {},
                    onOpenFolder = {},
                    onPlayItem = {},
                    onNavigateUp = {},
                    onCloseWindow = {},
                    onStartVoiceSearch = {},
                    onOpenKeyboardSearch = {},
                    onOpenQueue = {},
                    onOpenJumpTarget = {},
                    modifier = Modifier
                        .align(Alignment.CenterEnd)
                        .padding(top = 14.dp, bottom = 14.dp, end = 14.dp)
                        .width(590.dp)
                        .fillMaxHeight(),
                )
            }
        }
    }

    @Test
    fun renderCielo12DaySpotifyWindowLightMode() {
        val (sessions, threads, _) = sampleData()
        val nowPlaying = sessions.first()
        val tokens = cieloTokens(nightMode = false, artworkSeed = extractArtworkSeedColor(nowPlaying.artwork))
        val mapBg = loadMapBg("map_day_window.png")
        val spotifyApp = MediaAppDiscovery.MediaAppEntry(
            packageName = "com.spotify.music",
            label = "Spotify",
            hasActiveSession = true,
            isPlaying = true,
            isCarMedia = true,
        )
        val browserState = CarMediaHub.BrowserState(
            app = spotifyApp,
            stack = listOf(
                CarMediaHub.BrowseNode("root", "Your Library"),
                CarMediaHub.BrowseNode("web:queue", "Up Next Queue"),
            ),
            items = listOf(
                CarMediaHub.BrowseItem("spotify:track:1eyzqe2QqGZUmfcPZtrIyt", "Midnight City", "Now Playing • M83", isBrowsable = false, isPlayable = true, icon = nowPlaying.artwork, canQueue = true),
                CarMediaHub.BrowseItem("spotify:track:t2", "A Real Hero", "Up Next • College & Electric Youth", isBrowsable = false, isPlayable = true, canQueue = true),
                CarMediaHub.BrowseItem("spotify:track:t3", "Resonance", "Up Next • HOME", isBrowsable = false, isPlayable = true, canQueue = true),
                CarMediaHub.BrowseItem("spotify:track:t4", "Sunset", "Up Next • The Midnight", isBrowsable = false, isPlayable = true, canQueue = true),
            ),
        )

        captureScene("cielo_12_day_spotify_queue_window.png") {
            SceneFrame(mapBg = mapBg, fallbackBg = Color(0xFFE6ECF5)) {
                CieloFloatingRail(
                    vertical = true,
                    openWindow = CieloOverlayWindow.MEDIA,
                    deckVisible = true,
                    isPlaying = true,
                    unreadCount = threads.size,
                    voiceListening = false,
                    voiceModeIsReply = false,
                    tokens = tokens,
                    compact = false,
                    onMapsClick = {},
                    onMediaClick = {},
                    onMessagesClick = {},
                    onVoiceClick = {},
                    modifier = Modifier
                        .align(Alignment.CenterStart)
                        .padding(start = 14.dp)
                        .width(88.dp),
                )

                CieloMediaWindow(
                    apps = listOf(spotifyApp),
                    nowPlaying = nowPlaying,
                    activeSessions = sessions,
                    browserState = browserState,
                    sessionAccessGranted = true,
                    spotifyConfigured = true,
                    actionStatus = null,
                    isWideLayout = true,
                    tokens = tokens,
                    compact = false,
                    onRefresh = {},
                    onSelectApp = {},
                    onSelectSession = {},
                    onOpenFolder = {},
                    onPlayItem = {},
                    onNavigateUp = {},
                    onCloseWindow = {},
                    onStartVoiceSearch = {},
                    onOpenKeyboardSearch = {},
                    onOpenQueue = {},
                    onOpenJumpTarget = {},
                    modifier = Modifier
                        .align(Alignment.CenterEnd)
                        .padding(top = 14.dp, bottom = 14.dp, end = 14.dp)
                        .width(590.dp)
                        .fillMaxHeight(),
                )
            }
        }
    }

    @Test
    fun renderCielo13NightSpotifyVoiceSearch() {
        val (sessions, threads, _) = sampleData()
        val nowPlaying = sessions.first()
        val tokens = cieloTokens(nightMode = true, artworkSeed = extractArtworkSeedColor(nowPlaying.artwork))
        val mapBg = loadMapBg("map_night_window.png")
        val spotifyApp = MediaAppDiscovery.MediaAppEntry(
            packageName = "com.spotify.music",
            label = "Spotify",
            hasActiveSession = true,
            isPlaying = true,
            isCarMedia = true,
        )
        val browserState = CarMediaHub.BrowserState(
            app = spotifyApp,
            stack = listOf(
                CarMediaHub.BrowseNode("root", "Your Library"),
                CarMediaHub.BrowseNode("web:search:daft punk", "Search: daft punk"),
            ),
            items = listOf(
                CarMediaHub.BrowseItem("spotify:track:dp1", "Instant Crush", "Song • Daft Punk, Julian Casablancas", isBrowsable = false, isPlayable = true, canQueue = true),
                CarMediaHub.BrowseItem("web:album:ram", "Random Access Memories", "Album • Daft Punk", isBrowsable = true, isPlayable = true),
                CarMediaHub.BrowseItem("web:show:synth", "Synthwave Classics Podcast", "Podcast • Retro FM", isBrowsable = true, isPlayable = true),
            ),
        )

        captureScene("cielo_13_night_spotify_voice_search.png") {
            SceneFrame(mapBg = mapBg, fallbackBg = Color(0xFF0A101E)) {
                CieloFloatingRail(
                    vertical = true,
                    openWindow = CieloOverlayWindow.MEDIA,
                    deckVisible = true,
                    isPlaying = true,
                    unreadCount = threads.size,
                    voiceListening = true,
                    voiceModeIsReply = false,
                    tokens = tokens,
                    compact = false,
                    onMapsClick = {},
                    onMediaClick = {},
                    onMessagesClick = {},
                    onVoiceClick = {},
                    modifier = Modifier
                        .align(Alignment.CenterStart)
                        .padding(start = 14.dp)
                        .width(88.dp),
                )

                CieloMediaWindow(
                    apps = listOf(spotifyApp),
                    nowPlaying = nowPlaying,
                    activeSessions = sessions,
                    browserState = browserState,
                    sessionAccessGranted = true,
                    spotifyConfigured = true,
                    actionStatus = null,
                    isWideLayout = true,
                    tokens = tokens,
                    compact = false,
                    onRefresh = {},
                    onSelectApp = {},
                    onSelectSession = {},
                    onOpenFolder = {},
                    onPlayItem = {},
                    onNavigateUp = {},
                    onCloseWindow = {},
                    spotifyVoicePhase = CieloSpotifyVoicePhase.Listening(
                        sourceLabel = "Car Mic",
                        liveText = "Play Daft Punk Random Access Memories",
                    ),
                    spotifyVoiceMicLevel = 0.68f,
                    onStartVoiceSearch = {},
                    onFinishVoiceSearch = {},
                    onCancelVoiceSearch = {},
                    onOpenKeyboardSearch = {},
                    onOpenQueue = {},
                    onOpenJumpTarget = {},
                    modifier = Modifier
                        .align(Alignment.CenterEnd)
                        .padding(top = 14.dp, bottom = 14.dp, end = 14.dp)
                        .width(590.dp)
                        .fillMaxHeight(),
                )
            }
        }
    }

    @Test
    @Config(sdk = [35], qualifiers = "w480dp-h854dp-mdpi")
    fun renderCielo14PortraitMediaDeck() {
        val (sessions, threads, speech) = sampleData()
        val nowPlaying = sessions.first()
        val tokens = cieloTokens(nightMode = true, artworkSeed = extractArtworkSeedColor(nowPlaying.artwork))

        captureScene("cielo_14_portrait_media_deck.png") {
            SceneFrame(mapBg = null, fallbackBg = Color(0xFF0A101E)) {
                Box(
                    modifier = Modifier
                        .align(Alignment.BottomCenter)
                        .padding(start = 12.dp, end = 12.dp, bottom = 94.dp)
                        .fillMaxWidth(),
                ) {
                    CieloSwipeableCardDeck(
                        activeCard = CieloDeckCard.MEDIA,
                        isWideLayout = false,
                        nowPlaying = nowPlaying,
                        activeSessions = sessions,
                        mediaActionStatus = null,
                        threads = threads,
                        speakingThreadKey = null,
                        listenerEnabled = true,
                        speechStatus = speech,
                        tokens = tokens,
                        compact = true,
                        onSwitchCard = {},
                        onHideDeck = {},
                        onOpenMediaWindow = {},
                        onOpenMessagingWindow = {},
                        onToggleReadThread = {},
                        onVoiceReplyThread = {},
                        onMarkRead = {},
                        onOpenJumpTarget = {},
                        onOpenContextTarget = {},
                        onOpenQueue = {},
                    )
                }

                CieloFloatingRail(
                    vertical = false,
                    openWindow = CieloOverlayWindow.NONE,
                    deckVisible = true,
                    isPlaying = true,
                    unreadCount = threads.size,
                    voiceListening = false,
                    voiceModeIsReply = false,
                    tokens = tokens,
                    compact = true,
                    onMapsClick = {},
                    onMediaClick = {},
                    onMessagesClick = {},
                    onVoiceClick = {},
                    onSettingsClick = {},
                    modifier = Modifier
                        .align(Alignment.BottomCenter)
                        .padding(bottom = 12.dp, start = 12.dp, end = 12.dp)
                        .height(74.dp),
                )
            }
        }
    }

    @Test
    @Config(sdk = [35], qualifiers = "w987dp-h1024dp-mdpi")
    fun renderCielo15SquareFoldableSearchFilters() {
        val (sessions, threads, _) = sampleData()
        val nowPlaying = sessions.first()
        val tokens = cieloTokens(nightMode = true, artworkSeed = extractArtworkSeedColor(nowPlaying.artwork))
        val spotifyApp = MediaAppDiscovery.MediaAppEntry(
            packageName = "com.spotify.music",
            label = "Spotify",
            hasActiveSession = true,
            isPlaying = true,
            isCarMedia = true,
        )
        val browserState = CarMediaHub.BrowserState(
            app = spotifyApp,
            stack = listOf(
                CarMediaHub.BrowseNode("root", "Your Library"),
                CarMediaHub.BrowseNode("web:search:daft punk", "Search: daft punk"),
            ),
            items = listOf(
                CarMediaHub.BrowseItem("spotify:track:dp1", "Instant Crush", "Song • Daft Punk, Julian Casablancas", isBrowsable = false, isPlayable = true, canQueue = true),
                CarMediaHub.BrowseItem("spotify:track:dp2", "Get Lucky", "Song • Daft Punk, Pharrell Williams", isBrowsable = false, isPlayable = true, canQueue = true),
                CarMediaHub.BrowseItem("web:album:ram", "Random Access Memories", "Album • Daft Punk", isBrowsable = true, isPlayable = true),
                CarMediaHub.BrowseItem("web:playlist:pldp", "This Is Daft Punk", "Playlist • Spotify", isBrowsable = true, isPlayable = true),
                CarMediaHub.BrowseItem("web:show:synth", "Synthwave Pioneers Podcast", "Podcast • Retro FM", isBrowsable = true, isPlayable = true),
            ),
        )

        captureScene("cielo_15_square_foldable_search_filters.png") {
            SceneFrame(mapBg = null, fallbackBg = Color(0xFF0A101E)) {
                CieloFloatingRail(
                    vertical = true,
                    openWindow = CieloOverlayWindow.MEDIA,
                    deckVisible = true,
                    isPlaying = true,
                    unreadCount = threads.size,
                    voiceListening = false,
                    voiceModeIsReply = false,
                    tokens = tokens,
                    compact = true,
                    onMapsClick = {},
                    onMediaClick = {},
                    onMessagesClick = {},
                    onVoiceClick = {},
                    onSettingsClick = {},
                    modifier = Modifier
                        .align(Alignment.CenterStart)
                        .padding(start = 14.dp)
                        .width(76.dp),
                )

                CieloMediaWindow(
                    apps = listOf(spotifyApp),
                    nowPlaying = nowPlaying,
                    activeSessions = sessions,
                    browserState = browserState,
                    sessionAccessGranted = true,
                    spotifyConfigured = true,
                    actionStatus = null,
                    isWideLayout = true,
                    tokens = tokens,
                    compact = true,
                    onRefresh = {},
                    onSelectApp = {},
                    onSelectSession = {},
                    onOpenFolder = {},
                    onPlayItem = {},
                    onNavigateUp = {},
                    onCloseWindow = {},
                    onStartVoiceSearch = {},
                    onOpenKeyboardSearch = {},
                    onOpenQueue = {},
                    onOpenJumpTarget = {},
                    modifier = Modifier
                        .align(Alignment.CenterEnd)
                        .padding(top = 14.dp, bottom = 14.dp, end = 14.dp)
                        .width(490.dp)
                        .fillMaxHeight(),
                )
            }
        }
    }

    @Test
    fun renderCielo16DayAssistantConfirmBar() {
        val (sessions, threads, speech) = sampleData()
        val nowPlaying = sessions.first()
        val tokens = cieloTokens(nightMode = false, artworkSeed = extractArtworkSeedColor(nowPlaying.artwork))
        val mapBg = loadMapBg("map_day_deck.png")

        captureScene("cielo_16_day_assistant_confirm_bar.png") {
            SceneFrame(mapBg = mapBg, fallbackBg = Color(0xFFE5EDF5)) {
                CieloMessageHeadsUpBanner(
                    thread = threads.first(),
                    isSpeakingThisThread = true,
                    autoDismissDurationMs = 8_500L,
                    tokens = tokens,
                    compact = false,
                    onToggleListen = {},
                    onVoiceReply = {},
                    onOpenThread = {},
                    onDismiss = {},
                    modifier = Modifier
                        .align(Alignment.TopCenter)
                        .padding(top = 14.dp, start = 120.dp, end = 464.dp),
                )

                CieloFloatingRail(
                    vertical = true,
                    openWindow = CieloOverlayWindow.NONE,
                    deckVisible = true,
                    isPlaying = true,
                    unreadCount = threads.size,
                    voiceListening = false,
                    voiceModeIsReply = false,
                    tokens = tokens,
                    compact = false,
                    onMapsClick = {},
                    onMediaClick = {},
                    onMessagesClick = {},
                    onVoiceClick = {},
                    onSettingsClick = {},
                    modifier = Modifier
                        .align(Alignment.CenterStart)
                        .padding(start = 14.dp)
                        .width(88.dp),
                )

                CieloWideDashboardColumn(
                    nowPlaying = nowPlaying,
                    activeSessions = sessions,
                    mediaActionStatus = null,
                    threads = threads,
                    speakingThreadKey = null,
                    listenerEnabled = true,
                    speechStatus = speech,
                    tokens = tokens,
                    compact = false,
                    onHideColumn = {},
                    onOpenMediaWindow = {},
                    onOpenMessagingWindow = {},
                    onToggleReadThread = {},
                    onVoiceReplyThread = {},
                    onMarkRead = {},
                    onOpenJumpTarget = {},
                    onOpenContextTarget = {},
                    onOpenQueue = {},
                    modifier = Modifier
                        .align(Alignment.CenterEnd)
                        .padding(top = 14.dp, bottom = 14.dp, end = 14.dp)
                        .width(436.dp)
                        .fillMaxHeight(),
                )

                Box(
                    modifier = Modifier
                        .align(Alignment.BottomStart)
                        .padding(start = 120.dp, bottom = 14.dp, end = 464.dp),
                ) {
                    CieloAssistantVoiceBar(
                        phase = CarVoiceAssistant.AssistantPhase.ConfirmMessage(
                            recipientName = "Maya Lin",
                            recipientDetail = "WhatsApp",
                            channelLabel = "WhatsApp",
                            isWhatsApp = true,
                            threadKey = threads.first().key,
                            phoneNumber = null,
                            messageBody = "Be right there in 4 minutes, grabbing coffee!",
                            backendLabel = "Gemini Nano",
                        ),
                        micLevel = 0f,
                        tokens = tokens,
                        compact = false,
                        onFinishEarly = {},
                        onConfirmSend = {},
                        onCancel = {},
                    )
                }
            }
        }
    }

    @Test
    fun renderCielo17DaySettingsWindow() {
        val (sessions, threads, _) = sampleData()
        val tokens = cieloTokens(nightMode = false, artworkSeed = extractArtworkSeedColor(sessions.first().artwork))
        val mapBg = loadMapBg("map_day_window.png")

        captureScene("cielo_17_day_settings_window.png") {
            SceneFrame(mapBg = mapBg, fallbackBg = Color(0xFFE5EDF5)) {
                CieloFloatingRail(
                    vertical = true,
                    openWindow = CieloOverlayWindow.SETTINGS,
                    deckVisible = true,
                    isPlaying = true,
                    unreadCount = threads.size,
                    voiceListening = false,
                    voiceModeIsReply = false,
                    tokens = tokens,
                    compact = false,
                    onMapsClick = {},
                    onMediaClick = {},
                    onMessagesClick = {},
                    onVoiceClick = {},
                    onSettingsClick = {},
                    modifier = Modifier
                        .align(Alignment.CenterStart)
                        .padding(start = 14.dp)
                        .width(88.dp),
                )

                com.carclock.auto.ui.CieloSettingsWindow(
                    carState = com.carclock.auto.car.CarUiState(
                        headUnitName = "Honda Civic",
                        drivingRestricted = false,
                        nightMode = false,
                        speedKmh = 0,
                        videoInfo = "1280x720 60fps",
                    ),
                    themeOverride = com.carclock.auto.ui.CieloThemeOverride.DAY,
                    audioStatus = "Streaming 48000 Hz stereo",
                    audioCaptureAuthorized = true,
                    gpsFix = com.carclock.auto.nav.CarGpsFix(
                        lat = 37.7749,
                        lon = -122.4194,
                        headingDeg = 90.0,
                        speedMps = 0.0,
                        accuracyM = 5.0f,
                        source = com.carclock.auto.nav.CarGpsFix.Source.CAR_HEAD_UNIT,
                    ),
                    webApps = emptyList(),
                    tokens = tokens,
                    compact = false,
                    isWideLayout = true,
                    spotifyStatusText = "Web API signed in • App Remote connected",
                    spotifyConnected = true,
                    onOpenMediaWindow = {},
                    onRefreshMedia = {},
                    onSelectTheme = {},
                    onExitToCar = {},
                    onTestCarAudio = {},
                    onRequestAudioCapture = {},
                    onRecenterGps = {},
                    onOpenWebApp = {},
                    onCloseWindow = {},
                    modifier = Modifier
                        .align(Alignment.CenterEnd)
                        .padding(top = 14.dp, bottom = 14.dp, end = 14.dp)
                        .width(590.dp)
                        .fillMaxHeight(),
                )
            }
        }
    }

    @Test
    @Config(sdk = [35], qualifiers = "w360dp-h780dp-mdpi")
    fun renderCielo18NarrowPortraitAdaptiveIcons() {
        val (sessions, threads, speech) = sampleData()
        val nowPlaying = sessions.first()
        val tokens = cieloTokens(nightMode = true, artworkSeed = extractArtworkSeedColor(nowPlaying.artwork))
        val spotifyApp = MediaAppDiscovery.MediaAppEntry(
            packageName = "com.spotify.music",
            label = "Spotify",
            hasActiveSession = true,
            isPlaying = true,
            isCarMedia = true,
        )
        val browserState = CarMediaHub.BrowserState(
            app = spotifyApp,
            stack = listOf(
                CarMediaHub.BrowseNode("root", "Your Library"),
                CarMediaHub.BrowseNode("web:queue", "Up Next Queue"),
            ),
            items = listOf(
                CarMediaHub.BrowseItem("spotify:track:1eyzqe2QqGZUmfcPZtrIyt", "Midnight City", "Now Playing • M83", isBrowsable = false, isPlayable = true, icon = nowPlaying.artwork, canQueue = true),
                CarMediaHub.BrowseItem("spotify:track:t2", "A Real Hero", "Up Next • College", isBrowsable = false, isPlayable = true, canQueue = true),
            ),
        )

        captureScene("cielo_18_narrow_portrait_adaptive_icons.png") {
            SceneFrame(mapBg = null, fallbackBg = Color(0xFF0A101E)) {
                androidx.compose.foundation.layout.Column(
                    modifier = Modifier
                        .fillMaxSize()
                        .padding(12.dp),
                    verticalArrangement = androidx.compose.foundation.layout.Arrangement.spacedBy(12.dp),
                ) {
                    com.carclock.auto.ui.CieloMediaCard(
                        nowPlaying = nowPlaying,
                        activeSessions = sessions,
                        actionStatus = null,
                        tokens = tokens,
                        compact = true,
                        onTogglePlayPause = {},
                        onSkipPrevious = {},
                        onSkipNext = {},
                        onCycleSession = {},
                        onOpenMediaWindow = {},
                        onOpenJumpTarget = {},
                        onOpenContextTarget = {},
                        onOpenQueue = {},
                        modifier = Modifier.fillMaxWidth(),
                    )
                    CieloMediaWindow(
                        apps = listOf(spotifyApp),
                        nowPlaying = nowPlaying,
                        activeSessions = sessions,
                        browserState = browserState,
                        sessionAccessGranted = true,
                        spotifyConfigured = true,
                        actionStatus = null,
                        isWideLayout = false,
                        tokens = tokens,
                        compact = true,
                        onRefresh = {},
                        onSelectApp = {},
                        onSelectSession = {},
                        onOpenFolder = {},
                        onPlayItem = {},
                        onNavigateUp = {},
                        onCloseWindow = {},
                        onStartVoiceSearch = {},
                        onOpenKeyboardSearch = {},
                        onOpenQueue = {},
                        onOpenJumpTarget = {},
                        modifier = Modifier
                            .weight(1f)
                            .fillMaxWidth(),
                    )
                }
            }
        }
    }

    @Test
    fun renderCielo19CollapsedEdgePeekAndIdle() {
        val (_, _, speech) = sampleData()
        val tokens = cieloTokens(nightMode = true)
        val mapBg = loadMapBg("map_night_deck.png")

        captureScene("cielo_19_collapsed_edge_peek_and_idle.png") {
            SceneFrame(mapBg = mapBg, fallbackBg = Color(0xFF0A101E)) {
                CieloFloatingRail(
                    vertical = true,
                    openWindow = CieloOverlayWindow.NONE,
                    deckVisible = false,
                    isPlaying = false,
                    unreadCount = 0,
                    voiceListening = false,
                    voiceModeIsReply = false,
                    tokens = tokens,
                    compact = false,
                    onMapsClick = {},
                    onMediaClick = {},
                    onMessagesClick = {},
                    onVoiceClick = {},
                    onSettingsClick = {},
                    modifier = Modifier
                        .align(Alignment.CenterStart)
                        .padding(start = 14.dp)
                        .width(88.dp),
                )

                // Idle Media + Empty Messages column on right-center to audit empty states
                CieloWideDashboardColumn(
                    nowPlaying = null,
                    activeSessions = emptyList(),
                    mediaActionStatus = null,
                    threads = emptyList(),
                    speakingThreadKey = null,
                    listenerEnabled = true,
                    speechStatus = speech,
                    tokens = tokens,
                    compact = false,
                    onHideColumn = {},
                    onOpenMediaWindow = {},
                    onOpenMessagingWindow = {},
                    onToggleReadThread = {},
                    onVoiceReplyThread = {},
                    onMarkRead = {},
                    modifier = Modifier
                        .align(Alignment.Center)
                        .padding(top = 14.dp, bottom = 14.dp)
                        .width(436.dp)
                        .fillMaxHeight(),
                )

                // Collapsed Edge Peek Pill on right edge
                Box(
                    modifier = Modifier
                        .align(Alignment.CenterEnd)
                        .padding(end = 6.dp),
                ) {
                    com.carclock.auto.ui.CieloEdgePeekPill(
                        isPlaying = true,
                        unreadCount = 3,
                        tokens = tokens,
                        onExpand = {},
                    )
                }
            }
        }
    }

    @Test
    @Config(sdk = [35], qualifiers = "w360dp-h780dp-mdpi")
    fun renderCielo20NarrowMessagingDraftReply() {
        val (_, threads, speech) = sampleData()
        val tokens = cieloTokens(nightMode = true)

        captureScene("cielo_20_narrow_messaging_draft_reply.png") {
            SceneFrame(mapBg = null, fallbackBg = Color(0xFF0A101E)) {
                CieloMessagingWindow(
                    threads = threads,
                    channelFilter = null,
                    openThread = threads.first(),
                    speakingThreadKey = null,
                    drivingRestricted = false,
                    isWideLayout = false,
                    listenerEnabled = true,
                    speechStatus = speech,
                    voiceReplyPhase = CieloVoiceReplyPhase.DraftReady(
                        threadKey = threads.first().key,
                        threadTitle = threads.first().title,
                        text = "On my way — parking by Kearny St in 4 minutes!",
                        cleanedByNano = true,
                    ),
                    micLevel = 0f,
                    feedbackBanner = null,
                    tokens = tokens,
                    compact = true,
                    onSelectFilter = {},
                    onOpenThread = {},
                    onBackToInbox = {},
                    onToggleReadThread = {},
                    onMarkRead = {},
                    onStartVoiceReply = {},
                    onFinishVoiceReply = {},
                    onCancelVoiceReply = {},
                    onSendReply = { _, _ -> },
                    onCloseWindow = {},
                    modifier = Modifier
                        .fillMaxSize()
                        .padding(12.dp),
                )
            }
        }
    }

    @Test
    fun renderCielo21LargeFontScaleDashboard() {
        val (sessions, threads, speech) = sampleData()
        val nowPlaying = sessions.first()
        val tokens = cieloTokens(nightMode = true, artworkSeed = extractArtworkSeedColor(nowPlaying.artwork))
        val mapBg = loadMapBg("map_night_deck.png")

        captureScene("cielo_21_large_font_scale_dashboard.png") {
            val baseDensity = androidx.compose.ui.platform.LocalDensity.current
            androidx.compose.runtime.CompositionLocalProvider(
                androidx.compose.ui.platform.LocalDensity provides androidx.compose.ui.unit.Density(
                    density = baseDensity.density,
                    fontScale = 1.3f,
                ),
            ) {
                SceneFrame(mapBg = mapBg, fallbackBg = Color(0xFF0A101E)) {
                    CieloFloatingRail(
                        vertical = true,
                        openWindow = CieloOverlayWindow.NONE,
                        deckVisible = true,
                        isPlaying = true,
                        unreadCount = threads.size,
                        voiceListening = false,
                        voiceModeIsReply = false,
                        tokens = tokens,
                        compact = false,
                        onMapsClick = {},
                        onMediaClick = {},
                        onMessagesClick = {},
                        onVoiceClick = {},
                        onSettingsClick = {},
                        modifier = Modifier
                            .align(Alignment.CenterStart)
                            .padding(start = 14.dp)
                            .width(88.dp),
                    )

                    CieloWideDashboardColumn(
                        nowPlaying = nowPlaying,
                        activeSessions = sessions,
                        mediaActionStatus = null,
                        threads = threads,
                        speakingThreadKey = null,
                        listenerEnabled = true,
                        speechStatus = speech,
                        tokens = tokens,
                        compact = false,
                        onHideColumn = {},
                        onOpenMediaWindow = {},
                        onOpenMessagingWindow = {},
                        onToggleReadThread = {},
                        onVoiceReplyThread = {},
                        onMarkRead = {},
                        onOpenJumpTarget = {},
                        onOpenContextTarget = {},
                        onOpenQueue = {},
                        modifier = Modifier
                            .align(Alignment.CenterEnd)
                            .padding(top = 14.dp, bottom = 14.dp, end = 14.dp)
                            .width(436.dp)
                            .fillMaxHeight(),
                    )
                }
            }
        }
    }

    @Test
    @Config(sdk = [35], qualifiers = "w360dp-h780dp-mdpi")
    fun renderCielo22NarrowPortraitSettings() {
        val tokens = cieloTokens(nightMode = false)
        val carState = com.carclock.auto.car.CarUiState(
            headUnitName = "Honda Accord",
            videoInfo = "1280x720 60fps",
            drivingRestricted = false,
            parkingBrakeOn = true,
            nightMode = false,
            speedKmh = 0,
        )
        val gps = com.carclock.auto.nav.CarGpsFix(
            lat = 37.78970,
            lon = -122.40140,
            speedMps = 0.0,
            headingDeg = 0.0,
            accuracyM = 5.0f,
            timestampMs = System.currentTimeMillis(),
            source = com.carclock.auto.nav.CarGpsFix.Source.CAR_HEAD_UNIT,
        )

        captureScene("cielo_22_narrow_portrait_settings.png") {
            SceneFrame(mapBg = null, fallbackBg = Color(0xFFE6ECF5)) {
                com.carclock.auto.ui.CieloSettingsWindow(
                    carState = carState,
                    themeOverride = com.carclock.auto.ui.CieloThemeOverride.DAY,
                    audioStatus = "Streaming 48000 Hz stereo",
                    audioCaptureAuthorized = true,
                    gpsFix = gps,
                    webApps = listOf(
                        com.carclock.auto.launcher.WebAppStore.WebApp("yt", "YouTube", "https://m.youtube.com", 0xFFEF4444L),
                        com.carclock.auto.launcher.WebAppStore.WebApp("chg", "Supercharger", "https://tesla.com", 0xFF38BDF8L),
                    ),
                    tokens = tokens,
                    compact = true,
                    isWideLayout = false,
                    spotifyStatusText = "Web API signed in • App Remote connected",
                    spotifyConnected = true,
                    onOpenMediaWindow = {},
                    onRefreshMedia = {},
                    onSelectTheme = {},
                    onExitToCar = {},
                    onTestCarAudio = {},
                    onRequestAudioCapture = {},
                    onRecenterGps = {},
                    onOpenWebApp = {},
                    onCloseWindow = {},
                    modifier = Modifier
                        .fillMaxSize()
                        .padding(12.dp),
                )
            }
        }
    }

    @Test
    fun renderCielo23FullScreenMapEdgePeek() {
        val tokens = cieloTokens(nightMode = true)
        val mapBg = loadMapBg("map_night_full.png")

        captureScene("cielo_23_fullscreen_map_edge_peek.png") {
            SceneFrame(mapBg = mapBg, fallbackBg = Color(0xFF0A101E)) {
                CieloFloatingRail(
                    vertical = true,
                    openWindow = CieloOverlayWindow.NONE,
                    deckVisible = false,
                    isPlaying = true,
                    unreadCount = 2,
                    voiceListening = false,
                    voiceModeIsReply = false,
                    tokens = tokens,
                    compact = false,
                    onMapsClick = {},
                    onMediaClick = {},
                    onMessagesClick = {},
                    onVoiceClick = {},
                    onSettingsClick = {},
                    modifier = Modifier
                        .align(Alignment.CenterStart)
                        .padding(start = 14.dp)
                        .width(88.dp),
                )

                Box(
                    modifier = Modifier
                        .align(Alignment.CenterEnd)
                        .padding(end = 6.dp),
                ) {
                    com.carclock.auto.ui.CieloEdgePeekPill(
                        isPlaying = true,
                        unreadCount = 2,
                        tokens = tokens,
                        onExpand = {},
                    )
                }
            }
        }
    }

    @Test
    fun renderCielo24HugeFontScaleIconOnly() {
        val (sessions, threads, speech) = sampleData()
        val nowPlaying = sessions.first()
        val tokens = cieloTokens(nightMode = false, artworkSeed = extractArtworkSeedColor(nowPlaying.artwork))
        val mapBg = loadMapBg("map_day_deck.png")

        captureScene("cielo_24_huge_font_scale_icon_only.png") {
            val baseDensity = androidx.compose.ui.platform.LocalDensity.current
            androidx.compose.runtime.CompositionLocalProvider(
                androidx.compose.ui.platform.LocalDensity provides androidx.compose.ui.unit.Density(
                    density = baseDensity.density,
                    fontScale = 1.5f,
                ),
            ) {
                SceneFrame(mapBg = mapBg, fallbackBg = Color(0xFFE6ECF5)) {
                    CieloFloatingRail(
                        vertical = true,
                        openWindow = CieloOverlayWindow.NONE,
                        deckVisible = true,
                        isPlaying = true,
                        unreadCount = threads.size,
                        voiceListening = false,
                        voiceModeIsReply = false,
                        tokens = tokens,
                        compact = false,
                        onMapsClick = {},
                        onMediaClick = {},
                        onMessagesClick = {},
                        onVoiceClick = {},
                        onSettingsClick = {},
                        modifier = Modifier
                            .align(Alignment.CenterStart)
                            .padding(start = 14.dp)
                            .width(88.dp),
                    )

                    CieloWideDashboardColumn(
                        nowPlaying = nowPlaying,
                        activeSessions = sessions,
                        mediaActionStatus = null,
                        threads = threads,
                        speakingThreadKey = null,
                        listenerEnabled = true,
                        speechStatus = speech,
                        tokens = tokens,
                        compact = false,
                        onHideColumn = {},
                        onOpenMediaWindow = {},
                        onOpenMessagingWindow = {},
                        onToggleReadThread = {},
                        onVoiceReplyThread = {},
                        onMarkRead = {},
                        onOpenJumpTarget = {},
                        onOpenContextTarget = {},
                        onOpenQueue = {},
                        modifier = Modifier
                            .align(Alignment.CenterEnd)
                            .padding(top = 14.dp, bottom = 14.dp, end = 14.dp)
                            .width(436.dp)
                            .fillMaxHeight(),
                    )
                }
            }
        }
    }

    @Test
    fun renderCielo23SettingsBluetoothMode() {
        val appContext = org.robolectric.RuntimeEnvironment.getApplication()
        com.carclock.auto.audio.CarAudioRoutingPrefs.setOutputMode(
            appContext,
            com.carclock.auto.audio.CarAudioOutputMode.BLUETOOTH,
        )
        try {
            val (sessions, threads, _) = sampleData()
            val tokens = cieloTokens(nightMode = true, artworkSeed = extractArtworkSeedColor(sessions.first().artwork))
            val mapBg = loadMapBg("map_night_settings.png") ?: loadMapBg("map_night_window.png")

            captureScene("cielo_23_settings_bluetooth_mode.png") {
                SceneFrame(mapBg = mapBg, fallbackBg = Color(0xFF0A101E)) {
                    CieloFloatingRail(
                        vertical = true,
                        openWindow = CieloOverlayWindow.SETTINGS,
                        deckVisible = true,
                        isPlaying = true,
                        unreadCount = threads.size,
                        voiceListening = false,
                        voiceModeIsReply = false,
                        tokens = tokens,
                        compact = false,
                        onMapsClick = {},
                        onMediaClick = {},
                        onMessagesClick = {},
                        onVoiceClick = {},
                        onSettingsClick = {},
                        modifier = Modifier
                            .align(Alignment.CenterStart)
                            .padding(start = 14.dp)
                            .width(88.dp),
                    )

                    com.carclock.auto.ui.CieloSettingsWindow(
                        carState = com.carclock.auto.car.CarUiState(
                            headUnitName = "Honda Civic",
                            drivingRestricted = false,
                            nightMode = true,
                            speedKmh = 0,
                            videoInfo = "1280x720 60fps",
                        ),
                        themeOverride = com.carclock.auto.ui.CieloThemeOverride.AUTO,
                        audioStatus = "Bluetooth audio active (Car A2DP)",
                        audioCaptureAuthorized = false,
                        gpsFix = com.carclock.auto.nav.CarGpsFix(
                            lat = 37.7749,
                            lon = -122.4194,
                            headingDeg = 90.0,
                            speedMps = 0.0,
                            accuracyM = 5.0f,
                            source = com.carclock.auto.nav.CarGpsFix.Source.CAR_HEAD_UNIT,
                        ),
                        webApps = emptyList(),
                        tokens = tokens,
                        compact = false,
                        isWideLayout = true,
                        spotifyStatusText = "Web API signed in • App Remote connected",
                        spotifyConnected = true,
                        onOpenMediaWindow = {},
                        onRefreshMedia = {},
                        onSelectTheme = {},
                        onExitToCar = {},
                        onTestCarAudio = {},
                        onRequestAudioCapture = {},
                        onRecenterGps = {},
                        onOpenWebApp = {},
                        onCloseWindow = {},
                        modifier = Modifier
                            .align(Alignment.CenterEnd)
                            .padding(top = 14.dp, bottom = 14.dp, end = 14.dp)
                            .width(560.dp)
                            .fillMaxHeight(),
                    )
                }
            }
            org.junit.Assert.assertEquals(
                com.carclock.auto.audio.CarAudioOutputMode.BLUETOOTH,
                com.carclock.auto.audio.CarAudioRoutingPrefs.getOutputMode(appContext),
            )
        } finally {
            com.carclock.auto.audio.CarAudioRoutingPrefs.setOutputMode(
                appContext,
                com.carclock.auto.audio.CarAudioOutputMode.USB_AAP,
            )
        }
    }

    @Test
    @Config(sdk = [35], qualifiers = "w1280dp-h540dp-mdpi")
    fun renderCielo25UltrawideCarDashboard() {
        val (sessions, threads, speech) = sampleData()
        val podcastSession = sessions.first().copy(
            title = "Ian Bremmer: The Biggest Risks of 2026",
            artist = "Spotify",
            album = "Prof G Markets",
            isPodcast = true,
            durationMs = 2_328_000L,
            positionMs = 186_000L,
            canSave = true,
            canToggleShuffle = false,
            canToggleRepeat = false,
        )
        val chatThread = threads.first().copy(
            key = "chat-seval",
            packageName = "com.google.android.apps.dynamite",
            appLabel = "Chat",
            channel = ChannelType.WHATSAPP,
            title = "SEVAL DRI",
            isGroup = true,
            messages = listOf(
                MessageLine(
                    "Vidya Daundkar",
                    "Narsi Villori is the owner of the Models API. Rahul can help review it tomorrow.",
                    System.currentTimeMillis() - 10_800_000L,
                    fromUser = false,
                ),
            ),
            canReply = true,
            lastTimeMs = System.currentTimeMillis() - 10_800_000L,
        )
        val tokens = cieloTokens(nightMode = true, artworkSeed = Color(0xFF22C55E))
        val mapBg = loadMapBg("map_night_dashboard.png")

        captureScene("cielo_25_ultrawide_car_dashboard.png") {
            SceneFrame(mapBg = mapBg, fallbackBg = Color(0xFF0A101E)) {
                CieloFloatingRail(
                    vertical = true,
                    openWindow = CieloOverlayWindow.NONE,
                    deckVisible = true,
                    isPlaying = true,
                    unreadCount = 1,
                    voiceListening = false,
                    voiceModeIsReply = false,
                    tokens = tokens,
                    compact = false,
                    clockOverride = "5:54",
                    onMapsClick = {},
                    onMediaClick = {},
                    onMessagesClick = {},
                    onVoiceClick = {},
                    onSettingsClick = {},
                    modifier = Modifier
                        .align(Alignment.CenterStart)
                        .padding(start = 14.dp)
                        .width(88.dp),
                )

                com.carclock.auto.ui.CieloWideDashboardColumn(
                    nowPlaying = podcastSession,
                    activeSessions = listOf(podcastSession, sessions[1]),
                    mediaActionStatus = null,
                    threads = listOf(chatThread),
                    speakingThreadKey = null,
                    listenerEnabled = true,
                    speechStatus = speech,
                    tokens = tokens,
                    compact = false,
                    onHideColumn = {},
                    onOpenMediaWindow = {},
                    onOpenMessagingWindow = {},
                    onToggleReadThread = {},
                    onVoiceReplyThread = {},
                    onQuickReply = { _, _ -> },
                    onMarkRead = {},
                    modifier = Modifier
                        .align(Alignment.CenterEnd)
                        .padding(top = 14.dp, bottom = 14.dp, end = 14.dp)
                        .width(420.dp)
                        .fillMaxHeight(),
                )
            }
        }
    }

    @Test
    fun renderCielo24SettingsAllAppsUsbMode() {
        val appContext = org.robolectric.RuntimeEnvironment.getApplication()
        com.carclock.auto.audio.CarAudioRoutingPrefs.setOutputMode(
            appContext,
            com.carclock.auto.audio.CarAudioOutputMode.USB_ALL_APPS,
        )
        try {
            val (sessions, threads, _) = sampleData()
            val tokens = cieloTokens(nightMode = true, artworkSeed = extractArtworkSeedColor(sessions.first().artwork))
            val mapBg = loadMapBg("map_night_settings.png") ?: loadMapBg("map_night_window.png")

            captureScene("cielo_24_settings_all_apps_usb.png") {
                SceneFrame(mapBg = mapBg, fallbackBg = Color(0xFF0A101E)) {
                    CieloFloatingRail(
                        vertical = true,
                        openWindow = CieloOverlayWindow.SETTINGS,
                        deckVisible = true,
                        isPlaying = true,
                        unreadCount = threads.size,
                        voiceListening = false,
                        voiceModeIsReply = false,
                        tokens = tokens,
                        compact = false,
                        onMapsClick = {},
                        onMediaClick = {},
                        onMessagesClick = {},
                        onVoiceClick = {},
                        onSettingsClick = {},
                        modifier = Modifier
                            .align(Alignment.CenterStart)
                            .padding(start = 14.dp)
                            .width(88.dp),
                    )

                    com.carclock.auto.ui.CieloSettingsWindow(
                        carState = com.carclock.auto.car.CarUiState(
                            headUnitName = "Honda Civic",
                            drivingRestricted = false,
                            nightMode = true,
                            speedKmh = 0,
                            videoInfo = "1280x720 60fps",
                        ),
                        themeOverride = com.carclock.auto.ui.CieloThemeOverride.AUTO,
                        audioStatus = "All-App USB: Streaming to car speakers (48 kHz stereo)",
                        audioCaptureAuthorized = false,
                        gpsFix = com.carclock.auto.nav.CarGpsFix(
                            lat = 37.7749,
                            lon = -122.4194,
                            headingDeg = 90.0,
                            speedMps = 0.0,
                            accuracyM = 5.0f,
                            source = com.carclock.auto.nav.CarGpsFix.Source.CAR_HEAD_UNIT,
                        ),
                        webApps = emptyList(),
                        tokens = tokens,
                        compact = false,
                        isWideLayout = true,
                        spotifyStatusText = "Web API signed in • App Remote connected",
                        spotifyConnected = true,
                        onOpenMediaWindow = {},
                        onRefreshMedia = {},
                        onSelectTheme = {},
                        onExitToCar = {},
                        onTestCarAudio = {},
                        onRequestAudioCapture = {},
                        onRecenterGps = {},
                        onOpenWebApp = {},
                        onCloseWindow = {},
                        modifier = Modifier
                            .align(Alignment.CenterEnd)
                            .padding(top = 14.dp, bottom = 14.dp, end = 14.dp)
                            .width(560.dp)
                            .fillMaxHeight(),
                    )
                }
            }
            org.junit.Assert.assertEquals(
                com.carclock.auto.audio.CarAudioOutputMode.USB_ALL_APPS,
                com.carclock.auto.audio.CarAudioRoutingPrefs.getOutputMode(appContext),
            )
        } finally {
            com.carclock.auto.audio.CarAudioRoutingPrefs.setOutputMode(
                appContext,
                com.carclock.auto.audio.CarAudioOutputMode.USB_AAP,
            )
        }
    }

    @Composable
    private fun SceneFrame(
        mapBg: ImageBitmap?,
        fallbackBg: Color,
        content: @Composable androidx.compose.foundation.layout.BoxScope.() -> Unit,
    ) {
        Box(
            modifier = Modifier
                .fillMaxSize()
                .background(fallbackBg),
        ) {
            if (mapBg != null) {
                Image(
                    bitmap = mapBg,
                    contentDescription = null,
                    contentScale = ContentScale.Crop,
                    modifier = Modifier.fillMaxSize(),
                )
            }
            content()
        }
    }
}
