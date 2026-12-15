package com.carclock.auto.media

import android.content.Context
import android.os.Handler
import android.os.Looper
import android.util.LruCache
import androidx.compose.ui.graphics.ImageBitmap
import androidx.compose.ui.graphics.asImageBitmap
import com.carclock.auto.AppLog
import com.spotify.android.appremote.api.ConnectionParams
import com.spotify.android.appremote.api.Connector
import com.spotify.android.appremote.api.ContentApi
import com.spotify.android.appremote.api.SpotifyAppRemote
import com.spotify.android.appremote.api.error.AuthenticationFailedException
import com.spotify.android.appremote.api.error.CouldNotFindSpotifyApp
import com.spotify.android.appremote.api.error.NotLoggedInException
import com.spotify.android.appremote.api.error.OfflineModeException
import com.spotify.android.appremote.api.error.SpotifyConnectionTerminatedException
import com.spotify.android.appremote.api.error.SpotifyDisconnectedException
import com.spotify.android.appremote.api.error.UnsupportedFeatureVersionException
import com.spotify.android.appremote.api.error.UserNotAuthorizedException
import com.spotify.protocol.client.Subscription
import com.spotify.protocol.types.Image
import com.spotify.protocol.types.ImageUri
import com.spotify.protocol.types.ListItem
import com.spotify.protocol.types.PlaybackSpeed
import com.spotify.protocol.types.PlayerContext
import com.spotify.protocol.types.PlayerState
import com.spotify.protocol.types.Repeat
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow

/**
 * Manages the official Spotify Android App Remote SDK connection (`ContentApi`, `PlayerApi`,
 * and `ImagesApi`) alongside [SpotifyWebApi] so CarClock Auto can browse Spotify's library
 * and trigger background playback on unrooted phones without relying on Spotify's allowlist-locked
 * `MediaBrowserService`.
 */
object SpotifyRemoteBridge {

    private const val CONNECT_TIMEOUT_BACKGROUND_MS = 15_000L
    private const val CONNECT_TIMEOUT_AUTH_MS = 60_000L
    private const val PAGE_SIZE = 50
    private const val MAX_ITEMS_PER_FOLDER = 100

    data class BridgeState(
        val configured: Boolean = false,
        val spotifyInstalled: Boolean = false,
        val connected: Boolean = false,
        val connecting: Boolean = false,
        val authorized: Boolean = false,
        val webSignedIn: Boolean = false,
        val statusText: String = "Not configured",
        val lastError: String? = null,
    )

    private val main = Handler(Looper.getMainLooper())
    private val imageCache = LruCache<String, ImageBitmap>(64)

    private val _state = MutableStateFlow(BridgeState())
    val state: StateFlow<BridgeState> = _state.asStateFlow()

    private val _playerSnapshot = MutableStateFlow<CarMediaHub.PlaybackSnapshot?>(null)
    val playerSnapshot: StateFlow<CarMediaHub.PlaybackSnapshot?> = _playerSnapshot.asStateFlow()

    /** Invoked when Spotify transitions from paused/stopped to playing so AAP audio focus is requested. */
    @Volatile
    var onPlaybackStarted: (() -> Unit)? = null

    /** Invoked whenever the Spotify Now Playing snapshot changes so [CarMediaHub] can re-evaluate. */
    @Volatile
    var onSnapshotChanged: (() -> Unit)? = null

    private var appRemote: SpotifyAppRemote? = null
    private var playerStateSubscription: Subscription<PlayerState>? = null
    private var playerContextSubscription: Subscription<PlayerContext>? = null
    private var lastPlayerContext: PlayerContext? = null
    private var lastLibraryUri: String? = null
    private var lastLibrarySaved: Boolean? = null
    private var lastLibraryCanAdd: Boolean = true
    private var connectAttemptId = 0L
    private var pendingTimeout: Runnable? = null
    private var lastTrackImageUri: String? = null
    private var lastTrackArtwork: ImageBitmap? = null

    fun isSpotifyInstalled(context: Context): Boolean =
        runCatching { SpotifyAppRemote.isSpotifyInstalled(context.applicationContext) }.getOrDefault(false)

    fun isConnected(): Boolean = appRemote?.isConnected == true

    /** Refreshes status flags from saved config and installed package state. */
    fun refreshStatus(context: Context) {
        val appCtx = context.applicationContext
        val cfg = SpotifyAppRemoteConfig.ensureLoaded(appCtx)
        val installed = isSpotifyInstalled(appCtx)
        val connected = isConnected()
        val webSignedIn = cfg.hasWebSession
        val who = cfg.displayName.takeIf { it.isNotBlank() }?.let { " as $it" }.orEmpty()
        _state.value = _state.value.copy(
            configured = cfg.isConfigured,
            spotifyInstalled = installed,
            connected = connected,
            authorized = cfg.authorizedOnce || connected || webSignedIn,
            webSignedIn = webSignedIn,
            statusText = when {
                !cfg.isConfigured -> "Add your Spotify Client ID to enable browsing"
                connected && webSignedIn -> "Signed in$who (App Remote + Web API ready)"
                webSignedIn -> "Signed in$who (Web API ready for car browsing)"
                connected -> "Connected to Spotify App Remote"
                !installed -> "Spotify app not installed (Sign in with Browser for Web API)"
                cfg.authorizedOnce -> "Ready (authorized — connects automatically in car)"
                else -> "Client ID saved — tap Sign In with Spotify (Browser)"
            },
            lastError = if (webSignedIn || connected) null else _state.value.lastError,
        )
    }

    /**
     * Connects to the Spotify app via App Remote SDK.
     *
     * Pass `showAuthView = true` from the phone companion UI for initial one-time authorization,
     * and `showAuthView = false` from the car screen so we never pop up an auth prompt on a locked
     * phone.
     */
    fun connect(
        context: Context,
        showAuthView: Boolean,
        onConnected: (SpotifyAppRemote) -> Unit = {},
        onFailure: (String, Throwable?) -> Unit = { _, _ -> },
    ) {
        val appCtx = context.applicationContext
        val connectCtx = if (showAuthView) context else appCtx
        main.post {
            val cfg = SpotifyAppRemoteConfig.ensureLoaded(appCtx)
            val installed = isSpotifyInstalled(appCtx)
            if (!installed) {
                val msg = "Spotify app is not installed on this phone."
                _state.value = BridgeState(
                    configured = cfg.isConfigured,
                    spotifyInstalled = false,
                    connected = false,
                    connecting = false,
                    authorized = cfg.authorizedOnce,
                    statusText = msg,
                    lastError = msg,
                )
                onFailure(msg, null)
                return@post
            }
            if (!cfg.isConfigured) {
                val msg = "Add your Spotify Client ID in CarClock Auto on your phone to browse Spotify."
                _state.value = BridgeState(
                    configured = false,
                    spotifyInstalled = true,
                    connected = false,
                    connecting = false,
                    authorized = false,
                    statusText = msg,
                    lastError = msg,
                )
                onFailure(msg, null)
                return@post
            }

            val existing = appRemote
            if (existing != null && existing.isConnected) {
                _state.value = _state.value.copy(
                    configured = true,
                    spotifyInstalled = true,
                    connected = true,
                    connecting = false,
                    authorized = true,
                    statusText = "Connected to Spotify App Remote",
                    lastError = null,
                )
                onConnected(existing)
                return@post
            }

            disconnectLocked(clearSnapshot = false)
            val attemptId = ++connectAttemptId
            _state.value = BridgeState(
                configured = true,
                spotifyInstalled = true,
                connected = false,
                connecting = true,
                authorized = cfg.authorizedOnce,
                statusText = if (showAuthView) "Authorizing with Spotify…" else "Connecting to Spotify…",
                lastError = null,
            )

            val timeoutMs = if (showAuthView) CONNECT_TIMEOUT_AUTH_MS else CONNECT_TIMEOUT_BACKGROUND_MS
            val timeoutTask = Runnable {
                if (attemptId != connectAttemptId) return@Runnable
                connectAttemptId++
                pendingTimeout = null
                val msg = if (showAuthView) {
                    "Timed out waiting for Spotify authorization — make sure Spotify is logged in and try again."
                } else {
                    "Spotify App Remote did not respond — open Spotify once on your phone or tap Retry."
                }
                AppLog.w("SpotifyAppRemote connect timed out (showAuthView=$showAuthView)")
                _state.value = _state.value.copy(
                    connected = false,
                    connecting = false,
                    statusText = msg,
                    lastError = msg,
                )
                onFailure(msg, null)
            }
            pendingTimeout = timeoutTask
            main.postDelayed(timeoutTask, timeoutMs)

            val params = ConnectionParams.Builder(cfg.clientId)
                .setRedirectUri(cfg.redirectUri)
                .showAuthView(showAuthView)
                .build()

            try {
                AppLog.i("Connecting to Spotify App Remote (showAuthView=$showAuthView)")
                SpotifyAppRemote.connect(
                    connectCtx,
                    params,
                    object : Connector.ConnectionListener {
                        override fun onConnected(remote: SpotifyAppRemote) {
                            main.post {
                                if (attemptId != connectAttemptId) {
                                    runCatching { SpotifyAppRemote.disconnect(remote) }
                                    return@post
                                }
                                cancelPendingTimeoutLocked()
                                appRemote = remote
                                SpotifyAppRemoteConfig.markAuthorized(appCtx, true)
                                subscribePlayerStateLocked(remote)
                                subscribePlayerContextLocked(remote)
                                AppLog.i("Connected to Spotify App Remote")
                                _state.value = _state.value.copy(
                                    connecting = false,
                                    lastError = null,
                                )
                                refreshStatus(appCtx)
                                onConnected(remote)
                            }
                        }

                        override fun onFailure(error: Throwable) {
                            main.post {
                                if (attemptId != connectAttemptId) return@post
                                cancelPendingTimeoutLocked()
                                val latestCfg = SpotifyAppRemoteConfig.ensureLoaded(appCtx)
                                if (error is UserNotAuthorizedException && !latestCfg.hasWebSession) {
                                    SpotifyAppRemoteConfig.markAuthorized(appCtx, false)
                                }
                                val msg = describeConnectionError(error, showAuthView)
                                AppLog.w("SpotifyAppRemote connection failed: ${error.javaClass.simpleName}: ${error.message}")
                                if (latestCfg.hasWebSession) {
                                    _state.value = _state.value.copy(
                                        connected = false,
                                        connecting = false,
                                    )
                                    refreshStatus(appCtx)
                                } else {
                                    _state.value = BridgeState(
                                        configured = true,
                                        spotifyInstalled = installed,
                                        connected = false,
                                        connecting = false,
                                        authorized = if (error is UserNotAuthorizedException) false else latestCfg.authorizedOnce,
                                        webSignedIn = false,
                                        statusText = msg,
                                        lastError = msg,
                                    )
                                }
                                onFailure(msg, error)
                            }
                        }
                    },
                )
            } catch (e: Exception) {
                cancelPendingTimeoutLocked()
                val msg = describeConnectionError(e, showAuthView)
                AppLog.w("SpotifyAppRemote connect threw: ${e.message}", e)
                _state.value = _state.value.copy(
                    connected = false,
                    connecting = false,
                    statusText = msg,
                    lastError = msg,
                )
                onFailure(msg, e)
            }
        }
    }

    /** Disconnects any active Spotify App Remote session so Spotify isn't kept alive unnecessarily. */
    fun disconnect(context: Context? = null) {
        main.post {
            disconnectLocked(clearSnapshot = true)
            if (context != null) {
                refreshStatus(context)
            } else {
                _state.value = _state.value.copy(
                    connected = false,
                    connecting = false,
                    statusText = if (_state.value.configured) "Disconnected" else "Not configured",
                )
            }
        }
    }

    /** Loads top-level Spotify automotive browse categories (with `DEFAULT` fallback if empty). */
    fun loadRootItems(
        remote: SpotifyAppRemote,
        onLoaded: (List<ListItem>) -> Unit,
        onError: (String) -> Unit,
    ) {
        remote.contentApi
            .getRecommendedContentItems(ContentApi.ContentType.AUTOMOTIVE)
            .setResultCallback { listItems ->
                val items = listItems?.items?.filterNotNull().orEmpty()
                if (items.isNotEmpty()) {
                    main.post { onLoaded(items) }
                } else {
                    loadDefaultRootItems(remote, onLoaded, onError)
                }
            }
            .setErrorCallback { err ->
                AppLog.w("Spotify AUTOMOTIVE content root failed (${err.message}); falling back to DEFAULT")
                loadDefaultRootItems(remote, onLoaded, onError)
            }
    }

    private fun loadDefaultRootItems(
        remote: SpotifyAppRemote,
        onLoaded: (List<ListItem>) -> Unit,
        onError: (String) -> Unit,
    ) {
        remote.contentApi
            .getRecommendedContentItems(ContentApi.ContentType.DEFAULT)
            .setResultCallback { listItems ->
                val items = listItems?.items?.filterNotNull().orEmpty()
                main.post { onLoaded(items) }
            }
            .setErrorCallback { err ->
                val msg = "Could not load Spotify library: ${err.message ?: err.javaClass.simpleName}"
                AppLog.w(msg)
                main.post { onError(msg) }
            }
    }

    /** Loads children of a browsable Spotify [ListItem] (fetching up to [MAX_ITEMS_PER_FOLDER]). */
    fun loadChildren(
        remote: SpotifyAppRemote,
        parent: ListItem,
        onLoaded: (List<ListItem>) -> Unit,
        onError: (String) -> Unit,
    ) {
        remote.contentApi
            .getChildrenOfItem(parent, PAGE_SIZE, 0)
            .setResultCallback { firstPage ->
                val items = firstPage?.items?.filterNotNull().orEmpty()
                val total = firstPage?.total ?: items.size
                if (items.size >= PAGE_SIZE && total > items.size && items.size < MAX_ITEMS_PER_FOLDER) {
                    val remaining = (MAX_ITEMS_PER_FOLDER - items.size).coerceAtMost(PAGE_SIZE)
                    remote.contentApi
                        .getChildrenOfItem(parent, remaining, items.size)
                        .setResultCallback { secondPage ->
                            val combined = items + secondPage?.items?.filterNotNull().orEmpty()
                            main.post { onLoaded(combined) }
                        }
                        .setErrorCallback {
                            main.post { onLoaded(items) }
                        }
                } else {
                    main.post { onLoaded(items) }
                }
            }
            .setErrorCallback { err ->
                val msg = "Could not open '${parent.title}': ${err.message ?: err.javaClass.simpleName}"
                AppLog.w(msg)
                main.post { onError(msg) }
            }
    }

    /** Plays a Spotify [ListItem] in the background via `ContentApi.playContentItem` (with `PlayerApi.play` fallback). */
    fun playItem(
        remote: SpotifyAppRemote,
        item: ListItem,
        onResult: (Boolean, String?) -> Unit = { _, _ -> },
    ) {
        remote.contentApi
            .playContentItem(item)
            .setResultCallback {
                main.post { onResult(true, null) }
            }
            .setErrorCallback { err ->
                val uri = item.uri
                if (!uri.isNullOrBlank()) {
                    remote.playerApi
                        .play(uri)
                        .setResultCallback {
                            main.post { onResult(true, null) }
                        }
                        .setErrorCallback { playErr ->
                            val msg = playErr.message ?: err.message ?: "Spotify playback failed"
                            AppLog.w("Spotify playContentItem & play($uri) failed: $msg")
                            main.post { onResult(false, msg) }
                        }
                } else {
                    val msg = err.message ?: "Spotify playback failed"
                    AppLog.w("Spotify playContentItem failed: $msg")
                    main.post { onResult(false, msg) }
                }
            }
    }

    /** Loads a cached or remote Spotify cover art image asynchronously via `ImagesApi`. */
    fun loadImage(
        remote: SpotifyAppRemote,
        imageUri: ImageUri?,
        dimension: Image.Dimension = Image.Dimension.THUMBNAIL,
        onBitmap: (ImageBitmap?) -> Unit,
    ) {
        val raw = imageUri?.raw?.takeIf { it.isNotBlank() } ?: return
        val cacheKey = "$raw:${dimension.name}"
        imageCache.get(cacheKey)?.let { cached ->
            onBitmap(cached)
            return
        }
        remote.imagesApi
            .getImage(imageUri, dimension)
            .setResultCallback { bmp ->
                val img = bmp?.asImageBitmap()
                if (img != null) {
                    imageCache.put(cacheKey, img)
                }
                main.post { onBitmap(img) }
            }
            .setErrorCallback {
                // Non-fatal: keep placeholder icon if image fetch fails.
            }
    }

    fun getCachedImage(imageUri: ImageUri?, dimension: Image.Dimension = Image.Dimension.THUMBNAIL): ImageBitmap? {
        val raw = imageUri?.raw?.takeIf { it.isNotBlank() } ?: return null
        return imageCache.get("$raw:${dimension.name}")
    }

    fun play(): Boolean {
        val remote = appRemote?.takeIf { it.isConnected } ?: return false
        remote.playerApi.resume()
        return true
    }

    fun pause(): Boolean {
        val remote = appRemote?.takeIf { it.isConnected } ?: return false
        remote.playerApi.pause()
        return true
    }

    fun skipNext(): Boolean {
        val remote = appRemote?.takeIf { it.isConnected } ?: return false
        remote.playerApi.skipNext()
        return true
    }

    fun skipPrevious(): Boolean {
        val remote = appRemote?.takeIf { it.isConnected } ?: return false
        remote.playerApi.skipPrevious()
        return true
    }

    fun togglePlayPause(): Boolean {
        val remote = appRemote?.takeIf { it.isConnected } ?: return false
        val playing = _playerSnapshot.value?.isPlaying == true
        if (playing) {
            remote.playerApi.pause()
        } else {
            remote.playerApi.resume()
        }
        return true
    }

    fun playUri(uri: String): Boolean {
        val remote = appRemote?.takeIf { it.isConnected } ?: return false
        if (uri.isBlank()) return false
        remote.playerApi.play(uri)
        return true
    }

    /**
     * Attempts a silent background App Remote connection (`showAuthView = false`) and immediately
     * plays [uri] without ever launching the Spotify app UI. Must be called off the main thread.
     */
    fun connectAndPlayUriSilently(
        context: Context,
        uri: String,
        timeoutMs: Long = 3_500L,
    ): Boolean {
        if (uri.isBlank()) return false
        if (playUri(uri)) return true
        val appCtx = context.applicationContext
        val cfg = SpotifyAppRemoteConfig.ensureLoaded(appCtx)
        if (!cfg.isConfigured || !isSpotifyInstalled(appCtx)) return false
        if (Looper.myLooper() == Looper.getMainLooper()) return false

        val latch = java.util.concurrent.CountDownLatch(1)
        val played = java.util.concurrent.atomic.AtomicBoolean(false)
        connect(
            context = appCtx,
            showAuthView = false,
            onConnected = { remote ->
                val ok = try {
                    remote.playerApi.play(uri)
                    true
                } catch (_: Throwable) {
                    false
                }
                played.set(ok)
                latch.countDown()
            },
            onFailure = { _, _ ->
                latch.countDown()
            },
        )
        try {
            latch.await(timeoutMs, java.util.concurrent.TimeUnit.MILLISECONDS)
        } catch (_: InterruptedException) {
            Thread.currentThread().interrupt()
        }
        return played.get()
    }

    fun queueUri(
        uri: String,
        onResult: (Boolean, String?) -> Unit = { _, _ -> },
    ): Boolean {
        val remote = appRemote?.takeIf { it.isConnected } ?: return false
        if (uri.isBlank()) return false
        remote.playerApi
            .queue(uri)
            .setResultCallback { main.post { onResult(true, null) } }
            .setErrorCallback { err ->
                val msg = err.message ?: "Could not add to Spotify queue"
                AppLog.w("Spotify queue($uri) failed: $msg")
                main.post { onResult(false, msg) }
            }
        return true
    }

    fun seekTo(positionMs: Long): Boolean {
        val remote = appRemote?.takeIf { it.isConnected } ?: return false
        val clamped = positionMs.coerceAtLeast(0L)
        remote.playerApi.seekTo(clamped)
        _playerSnapshot.value = _playerSnapshot.value?.copy(positionMs = clamped)
        onSnapshotChanged?.invoke()
        return true
    }

    fun seekRelative(deltaMs: Long): Boolean {
        val remote = appRemote?.takeIf { it.isConnected } ?: return false
        remote.playerApi.seekToRelativePosition(deltaMs)
        _playerSnapshot.value?.let { snap ->
            val maxDur = snap.durationMs.takeIf { it > 0L } ?: Long.MAX_VALUE
            val nextPos = (snap.positionMs + deltaMs).coerceIn(0L, maxDur)
            _playerSnapshot.value = snap.copy(positionMs = nextPos)
            onSnapshotChanged?.invoke()
        }
        return true
    }

    fun toggleShuffle(): Boolean {
        val remote = appRemote?.takeIf { it.isConnected } ?: return false
        remote.playerApi.toggleShuffle()
        return true
    }

    fun toggleRepeat(): Boolean {
        val remote = appRemote?.takeIf { it.isConnected } ?: return false
        remote.playerApi.toggleRepeat()
        return true
    }

    fun setPodcastSpeed(speed: PlaybackSpeed.PodcastPlaybackSpeed): Boolean {
        val remote = appRemote?.takeIf { it.isConnected } ?: return false
        remote.playerApi.setPodcastPlaybackSpeed(speed)
        _playerSnapshot.value = _playerSnapshot.value?.copy(playbackSpeed = speedToFloat(speed))
        onSnapshotChanged?.invoke()
        return true
    }

    /** Cycles podcast playback speed through 0.5x..3.0x and returns the newly requested speed multiplier, or null if disconnected. */
    fun cyclePodcastSpeed(currentSpeed: Float): Float? {
        val next = nextPodcastSpeed(currentSpeed)
        return if (setPodcastSpeed(next)) speedToFloat(next) else null
    }

    /** Toggles saved/liked state in the user's Spotify library via App Remote `UserApi`. */
    fun toggleSaved(
        uri: String,
        currentlySaved: Boolean,
        onResult: (ok: Boolean, nowSaved: Boolean, error: String?) -> Unit = { _, _, _ -> },
    ): Boolean {
        val remote = appRemote?.takeIf { it.isConnected } ?: return false
        if (uri.isBlank()) return false
        val targetSaved = !currentlySaved
        val call = if (targetSaved) {
            remote.userApi.addToLibrary(uri)
        } else {
            remote.userApi.removeFromLibrary(uri)
        }
        call.setResultCallback {
            main.post {
                if (lastLibraryUri == uri || _playerSnapshot.value?.trackUri == uri) {
                    lastLibraryUri = uri
                    lastLibrarySaved = targetSaved
                    _playerSnapshot.value = _playerSnapshot.value?.copy(isSaved = targetSaved, canSave = true)
                    onSnapshotChanged?.invoke()
                }
                onResult(true, targetSaved, null)
            }
        }.setErrorCallback { err ->
            val msg = err.message ?: "Could not update Spotify library"
            AppLog.w("Spotify UserApi save($uri, $targetSaved) failed: $msg")
            main.post { onResult(false, currentlySaved, msg) }
        }
        return true
    }

    /** Attempts to load children of an arbitrary Spotify URI (e.g. album or podcast show) via `ContentApi`. */
    fun loadChildrenByUri(
        remote: SpotifyAppRemote,
        uri: String,
        title: String,
        onLoaded: (List<ListItem>) -> Unit,
        onError: (String) -> Unit,
    ) {
        val syntheticParent = ListItem(uri, uri, null, title, "", true, true)
        loadChildren(remote, syntheticParent, onLoaded, onError)
    }

    /** Pure helper: returns the next podcast playback speed in the car-friendly cycle. */
    fun nextPodcastSpeed(currentSpeed: Float): PlaybackSpeed.PodcastPlaybackSpeed {
        val ordered = listOf(
            PlaybackSpeed.PodcastPlaybackSpeed.PLAYBACK_SPEED_100 to 1.0f,
            PlaybackSpeed.PodcastPlaybackSpeed.PLAYBACK_SPEED_120 to 1.2f,
            PlaybackSpeed.PodcastPlaybackSpeed.PLAYBACK_SPEED_150 to 1.5f,
            PlaybackSpeed.PodcastPlaybackSpeed.PLAYBACK_SPEED_200 to 2.0f,
            PlaybackSpeed.PodcastPlaybackSpeed.PLAYBACK_SPEED_300 to 3.0f,
            PlaybackSpeed.PodcastPlaybackSpeed.PLAYBACK_SPEED_50 to 0.5f,
            PlaybackSpeed.PodcastPlaybackSpeed.PLAYBACK_SPEED_80 to 0.8f,
        )
        val idx = ordered.indexOfFirst { (_, v) -> kotlin.math.abs(v - currentSpeed) < 0.08f }
        val nextIdx = if (idx < 0) 1 else (idx + 1) % ordered.size
        return ordered[nextIdx].first
    }

    /** Pure helper: converts Spotify SDK [PlaybackSpeed.PodcastPlaybackSpeed] to a float multiplier. */
    fun speedToFloat(speed: PlaybackSpeed.PodcastPlaybackSpeed): Float = when (speed) {
        PlaybackSpeed.PodcastPlaybackSpeed.PLAYBACK_SPEED_50 -> 0.5f
        PlaybackSpeed.PodcastPlaybackSpeed.PLAYBACK_SPEED_80 -> 0.8f
        PlaybackSpeed.PodcastPlaybackSpeed.PLAYBACK_SPEED_100 -> 1.0f
        PlaybackSpeed.PodcastPlaybackSpeed.PLAYBACK_SPEED_120 -> 1.2f
        PlaybackSpeed.PodcastPlaybackSpeed.PLAYBACK_SPEED_150 -> 1.5f
        PlaybackSpeed.PodcastPlaybackSpeed.PLAYBACK_SPEED_200 -> 2.0f
        PlaybackSpeed.PodcastPlaybackSpeed.PLAYBACK_SPEED_300 -> 3.0f
    }

    /** Pure helper: maps Spotify SDK [Repeat] integer mode to [CarMediaHub.RepeatMode]. */
    fun mapSdkRepeat(repeat: Int): CarMediaHub.RepeatMode = when (repeat) {
        Repeat.ONE -> CarMediaHub.RepeatMode.ONE
        Repeat.ALL -> CarMediaHub.RepeatMode.ALL
        else -> CarMediaHub.RepeatMode.OFF
    }

    /** Pure helper: constructs a stable non-blank browse ID for a Spotify [ListItem]. */
    fun buildBrowseId(id: String?, uri: String?, title: String?): String =
        id?.trim().takeUnless { it.isNullOrEmpty() }
            ?: uri?.trim().takeUnless { it.isNullOrEmpty() }
            ?: title?.trim().takeUnless { it.isNullOrEmpty() }
            ?: "spotify-item"

    /** Pure helper: maps Spotify App Remote SDK exceptions into actionable user messages. */
    fun describeConnectionError(error: Throwable?, showAuthView: Boolean): String = when (error) {
        is CouldNotFindSpotifyApp ->
            "Spotify app is not installed on this phone."

        is NotLoggedInException ->
            "Sign in to the Spotify app on your phone first, then try again."

        is UserNotAuthorizedException ->
            if (showAuthView) {
                val detail = error.message?.trim().orEmpty()
                if (detail.isNotEmpty()) {
                    "Spotify requires browser authorization ($detail). Tap 'Sign In with Spotify (Browser)' to approve."
                } else {
                    "Spotify requires explicit authorization. Tap 'Sign In with Spotify (Browser)' to approve."
                }
            } else {
                "Spotify needs one-time sign-in on your phone — open CarClock Auto and tap 'Sign In with Spotify (Browser)'."
            }

        is AuthenticationFailedException -> {
            val detail = error.message?.trim().orEmpty()
            val suffix = if (detail.isNotEmpty()) " ($detail)" else ""
            "Spotify rejected the Client ID, Redirect URI, or Android package/SHA-1 fingerprint — verify your Spotify Developer Dashboard settings$suffix."
        }

        is OfflineModeException ->
            "Spotify is in Offline Mode — turn off Offline Mode to browse your library."

        is UnsupportedFeatureVersionException ->
            "Please update the Spotify app to the latest version."

        is SpotifyConnectionTerminatedException, is SpotifyDisconnectedException ->
            "Spotify connection closed — tap Retry to reconnect."

        else -> {
            val detail = error?.message?.trim().orEmpty()
            if (detail.isNotEmpty()) "Spotify App Remote error: $detail"
            else "Could not connect to Spotify App Remote."
        }
    }

    private fun subscribePlayerStateLocked(remote: SpotifyAppRemote) {
        runCatching { playerStateSubscription?.cancel() }
        playerStateSubscription = null
        try {
            val sub = remote.playerApi.subscribeToPlayerState()
            sub.setEventCallback { ps ->
                main.post {
                    if (appRemote !== remote) return@post
                    handlePlayerStateLocked(remote, ps)
                }
            }
            sub.setErrorCallback { err ->
                main.post {
                    if (appRemote !== remote) return@post
                    AppLog.w("Spotify PlayerState subscription error: ${err.message}")
                }
            }
            playerStateSubscription = sub
        } catch (e: Exception) {
            AppLog.w("Could not subscribe to Spotify PlayerState: ${e.message}")
        }
    }

    private fun subscribePlayerContextLocked(remote: SpotifyAppRemote) {
        runCatching { playerContextSubscription?.cancel() }
        playerContextSubscription = null
        try {
            val sub = remote.playerApi.subscribeToPlayerContext()
            sub.setEventCallback { ctx ->
                main.post {
                    if (appRemote !== remote) return@post
                    lastPlayerContext = ctx
                    val cur = _playerSnapshot.value ?: return@post
                    val ctxUri = ctx?.uri?.takeIf { it.isNotBlank() }
                    val ctxTitle = ctx?.title?.trim().orEmpty()
                    if (cur.contextUri != ctxUri || cur.contextTitle != ctxTitle) {
                        _playerSnapshot.value = cur.copy(
                            contextUri = ctxUri,
                            contextTitle = ctxTitle,
                        )
                        onSnapshotChanged?.invoke()
                    }
                }
            }
            sub.setErrorCallback { err ->
                main.post {
                    if (appRemote !== remote) return@post
                    AppLog.w("Spotify PlayerContext subscription error: ${err.message}")
                }
            }
            playerContextSubscription = sub
        } catch (e: Exception) {
            AppLog.w("Could not subscribe to Spotify PlayerContext: ${e.message}")
        }
    }

    private fun refreshLibraryStateLocked(remote: SpotifyAppRemote, trackUri: String) {
        lastLibraryUri = trackUri
        lastLibrarySaved = null
        lastLibraryCanAdd = true
        runCatching {
            remote.userApi
                .getLibraryState(trackUri)
                .setResultCallback { lib ->
                    main.post {
                        if (appRemote !== remote || lastLibraryUri != trackUri) return@post
                        lastLibrarySaved = lib?.isAdded
                        lastLibraryCanAdd = lib?.canAdd ?: true
                        val cur = _playerSnapshot.value
                        if (cur != null && cur.trackUri == trackUri) {
                            _playerSnapshot.value = cur.copy(
                                isSaved = lastLibrarySaved,
                                canSave = lastLibraryCanAdd,
                            )
                            onSnapshotChanged?.invoke()
                        }
                    }
                }
                .setErrorCallback { err ->
                    AppLog.w("Spotify getLibraryState($trackUri) error: ${err.message}")
                }
        }
    }

    private fun handlePlayerStateLocked(remote: SpotifyAppRemote, ps: PlayerState) {
        val wasPlaying = _playerSnapshot.value?.isPlaying == true
        val track = ps.track
        val title = track?.name?.trim().orEmpty().ifBlank { "Spotify" }
        val artist = track?.artist?.name?.trim().orEmpty()
        val album = track?.album?.name?.trim().orEmpty()
        val trackUri = track?.uri?.takeIf { it.isNotBlank() }
        val albumUri = track?.album?.uri?.takeIf { it.isNotBlank() }
        val playing = track != null && !ps.isPaused
        val rawImgUri = track?.imageUri?.raw?.takeIf { it.isNotBlank() }
        val isPodcast = track != null && (
            track.isPodcast ||
                track.isEpisode ||
                trackUri?.startsWith("spotify:episode:") == true ||
                albumUri?.startsWith("spotify:show:") == true
            )

        if (rawImgUri != lastTrackImageUri) {
            lastTrackImageUri = rawImgUri
            lastTrackArtwork = getCachedImage(track?.imageUri, Image.Dimension.SMALL)
            if (rawImgUri != null && lastTrackArtwork == null) {
                loadImage(remote, track.imageUri, Image.Dimension.SMALL) { bmp ->
                    if (lastTrackImageUri == rawImgUri && bmp != null) {
                        lastTrackArtwork = bmp
                        _playerSnapshot.value = _playerSnapshot.value?.copy(artwork = bmp)
                        onSnapshotChanged?.invoke()
                    }
                }
            }
        }

        if (trackUri != null && trackUri != lastLibraryUri) {
            refreshLibraryStateLocked(remote, trackUri)
        } else if (trackUri == null) {
            lastLibraryUri = null
            lastLibrarySaved = null
        }

        val restrictions = ps.playbackRestrictions
        val options = ps.playbackOptions
        val ctx = lastPlayerContext

        _playerSnapshot.value = CarMediaHub.PlaybackSnapshot(
            packageName = SpotifyAppRemoteConfig.SPOTIFY_PACKAGE,
            appLabel = "Spotify",
            title = title,
            subtitle = if (artist.isNotBlank()) "$artist • Spotify" else "Spotify",
            artist = artist,
            album = album,
            isPlaying = playing,
            canSkipPrevious = restrictions?.canSkipPrev ?: true,
            canSkipNext = restrictions?.canSkipNext ?: true,
            artwork = lastTrackArtwork,
            durationMs = (track?.duration ?: 0L).coerceAtLeast(0L),
            positionMs = ps.playbackPosition.coerceAtLeast(0L),
            trackUri = trackUri,
            albumUri = albumUri,
            contextUri = ctx?.uri?.takeIf { it.isNotBlank() },
            contextTitle = ctx?.title?.trim().orEmpty(),
            isPodcast = isPodcast,
            playbackSpeed = ps.playbackSpeed.takeIf { it > 0f } ?: 1.0f,
            isShuffling = options?.isShuffling ?: false,
            repeatMode = mapSdkRepeat(options?.repeatMode ?: Repeat.OFF),
            canSeek = restrictions?.canSeek ?: true,
            canToggleShuffle = restrictions?.canToggleShuffle ?: true,
            canToggleRepeat = (restrictions?.canRepeatContext ?: true) || (restrictions?.canRepeatTrack ?: true),
            isSaved = if (trackUri != null && trackUri == lastLibraryUri) lastLibrarySaved else null,
            canSave = trackUri != null && lastLibraryCanAdd,
        )
        onSnapshotChanged?.invoke()
        if (!wasPlaying && playing) {
            onPlaybackStarted?.invoke()
        }
    }

    private fun cancelPendingTimeoutLocked() {
        pendingTimeout?.let { main.removeCallbacks(it) }
        pendingTimeout = null
    }

    private fun disconnectLocked(clearSnapshot: Boolean) {
        connectAttemptId++
        cancelPendingTimeoutLocked()
        runCatching { playerStateSubscription?.cancel() }
        playerStateSubscription = null
        runCatching { playerContextSubscription?.cancel() }
        playerContextSubscription = null
        lastPlayerContext = null
        lastLibraryUri = null
        lastLibrarySaved = null
        lastLibraryCanAdd = true
        val remote = appRemote
        appRemote = null
        if (remote != null) {
            runCatching { SpotifyAppRemote.disconnect(remote) }
        }
        if (clearSnapshot) {
            lastTrackImageUri = null
            lastTrackArtwork = null
            _playerSnapshot.value = null
            onSnapshotChanged?.invoke()
        }
    }
}
