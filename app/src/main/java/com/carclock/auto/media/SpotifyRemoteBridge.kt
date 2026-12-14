package com.carclock.auto.media

import android.app.Activity
import android.content.Context
import android.content.Intent
import android.net.Uri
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
import com.spotify.protocol.types.PlayerState
import com.spotify.sdk.android.auth.AuthorizationClient
import com.spotify.sdk.android.auth.AuthorizationRequest
import com.spotify.sdk.android.auth.AuthorizationResponse
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow

/**
 * Manages the official Spotify Android App Remote SDK connection (`ContentApi`, `PlayerApi`,
 * and `ImagesApi`) so CarClock Auto can browse Spotify's library and trigger background playback
 * on unrooted phones without relying on Spotify's allowlist-locked `MediaBrowserService`.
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
        _state.value = _state.value.copy(
            configured = cfg.isConfigured,
            spotifyInstalled = installed,
            connected = connected,
            authorized = cfg.authorizedOnce || connected,
            statusText = when {
                !installed -> "Spotify app not installed"
                !cfg.isConfigured -> "Add your Spotify Client ID to enable browsing"
                connected -> "Connected to Spotify App Remote"
                cfg.authorizedOnce -> "Ready (authorized — connects automatically in car)"
                else -> "Client ID saved — tap Connect & Authorize Spotify"
            },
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
                                AppLog.i("Connected to Spotify App Remote")
                                _state.value = BridgeState(
                                    configured = true,
                                    spotifyInstalled = true,
                                    connected = true,
                                    connecting = false,
                                    authorized = true,
                                    statusText = "Connected to Spotify App Remote",
                                    lastError = null,
                                )
                                onConnected(remote)
                            }
                        }

                        override fun onFailure(error: Throwable) {
                            main.post {
                                if (attemptId != connectAttemptId) return@post
                                cancelPendingTimeoutLocked()
                                if (error is UserNotAuthorizedException) {
                                    SpotifyAppRemoteConfig.markAuthorized(appCtx, false)
                                }
                                val msg = describeConnectionError(error, showAuthView)
                                AppLog.w("SpotifyAppRemote connection failed: ${error.javaClass.simpleName}: ${error.message}")
                                _state.value = BridgeState(
                                    configured = true,
                                    spotifyInstalled = installed,
                                    connected = false,
                                    connecting = false,
                                    authorized = if (error is UserNotAuthorizedException) false else cfg.authorizedOnce,
                                    statusText = msg,
                                    lastError = msg,
                                )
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

    /**
     * Creates a foreground Spotify Authorization Activity intent (`com.spotify.android:auth:5.0.0`)
     * requesting the `app-remote-control` scope.
     *
     * On Android 14+, Spotify's background App Remote service is blocked from popping up its own
     * consent dialog via `showAuthView(true)`; launching auth from our foreground [Activity] avoids
     * Android's Background Activity Launch restrictions.
     */
    fun createForegroundAuthIntent(
        activity: Activity,
        clientId: String,
        redirectUri: String,
    ): Result<Intent> = runCatching {
        val cleanClientId = SpotifyAppRemoteConfig.normalizeClientId(clientId)
        val cleanRedirectUri = SpotifyAppRemoteConfig.normalizeRedirectUri(redirectUri)
        val viewIntent = Intent(Intent.ACTION_VIEW, Uri.parse(cleanRedirectUri)).apply {
            setPackage(activity.packageName)
        }
        val resolved = activity.packageManager.queryIntentActivities(viewIntent, 0)
        val handlesRedirect = resolved.any {
            it.activityInfo?.name == "com.spotify.sdk.android.auth.browser.RedirectUriReceiverActivity"
        }
        require(handlesRedirect) {
            "Redirect URI must be '${SpotifyAppRemoteConfig.DEFAULT_REDIRECT_URI}' for Spotify foreground login (also add it in Spotify Developer Dashboard)."
        }

        val request = AuthorizationRequest.Builder(
            cleanClientId,
            AuthorizationResponse.Type.TOKEN,
            cleanRedirectUri,
        )
            .setScopes(arrayOf("app-remote-control"))
            .setShowDialog(true)
            .build()
        AuthorizationClient.createLoginActivityIntent(activity, request)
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
                    "Spotify requires foreground authorization ($detail). Use 'Spotify Login' to approve."
                } else {
                    "Spotify requires explicit authorization. Tap 'Spotify Login' to approve."
                }
            } else {
                "Spotify needs one-time approval on your phone — open CarClock Auto and tap 'Connect & Authorize Spotify'."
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

    private fun handlePlayerStateLocked(remote: SpotifyAppRemote, ps: PlayerState) {
        val wasPlaying = _playerSnapshot.value?.isPlaying == true
        val track = ps.track
        val title = track?.name?.trim().orEmpty().ifBlank { "Spotify" }
        val artist = track?.artist?.name?.trim().orEmpty()
        val album = track?.album?.name?.trim().orEmpty()
        val playing = track != null && !ps.isPaused
        val rawImgUri = track?.imageUri?.raw?.takeIf { it.isNotBlank() }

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

        _playerSnapshot.value = CarMediaHub.PlaybackSnapshot(
            packageName = SpotifyAppRemoteConfig.SPOTIFY_PACKAGE,
            appLabel = "Spotify",
            title = title,
            subtitle = if (artist.isNotBlank()) "$artist • Spotify" else "Spotify",
            artist = artist,
            album = album,
            isPlaying = playing,
            canSkipPrevious = ps.playbackRestrictions?.canSkipPrev ?: true,
            canSkipNext = ps.playbackRestrictions?.canSkipNext ?: true,
            artwork = lastTrackArtwork,
            durationMs = (track?.duration ?: 0L).coerceAtLeast(0L),
            positionMs = ps.playbackPosition.coerceAtLeast(0L),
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
