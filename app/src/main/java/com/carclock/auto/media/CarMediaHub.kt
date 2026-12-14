package com.carclock.auto.media

import android.content.Context
import android.graphics.Bitmap
import android.media.AudioManager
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
import android.os.SystemClock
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
 *    and trigger background playback via `playFromMediaId(mediaId, null)`,
 * 3. Display live Now Playing metadata/artwork and send Play/Pause/Next/Previous transport commands
 *    (with `AudioManager.dispatchMediaKeyEvent` fallback) without ever launching phone activities,
 * 4. Coordinate cleanly with AAP audio focus (pausing on car focus loss, resuming on regain, and
 *    proactively requesting car audio focus on Play/Skip actions).
 */
object CarMediaHub {

    data class PlaybackSnapshot(
        val packageName: String,
        val appLabel: String,
        val title: String,
        val subtitle: String,
        val artist: String = "",
        val album: String = "",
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
        val sessionOnly: Boolean = false,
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

    private val _actionStatus = MutableStateFlow<String?>(null)
    val actionStatus: StateFlow<String?> = _actionStatus.asStateFlow()

    /** Hook invoked whenever the user triggers Play/Next/Prev/Item playback so AAP audio focus is requested. */
    @Volatile
    var onUserPlaybackRequested: (() -> Unit)? = null

    /** Hook invoked whenever Now Playing snapshot changes so [CarClockSession] can sync MediaPlaybackChannel. */
    @Volatile
    var onNowPlayingUpdated: ((PlaybackSnapshot?) -> Unit)? = null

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

    private val clearActionStatus = Runnable { _actionStatus.value = null }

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

    /** Connects to [app]'s `MediaBrowserService` (or opens its session controls view if session-only). */
    fun openMediaApp(context: Context, app: MediaAppEntry) {
        val appCtx = context.applicationContext
        appContext = appCtx
        preferredPackage = app.packageName

        val service = app.browserService
        if (service == null) {
            // Session-only app: open the dedicated Media Controls panel for this app.
            main.post {
                selectNowPlaying()
                _browserState.value = BrowserState(
                    app = app,
                    sessionOnly = true,
                    stack = listOf(BrowseNode(mediaId = "__session__", title = app.label)),
                )
                postActionStatus("Opened ${app.label} controls")
            }
            return
        }

        main.post {
            disconnectBrowserOnlyLocked()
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
                    selectNowPlaying()
                    _browserState.value = BrowserState(
                        app = app,
                        sessionOnly = true,
                        connecting = false,
                        error = "${app.label} restricts third-party library browsing — use Play/Pause/Skip controls below.",
                        stack = listOf(BrowseNode(mediaId = "__session__", title = app.label)),
                    )
                }

                override fun onConnectionSuspended() {
                    if (browser !== mb) return
                    _browserState.value = _browserState.value.copy(
                        connecting = false,
                        loadingChildren = false,
                        error = "Connection to ${app.label} paused — use transport controls below or Retry.",
                    )
                }
            }

            try {
                mb = MediaBrowser(appCtx, service, connectionCb, hints)
                browser = mb
                mb.connect()
            } catch (e: Exception) {
                AppLog.w("MediaBrowser connect error for ${app.label}: ${e.message}", e)
                selectNowPlaying()
                _browserState.value = BrowserState(
                    app = app,
                    sessionOnly = true,
                    connecting = false,
                    error = "Could not browse ${app.label} (${e.message}) — use transport controls below.",
                    stack = listOf(BrowseNode(mediaId = "__session__", title = app.label)),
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
    fun navigateUp(): Boolean {
        val current = _browserState.value
        if (current.app == null) return false
        main.post {
            val latest = _browserState.value
            if (latest.stack.size <= 1 || latest.sessionOnly) {
                // Keep browserController alive when backing out so Now Playing transport controls keep working.
                disconnectBrowserOnlyLocked()
                _browserState.value = BrowserState()
                return@post
            }
            val mb = browser
            if (mb == null || !mb.isConnected) {
                disconnectBrowserOnlyLocked()
                _browserState.value = BrowserState()
                return@post
            }
            val nextStack = latest.stack.dropLast(1)
            val parent = nextStack.last()
            _browserState.value = latest.copy(
                loadingChildren = true,
                error = null,
                stack = nextStack,
                items = emptyList(),
            )
            subscribeNodeLocked(mb, parent.mediaId)
        }
        return true
    }

    /** Reloads the currently open folder (or retries connecting if browse failed). */
    fun refreshCurrentFolder() {
        main.post {
            val state = _browserState.value
            val app = state.app ?: return@post
            val mb = browser
            if (mb == null || !mb.isConnected) {
                val ctx = appContext ?: return@post
                if (app.browserService != null) {
                    openMediaApp(ctx, app)
                } else {
                    refreshSessions(ctx)
                }
                return@post
            }
            val node = state.stack.lastOrNull() ?: return@post
            _browserState.value = state.copy(loadingChildren = true, error = null)
            subscribeNodeLocked(mb, node.mediaId)
        }
    }

    /** Closes the Media Library Browser view and returns to the Media Apps grid. */
    fun closeBrowser() {
        main.post {
            disconnectBrowserOnlyLocked()
            _browserState.value = BrowserState()
        }
    }

    /** Plays a playable [BrowseItem] directly in the background via `MediaController.TransportControls`. */
    fun playItem(item: BrowseItem) {
        if (!item.isPlayable) return
        onUserPlaybackRequested?.invoke()
        main.post {
            val ctrl = browserController ?: currentActiveControllerLocked()
            if (ctrl == null) {
                postActionStatus("No active media controller — sending media Play key")
                dispatchGlobalMediaKey(KeyEvent.KEYCODE_MEDIA_PLAY)
                return@post
            }
            AppLog.i("Playing media item '${item.title}' (${item.mediaId})")
            postActionStatus("Playing ${item.title}…")
            // Pass null extras like Android Auto / AARE so apps don't reject custom Parcelable extras.
            val ok = runCatching {
                ctrl.transportControls.playFromMediaId(item.mediaId, null)
            }.isSuccess
            if (!ok) {
                runCatching {
                    ctrl.transportControls.prepareFromMediaId(item.mediaId, null)
                    ctrl.transportControls.play()
                }.onFailure { e ->
                    AppLog.w("playFromMediaId failed: ${e.message}")
                    runCatching { ctrl.transportControls.play() }
                }
            }
        }
    }

    /** Sends Play or Pause to the active media controller (with global media key fallback). */
    fun togglePlayPause() {
        main.post {
            val ctrl = currentActiveControllerLocked()
            if (ctrl == null) {
                onUserPlaybackRequested?.invoke()
                postActionStatus("Sent Play/Pause key")
                dispatchGlobalMediaKey(KeyEvent.KEYCODE_MEDIA_PLAY_PAUSE)
                return@post
            }
            val state = ctrl.playbackState?.state ?: PlaybackState.STATE_NONE
            val playing = isPlayingState(state)
            if (playing) {
                postActionStatus("Paused")
                runCatching { ctrl.transportControls.pause() }
                    .onFailure { sendMediaButton(ctrl, KeyEvent.KEYCODE_MEDIA_PAUSE) }
            } else {
                onUserPlaybackRequested?.invoke()
                postActionStatus("Playing…")
                runCatching { ctrl.transportControls.play() }
                    .onFailure { sendMediaButton(ctrl, KeyEvent.KEYCODE_MEDIA_PLAY) }
                // Some cold sessions ignore transportControls.play() when stopped; also nudge via media button.
                if (state == PlaybackState.STATE_NONE || state == PlaybackState.STATE_STOPPED) {
                    sendMediaButton(ctrl, KeyEvent.KEYCODE_MEDIA_PLAY)
                }
            }
        }
    }

    fun skipNext() {
        onUserPlaybackRequested?.invoke()
        main.post {
            val ctrl = currentActiveControllerLocked()
            postActionStatus("Next track")
            if (ctrl != null) {
                runCatching { ctrl.transportControls.skipToNext() }
                    .onFailure { sendMediaButton(ctrl, KeyEvent.KEYCODE_MEDIA_NEXT) }
            } else {
                dispatchGlobalMediaKey(KeyEvent.KEYCODE_MEDIA_NEXT)
            }
        }
    }

    fun skipPrevious() {
        onUserPlaybackRequested?.invoke()
        main.post {
            val ctrl = currentActiveControllerLocked()
            postActionStatus("Previous track")
            if (ctrl != null) {
                runCatching { ctrl.transportControls.skipToPrevious() }
                    .onFailure { sendMediaButton(ctrl, KeyEvent.KEYCODE_MEDIA_PREVIOUS) }
            } else {
                dispatchGlobalMediaKey(KeyEvent.KEYCODE_MEDIA_PREVIOUS)
            }
        }
    }

    /** Pauses active media playback when the car revokes audio focus. Main thread. Returns true if it was playing. */
    fun pauseForCarFocus(): Boolean {
        val ctrl = currentActiveControllerLocked() ?: return false
        val wasPlaying = isPlayingState(ctrl.playbackState?.state ?: PlaybackState.STATE_NONE)
        if (wasPlaying) {
            AppLog.i("Audio focus: pausing ${ctrl.packageName} for car")
            runCatching { ctrl.transportControls.pause() }
        }
        return wasPlaying
    }

    /** Resumes active media playback when the car hands audio focus back. Main thread. */
    fun resumeAfterCarFocus() {
        val ctrl = currentActiveControllerLocked() ?: return
        val isPlaying = isPlayingState(ctrl.playbackState?.state ?: PlaybackState.STATE_NONE)
        if (!isPlaying) {
            AppLog.i("Audio focus: resuming ${ctrl.packageName} after car focus return")
            runCatching { ctrl.transportControls.play() }
        }
    }

    /** Handles steering-wheel / head-unit hardware media keys without touching the phone screen. */
    fun handleMediaKey(keyCode: Int): Boolean = when (keyCode) {
        KeyEvent.KEYCODE_MEDIA_PLAY_PAUSE -> {
            togglePlayPause(); true
        }

        KeyEvent.KEYCODE_MEDIA_PLAY -> {
            onUserPlaybackRequested?.invoke()
            main.post {
                val ctrl = currentActiveControllerLocked()
                if (ctrl != null) runCatching { ctrl.transportControls.play() }
                else dispatchGlobalMediaKey(KeyEvent.KEYCODE_MEDIA_PLAY)
            }
            true
        }

        KeyEvent.KEYCODE_MEDIA_PAUSE -> {
            main.post {
                val ctrl = currentActiveControllerLocked()
                if (ctrl != null) runCatching { ctrl.transportControls.pause() }
                else dispatchGlobalMediaKey(KeyEvent.KEYCODE_MEDIA_PAUSE)
            }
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

    private fun postActionStatus(text: String) {
        _actionStatus.value = text
        main.removeCallbacks(clearActionStatus)
        main.postDelayed(clearActionStatus, 2_500L)
    }

    private fun sendMediaButton(ctrl: MediaController, keyCode: Int) {
        val now = SystemClock.uptimeMillis()
        runCatching {
            ctrl.dispatchMediaButtonEvent(KeyEvent(now, now, KeyEvent.ACTION_DOWN, keyCode, 0))
            ctrl.dispatchMediaButtonEvent(KeyEvent(now, now, KeyEvent.ACTION_UP, keyCode, 0))
        }
    }

    private fun dispatchGlobalMediaKey(keyCode: Int) {
        val am = appContext?.getSystemService(AudioManager::class.java) ?: return
        val now = SystemClock.uptimeMillis()
        runCatching {
            am.dispatchMediaKeyEvent(KeyEvent(now, now, KeyEvent.ACTION_DOWN, keyCode, 0))
            am.dispatchMediaKeyEvent(KeyEvent(now, now, KeyEvent.ACTION_UP, keyCode, 0))
        }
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
                    val wasPlaying = tracked.snapshot.isPlaying
                    tracked.snapshot = snapshotOf(ctrl, label)
                    rebuildMergedApps(context)
                    selectNowPlaying()
                    if (!wasPlaying && tracked.snapshot.isPlaying) {
                        onUserPlaybackRequested?.invoke()
                    }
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
            override fun onPlaybackStateChanged(state: PlaybackState?) {
                selectNowPlaying()
                if (isPlayingState(state?.state ?: PlaybackState.STATE_NONE)) {
                    onUserPlaybackRequested?.invoke()
                }
            }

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

    private fun disconnectBrowserOnlyLocked() {
        val mb = browser
        browser = null
        if (mb != null) {
            unsubscribeLocked(mb)
            runCatching { mb.disconnect() }
        }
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
            val label = _browserState.value.app?.takeIf { it.packageName == ctrl.packageName }?.label
                ?: appContext?.let { resolveAppLabel(it, ctrl.packageName) }
                ?: ctrl.packageName
            candidates += snapshotOf(ctrl, label)
        }
        for (tracked in activeControllers.values) {
            if (candidates.none { it.packageName == tracked.snapshot.packageName }) {
                candidates += tracked.snapshot
            }
        }
        val next = selectPrimarySnapshot(candidates, preferredPackage)
        _nowPlaying.value = next
        onNowPlayingUpdated?.invoke(next)
    }

    private fun currentActiveControllerLocked(): MediaController? {
        val targetPkg = _nowPlaying.value?.packageName ?: preferredPackage
        if (targetPkg != null) {
            activeControllers.values.firstOrNull { it.controller.packageName == targetPkg }?.let { return it.controller }
            browserController?.takeIf { it.packageName == targetPkg }?.let { return it }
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
        val album = md?.getString(MediaMetadata.METADATA_KEY_ALBUM)?.toString()?.trim().orEmpty()
        val bitmap: Bitmap? = md?.getBitmap(MediaMetadata.METADATA_KEY_ALBUM_ART)
            ?: md?.getBitmap(MediaMetadata.METADATA_KEY_ART)
            ?: md?.getBitmap(MediaMetadata.METADATA_KEY_DISPLAY_ICON)
        return PlaybackSnapshot(
            packageName = ctrl.packageName,
            appLabel = appLabel,
            title = title,
            subtitle = if (artist.isNotBlank()) "$artist • $appLabel" else appLabel,
            artist = artist,
            album = album,
            isPlaying = isPlayingState(st),
            canSkipPrevious = actions == 0L || (actions and PlaybackState.ACTION_SKIP_TO_PREVIOUS) != 0L,
            canSkipNext = actions == 0L || (actions and PlaybackState.ACTION_SKIP_TO_NEXT) != 0L,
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
            MediaBrowser.MediaItem.FLAG_BROWSABLE or MediaBrowser.MediaItem.FLAG_PLAYABLE,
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
