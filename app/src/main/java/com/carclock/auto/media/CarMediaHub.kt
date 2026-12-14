package com.carclock.auto.media

import android.content.Context
import android.graphics.Bitmap
import android.media.MediaDescription
import android.media.MediaMetadata
import android.media.browse.MediaBrowser
import android.media.session.MediaController
import android.media.session.MediaSession
import android.media.session.MediaSessionManager
import android.media.session.PlaybackState
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.view.KeyEvent
import androidx.compose.ui.graphics.ImageBitmap
import androidx.compose.ui.graphics.asImageBitmap
import com.carclock.auto.AppLog
import com.carclock.auto.media.MediaAppDiscovery.MediaAppEntry
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlin.math.roundToInt

/**
 * Central hub for Android's Media Control (`MediaSessionManager` / `MediaController`) and
 * Media Enumeration (`MediaBrowser` / `MediaBrowserService`) APIs.
 *
 * Allows the car screen to:
 * 1. Discover installed media apps (`MediaBrowserService` / `MediaLibraryService`) and active
 *    media sessions (`MediaSessionManager`),
 * 2. Browse an app's media tree (playlists, albums, podcasts, stations) right inside the car UI
 *    and trigger background playback via `playFromMediaId(...)`,
 * 3. Display live Now Playing metadata/artwork and send Play/Pause/Next/Previous transport commands
 *    (including steering-wheel media keys) without ever launching an app on the phone screen.
 */
object CarMediaHub {

    data class PlaybackSnapshot(
        val packageName: String,
        val appLabel: String,
        val title: String,
        val subtitle: String,
        val isPlaying: Boolean,
        val canSkipPrevious: Boolean,
        val canSkipNext: Boolean,
        val artwork: ImageBitmap? = null,
        val durationMs: Long = 0L,
        val positionMs: Long = 0L,
    )

    data class BrowseNode(
        val mediaId: String,
        val title: String,
    )

    data class BrowseItem(
        val mediaId: String,
        val title: String,
        val subtitle: String,
        val isBrowsable: Boolean,
        val isPlayable: Boolean,
        val icon: ImageBitmap? = null,
        val extras: Bundle? = null,
    )

    data class BrowserState(
        val app: MediaAppEntry? = null,
        val connecting: Boolean = false,
        val loadingChildren: Boolean = false,
        val error: String? = null,
        val stack: List<BrowseNode> = emptyList(),
        val items: List<BrowseItem> = emptyList(),
    )

    private val main = Handler(Looper.getMainLooper())

    private val _mediaApps = MutableStateFlow<List<MediaAppEntry>>(emptyList())
    val mediaApps: StateFlow<List<MediaAppEntry>> = _mediaApps.asStateFlow()

    private val _nowPlaying = MutableStateFlow<PlaybackSnapshot?>(null)
    val nowPlaying: StateFlow<PlaybackSnapshot?> = _nowPlaying.asStateFlow()

    private val _sessionAccessGranted = MutableStateFlow(false)
    val sessionAccessGranted: StateFlow<Boolean> = _sessionAccessGranted.asStateFlow()

    private val _browserState = MutableStateFlow(BrowserState())
    val browserState: StateFlow<BrowserState> = _browserState.asStateFlow()

    private var appContext: Context? = null
    private var browsableApps: List<MediaAppEntry> = emptyList()
    private var sessionListenerRegistered = false
    private var preferredPackage: String? = null

    private val activeControllers = LinkedHashMap<MediaSession.Token, TrackedSession>()
    private var browser: MediaBrowser? = null
    private var browserController: MediaController? = null
    private var browserControllerCallback: MediaController.Callback? = null
    private var subscribedParentId: String? = null
    private var activeSubscriptionCallback: MediaBrowser.SubscriptionCallback? = null

    private class TrackedSession(
        val controller: MediaController,
        val appLabel: String,
        val callback: MediaController.Callback,
        var snapshot: PlaybackSnapshot,
    )

    private val sessionsChangedListener = MediaSessionManager.OnActiveSessionsChangedListener { controllers ->
        main.post {
            val ctx = appContext ?: return@post
            updateActiveControllers(ctx, controllers.orEmpty())
        }
    }

    /** Discovers browsable media apps and attaches the `MediaSessionManager` listener if permitted. */
    fun refresh(context: Context) {
        val appCtx = context.applicationContext
        appContext = appCtx
        Thread({
            val discovered = MediaAppDiscovery.discoverBrowsableApps(appCtx)
            main.post {
                browsableApps = discovered
                ensureSessionListener(appCtx)
                rebuildMergedApps(appCtx)
            }
        }, "carclock-media-scan").start()
    }

    /** Re-attaches `MediaSessionManager` once Notification Access is granted. */
    fun refreshSessions(context: Context) {
        val appCtx = context.applicationContext
        appContext = appCtx
        main.post {
            ensureSessionListener(appCtx)
            rebuildMergedApps(appCtx)
        }
    }

    /** Connects to [app]'s `MediaBrowserService` and loads its browsable root. */
    fun openMediaApp(context: Context, app: MediaAppEntry) {
        val appCtx = context.applicationContext
        appContext = appCtx
        preferredPackage = app.packageName

        val service = app.browserService
        if (service == null) {
            // Session-only app: switch active controls to this app's MediaController.
            main.post {
                selectNowPlaying()
            }
            return
        }

        main.post {
            disconnectBrowserLocked()
            _browserState.value = BrowserState(app = app, connecting = true)
            val hints = buildRootHints(appCtx)
            lateinit var mb: MediaBrowser
            val connectionCb = object : MediaBrowser.ConnectionCallback() {
                override fun onConnected() {
                    if (browser !== mb) return
                    AppLog.i("Connected MediaBrowser to ${app.label} (root=${mb.root})")
                    attachBrowserControllerLocked(appCtx, app, mb.sessionToken)
                    val rootNode = BrowseNode(mediaId = mb.root, title = app.label)
                    _browserState.value = BrowserState(
                        app = app,
                        connecting = false,
                        loadingChildren = true,
                        stack = listOf(rootNode),
                    )
                    subscribeNodeLocked(mb, rootNode.mediaId)
                }

                override fun onConnectionFailed() {
                    if (browser !== mb) return
                    AppLog.w("MediaBrowser connection refused by ${app.label}")
                    _browserState.value = BrowserState(
                        app = app,
                        connecting = false,
                        error = "${app.label} refused media browsing. Open it once or use Play/Pause controls.",
                    )
                }

                override fun onConnectionSuspended() {
                    if (browser !== mb) return
                    _browserState.value = _browserState.value.copy(
                        connecting = false,
                        loadingChildren = false,
                        error = "Connection to ${app.label} paused",
                    )
                }
            }

            try {
                mb = MediaBrowser(appCtx, service, connectionCb, hints)
                browser = mb
                mb.connect()
            } catch (e: Exception) {
                AppLog.w("MediaBrowser connect error for ${app.label}: ${e.message}", e)
                _browserState.value = BrowserState(
                    app = app,
                    connecting = false,
                    error = "Could not connect to ${app.label}: ${e.message}",
                )
            }
        }
    }

    /** Navigates into a browsable folder item inside the currently connected `MediaBrowser`. */
    fun openFolder(item: BrowseItem) {
        if (!item.isBrowsable) return
        main.post {
            val mb = browser ?: return@post
            if (!mb.isConnected) return@post
            val current = _browserState.value
            val nextStack = current.stack + BrowseNode(item.mediaId, item.title)
            _browserState.value = current.copy(
                loadingChildren = true,
                error = null,
                stack = nextStack,
                items = emptyList(),
            )
            subscribeNodeLocked(mb, item.mediaId)
        }
    }

    /** Pops one folder level up, or exits back to the Media Apps grid when at the root. */
    fun navigateUp() {
        main.post {
            val current = _browserState.value
            if (current.stack.size <= 1) {
                disconnectBrowserLocked()
                _browserState.value = BrowserState()
                return@post
            }
            val mb = browser
            if (mb == null || !mb.isConnected) {
                disconnectBrowserLocked()
                _browserState.value = BrowserState()
                return@post
            }
            val nextStack = current.stack.dropLast(1)
            val parent = nextStack.last()
            _browserState.value = current.copy(
                loadingChildren = true,
                error = null,
                stack = nextStack,
                items = emptyList(),
            )
            subscribeNodeLocked(mb, parent.mediaId)
        }
    }

    /** Reloads the currently open folder inside the active `MediaBrowser`. */
    fun refreshCurrentFolder() {
        main.post {
            val mb = browser ?: return@post
            val node = _browserState.value.stack.lastOrNull() ?: return@post
            if (!mb.isConnected) return@post
            _browserState.value = _browserState.value.copy(loadingChildren = true, error = null)
            subscribeNodeLocked(mb, node.mediaId)
        }
    }

    /** Closes the Media Library Browser view and returns to the Media Apps grid. */
    fun closeBrowser() {
        main.post {
            disconnectBrowserLocked()
            _browserState.value = BrowserState()
        }
    }

    /** Plays a playable [BrowseItem] directly in the background via `MediaController.TransportControls`. */
    fun playItem(item: BrowseItem) {
        if (!item.isPlayable) return
        main.post {
            val ctrl = browserController ?: currentActiveControllerLocked() ?: return@post
            AppLog.i("Playing media item '${item.title}' (${item.mediaId})")
            runCatching {
                ctrl.transportControls.playFromMediaId(item.mediaId, item.extras)
            }.onFailure { e ->
                AppLog.w("playFromMediaId failed: ${e.message}")
                runCatching { ctrl.transportControls.play() }
            }
        }
    }

    /** Sends Play or Pause to the active media controller. */
    fun togglePlayPause() {
        main.post {
            val ctrl = currentActiveControllerLocked() ?: return@post
            val playing = isPlayingState(ctrl.playbackState?.state ?: PlaybackState.STATE_NONE)
            runCatching {
                if (playing) ctrl.transportControls.pause() else ctrl.transportControls.play()
            }
        }
    }

    fun skipNext() {
        main.post {
            val ctrl = currentActiveControllerLocked() ?: return@post
            runCatching { ctrl.transportControls.skipToNext() }
        }
    }

    fun skipPrevious() {
        main.post {
            val ctrl = currentActiveControllerLocked() ?: return@post
            runCatching { ctrl.transportControls.skipToPrevious() }
        }
    }

    /** Handles steering-wheel / head-unit hardware media keys without touching the phone screen. */
    fun handleMediaKey(keyCode: Int): Boolean = when (keyCode) {
        KeyEvent.KEYCODE_MEDIA_PLAY_PAUSE -> {
            togglePlayPause(); true
        }

        KeyEvent.KEYCODE_MEDIA_PLAY -> {
            main.post { runCatching { currentActiveControllerLocked()?.transportControls?.play() } }
            true
        }

        KeyEvent.KEYCODE_MEDIA_PAUSE -> {
            main.post { runCatching { currentActiveControllerLocked()?.transportControls?.pause() } }
            true
        }

        KeyEvent.KEYCODE_MEDIA_NEXT -> {
            skipNext(); true
        }

        KeyEvent.KEYCODE_MEDIA_PREVIOUS -> {
            skipPrevious(); true
        }

        else -> false
    }

    private fun ensureSessionListener(context: Context) {
        val msm = context.getSystemService(MediaSessionManager::class.java) ?: return
        val listenerComponent = CarMediaNotificationListener.componentName(context)
        try {
            if (!sessionListenerRegistered) {
                msm.addOnActiveSessionsChangedListener(sessionsChangedListener, listenerComponent, main)
                sessionListenerRegistered = true
            }
            val list = msm.getActiveSessions(listenerComponent)
            _sessionAccessGranted.value = true
            updateActiveControllers(context, list)
        } catch (_: SecurityException) {
            sessionListenerRegistered = false
            _sessionAccessGranted.value = false
            clearActiveControllersLocked()
        }
    }

    private fun updateActiveControllers(context: Context, controllers: List<MediaController>) {
        val filtered = controllers.filter { it.packageName != context.packageName }
        val nextTokens = filtered.map { it.sessionToken }.toSet()

        val stale = activeControllers.keys.filter { it !in nextTokens }
        for (token in stale) {
            activeControllers.remove(token)?.let { tracked ->
                runCatching { tracked.controller.unregisterCallback(tracked.callback) }
            }
        }

        for (ctrl in filtered) {
            if (ctrl.sessionToken in activeControllers) continue
            val label = resolveAppLabel(context, ctrl.packageName)
            lateinit var tracked: TrackedSession
            val cb = object : MediaController.Callback() {
                override fun onPlaybackStateChanged(state: PlaybackState?) {
                    tracked.snapshot = snapshotOf(ctrl, label)
                    rebuildMergedApps(context)
                    selectNowPlaying()
                }

                override fun onMetadataChanged(metadata: MediaMetadata?) {
                    tracked.snapshot = snapshotOf(ctrl, label)
                    selectNowPlaying()
                }

                override fun onSessionDestroyed() {
                    activeControllers.remove(ctrl.sessionToken)
                    rebuildMergedApps(context)
                    selectNowPlaying()
                }
            }
            tracked = TrackedSession(
                controller = ctrl,
                appLabel = label,
                callback = cb,
                snapshot = snapshotOf(ctrl, label),
            )
            runCatching { ctrl.registerCallback(cb, main) }
            activeControllers[ctrl.sessionToken] = tracked
        }

        rebuildMergedApps(context)
        selectNowPlaying()
    }

    private fun clearActiveControllersLocked() {
        for (tracked in activeControllers.values) {
            runCatching { tracked.controller.unregisterCallback(tracked.callback) }
        }
        activeControllers.clear()
        selectNowPlaying()
    }

    private fun attachBrowserControllerLocked(
        context: Context,
        app: MediaAppEntry,
        token: MediaSession.Token,
    ) {
        detachBrowserControllerLocked()
        val ctrl = MediaController(context, token)
        val cb = object : MediaController.Callback() {
            override fun onPlaybackStateChanged(state: PlaybackState?) = selectNowPlaying()
            override fun onMetadataChanged(metadata: MediaMetadata?) = selectNowPlaying()
        }
        runCatching { ctrl.registerCallback(cb, main) }
        browserController = ctrl
        browserControllerCallback = cb
        preferredPackage = app.packageName
        selectNowPlaying()
    }

    private fun detachBrowserControllerLocked() {
        val ctrl = browserController
        val cb = browserControllerCallback
        browserController = null
        browserControllerCallback = null
        if (ctrl != null && cb != null) {
            runCatching { ctrl.unregisterCallback(cb) }
        }
    }

    private fun subscribeNodeLocked(mb: MediaBrowser, parentId: String) {
        unsubscribeLocked(mb)
        val subCb = object : MediaBrowser.SubscriptionCallback() {
            override fun onChildrenLoaded(parent: String, children: MutableList<MediaBrowser.MediaItem>) {
                if (browser !== mb || subscribedParentId != parent) return
                val mapped = children.mapNotNull(::mapMediaItem)
                _browserState.value = _browserState.value.copy(
                    loadingChildren = false,
                    error = if (mapped.isEmpty()) "No items in this folder" else null,
                    items = mapped,
                )
            }

            override fun onError(parent: String) {
                if (browser !== mb || subscribedParentId != parent) return
                _browserState.value = _browserState.value.copy(
                    loadingChildren = false,
                    error = "Could not load items from media app",
                )
            }
        }
        subscribedParentId = parentId
        activeSubscriptionCallback = subCb
        runCatching { mb.subscribe(parentId, subCb) }.onFailure { e ->
            _browserState.value = _browserState.value.copy(
                loadingChildren = false,
                error = "Browse failed: ${e.message}",
            )
        }
    }

    private fun unsubscribeLocked(mb: MediaBrowser) {
        val prevParent = subscribedParentId
        val prevCb = activeSubscriptionCallback
        subscribedParentId = null
        activeSubscriptionCallback = null
        if (prevParent != null && prevCb != null) {
            runCatching { mb.unsubscribe(prevParent, prevCb) }
        }
    }

    private fun disconnectBrowserLocked() {
        val mb = browser
        browser = null
        if (mb != null) {
            unsubscribeLocked(mb)
            runCatching { mb.disconnect() }
        }
        detachBrowserControllerLocked()
        selectNowPlaying()
    }

    private fun rebuildMergedApps(context: Context) {
        val sessionEntries = activeControllers.values.map { tracked ->
            MediaAppDiscovery.loadAppEntryForPackage(
                context = context,
                packageName = tracked.controller.packageName,
                isPlaying = tracked.snapshot.isPlaying,
            )
        }
        _mediaApps.value = MediaAppDiscovery.mergeMediaApps(browsableApps, sessionEntries)
    }

    private fun selectNowPlaying() {
        val candidates = ArrayList<PlaybackSnapshot>()
        browserController?.let { ctrl ->
            val label = _browserState.value.app?.label ?: appContext?.let { resolveAppLabel(it, ctrl.packageName) } ?: ctrl.packageName
            candidates += snapshotOf(ctrl, label)
        }
        for (tracked in activeControllers.values) {
            if (candidates.none { it.packageName == tracked.snapshot.packageName }) {
                candidates += tracked.snapshot
            }
        }
        _nowPlaying.value = selectPrimarySnapshot(candidates, preferredPackage)
    }

    private fun currentActiveControllerLocked(): MediaController? {
        val targetPkg = _nowPlaying.value?.packageName ?: preferredPackage
        if (targetPkg != null) {
            browserController?.takeIf { it.packageName == targetPkg }?.let { return it }
            activeControllers.values.firstOrNull { it.controller.packageName == targetPkg }?.let { return it.controller }
        }
        return activeControllers.values.firstOrNull { it.snapshot.isPlaying }?.controller
            ?: browserController
            ?: activeControllers.values.firstOrNull()?.controller
    }

    private fun mapMediaItem(item: MediaBrowser.MediaItem): BrowseItem? {
        val id = item.mediaId ?: return null
        val desc: MediaDescription = item.description
        val title = desc.title?.toString()?.trim().orEmpty().ifBlank { id }
        val subtitle = desc.subtitle?.toString()?.trim().orEmpty()
        val icon = desc.iconBitmap?.asImageBitmap()
        return BrowseItem(
            mediaId = id,
            title = title,
            subtitle = subtitle,
            isBrowsable = item.isBrowsable,
            isPlayable = item.isPlayable,
            icon = icon,
            extras = desc.extras,
        )
    }

    private fun snapshotOf(ctrl: MediaController, appLabel: String): PlaybackSnapshot {
        val ps = ctrl.playbackState
        val md = ctrl.metadata
        val st = ps?.state ?: PlaybackState.STATE_NONE
        val actions = ps?.actions ?: 0L
        val title = (md?.getString(MediaMetadata.METADATA_KEY_TITLE)
            ?: md?.description?.title)?.toString()?.trim().orEmpty().ifBlank { appLabel }
        val artist = (md?.getString(MediaMetadata.METADATA_KEY_ARTIST)
            ?: md?.getString(MediaMetadata.METADATA_KEY_ALBUM_ARTIST)
            ?: md?.description?.subtitle)?.toString()?.trim().orEmpty()
        val bitmap: Bitmap? = md?.getBitmap(MediaMetadata.METADATA_KEY_ALBUM_ART)
            ?: md?.getBitmap(MediaMetadata.METADATA_KEY_ART)
            ?: md?.getBitmap(MediaMetadata.METADATA_KEY_DISPLAY_ICON)
        return PlaybackSnapshot(
            packageName = ctrl.packageName,
            appLabel = appLabel,
            title = title,
            subtitle = if (artist.isNotBlank()) "$artist • $appLabel" else appLabel,
            isPlaying = isPlayingState(st),
            canSkipPrevious = (actions and PlaybackState.ACTION_SKIP_TO_PREVIOUS) != 0L,
            canSkipNext = (actions and PlaybackState.ACTION_SKIP_TO_NEXT) != 0L,
            artwork = bitmap?.asImageBitmap(),
            durationMs = (md?.getLong(MediaMetadata.METADATA_KEY_DURATION) ?: 0L).coerceAtLeast(0L),
            positionMs = (ps?.position ?: 0L).coerceAtLeast(0L),
        )
    }

    private fun resolveAppLabel(context: Context, packageName: String): String =
        runCatching {
            val pm = context.packageManager
            pm.getApplicationLabel(pm.getApplicationInfo(packageName, 0)).toString().trim()
        }.getOrNull().orEmpty().ifBlank { packageName }

    private fun buildRootHints(context: Context): Bundle = Bundle().apply {
        putBoolean("android.media.browse.SEARCH_SUPPORTED", true)
        putBoolean("android.media.browse.CONTENT_STYLE_SUPPORTED", true)
        putInt(
            "androidx.media.MediaBrowserCompat.Extras.KEY_ROOT_CHILDREN_SUPPORTED_FLAGS",
            MediaBrowser.MediaItem.FLAG_BROWSABLE,
        )
        putInt("android.media.extras.MEDIA_ART_SIZE_HINT_PIXELS", 256)
        putInt(
            "com.google.android.gms.car.media.BrowserIconSize",
            (64f * context.resources.displayMetrics.density).roundToInt(),
        )
    }

    /** Pure helper: true when a [PlaybackState] state represents active playback or buffering. */
    fun isPlayingState(state: Int): Boolean =
        state == PlaybackState.STATE_PLAYING ||
            state == PlaybackState.STATE_BUFFERING ||
            state == PlaybackState.STATE_FAST_FORWARDING ||
            state == PlaybackState.STATE_REWINDING

    /**
     * Pure helper: selects the primary Now-Playing snapshot—preferring an actively playing
     * session, then the user's preferred app package, then the first available session.
     */
    fun selectPrimarySnapshot(
        snapshots: List<PlaybackSnapshot>,
        preferredPackage: String?,
    ): PlaybackSnapshot? {
        if (snapshots.isEmpty()) return null
        return snapshots.firstOrNull { it.isPlaying && it.packageName == preferredPackage }
            ?: snapshots.firstOrNull { it.isPlaying }
            ?: snapshots.firstOrNull { it.packageName == preferredPackage }
            ?: snapshots.first()
    }
}
