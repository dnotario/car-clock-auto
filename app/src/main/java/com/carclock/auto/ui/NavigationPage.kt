package com.carclock.auto.ui

import android.annotation.SuppressLint
import android.os.Handler
import android.os.Looper
import android.view.View
import android.view.ViewGroup
import android.webkit.ConsoleMessage
import android.webkit.GeolocationPermissions
import android.webkit.JavascriptInterface
import android.webkit.WebChromeClient
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.activity.compose.BackHandler
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Icon
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableLongStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberUpdatedState
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.viewinterop.AndroidView
import com.carclock.auto.AppLog
import com.carclock.auto.BuildConfig
import com.carclock.auto.nav.CarLocationProvider
import com.carclock.auto.nav.CarNavAssets
import com.carclock.auto.nav.CarNavHub
import com.carclock.auto.nav.CarNavPromptSpeaker
import com.carclock.auto.speech.GeminiNanoSpeechEngine
import kotlinx.coroutines.delay

internal sealed interface NavVoicePhase {
    data object Idle : NavVoicePhase
    data class Streaming(val sourceLabel: String, val modeLabel: String, val liveText: String) : NavVoicePhase
    data class Polishing(val rawText: String) : NavVoicePhase
    data class Routed(val query: String) : NavVoicePhase
    data class Error(val message: String) : NavVoicePhase
}

/**
 * Embedded Three.js Drive3D navigation view running directly inside CarClock's
 * [com.carclock.auto.video.ProjectionDisplay] (`VirtualDisplay`) and [CarPreviewActivity].
 *
 * - By default loads bundled Drive3D assets locally via `https://nav.carclock.local/` ([CarNavAssets])
 *   while streaming live OpenFreeMap vector tiles, OSRM routes, Nominatim search, and Esri aerials.
 * - Also supports live web overrides (GitHub Pages or local Vite dev server via `adb reverse`)
 *   configured from the phone companion app for rapid iteration without rebuilding the APK.
 * - Streams live car + phone GPS fixes ([CarLocationProvider] / AAP `SENSOR_LOCATION` → `window.NavBridge.setGps`).
 * - Syncs car Day/Night headlight sensor changes (`window.NavBridge.setTheme`).
 * - Supports dynamic safe HUD insets (`window.NavBridge.setSafeInsets`) so Cielo floating overlays
 *   keep the 3D map rendering edge-to-edge without colliding with Drive3D's HUD pills.
 * - Supports hands-free Voice Destination Search via car microphone + on-device
 *   [GeminiNanoSpeechEngine] (`MODE_ADVANCED` Gemini Nano / `MODE_BASIC` fallback).
 * - Pauses the WebGL render loop cleanly when Park Mode or a Web App covers the screen (`setPaused(true)`).
 */
@SuppressLint("SetJavaScriptEnabled")
@Composable
internal fun NavigationPage(
    nightMode: Boolean,
    active: Boolean,
    roundedCorners: Boolean,
    voiceTriggerToken: Long,
    voiceCancelToken: Long = 0L,
    palette: ClockPalette,
    compact: Boolean,
    isCarProjection: Boolean = false,
    drivingRestricted: Boolean = false,
    safeInsets: CarNavHub.MapSafeInsets = CarNavHub.MapSafeInsets.Zero,
    glassRegions: List<CarNavHub.GlassRegion> = emptyList(),
    showVoiceBanner: Boolean = true,
    onRequestVoiceSearch: (() -> Unit)? = null,
    onVoiceListeningChanged: (Boolean) -> Unit = {},
    onVoiceStateChanged: (phase: NavVoicePhase, micLevel: Float) -> Unit = { _, _ -> },
    modifier: Modifier = Modifier,
) {
    val context = LocalContext.current
    remember(context) { CarNavHub.initPrefs(context) }
    val mainHandler = remember { Handler(Looper.getMainLooper()) }
    var webViewRef by remember { mutableStateOf<WebView?>(null) }
    var pageReady by remember { mutableStateOf(false) }
    var bridgeReadyToken by remember { mutableLongStateOf(0L) }
    val gpsFix by CarNavHub.gpsFix.collectAsState()
    val pendingDest by CarNavHub.pendingDestination.collectAsState()
    val liveSearchInput by CarNavHub.liveSearchInput.collectAsState()
    val navSourceUrl by CarNavHub.navSourceUrl.collectAsState()
    val navReloadToken by CarNavHub.navReloadToken.collectAsState()
    val recenterGpsToken by CarNavHub.recenterGpsToken.collectAsState()
    val speechStatus by GeminiNanoSpeechEngine.status.collectAsState()
    val latestDrivingRestricted by rememberUpdatedState(drivingRestricted)
    val latestCarProjection by rememberUpdatedState(isCarProjection)
    val latestVoiceSearchRequest by rememberUpdatedState(onRequestVoiceSearch)

    var loadedSourceUrl by remember { mutableStateOf<String?>(null) }
    var loadedReloadToken by remember { mutableLongStateOf(-1L) }
    var lastHandledRecenterToken by remember { mutableLongStateOf(0L) }

    var voicePhase by remember { mutableStateOf<NavVoicePhase>(NavVoicePhase.Idle) }
    var micLevel by remember { mutableFloatStateOf(0f) }
    var lastHandledVoiceToken by remember { mutableLongStateOf(0L) }
    var lastHandledCancelToken by remember { mutableLongStateOf(0L) }

    LaunchedEffect(Unit) {
        GeminiNanoSpeechEngine.prepareAsync(context)
    }

    LaunchedEffect(voicePhase, micLevel) {
        onVoiceStateChanged(voicePhase, micLevel)
    }

    LaunchedEffect(voicePhase) {
        onVoiceListeningChanged(voicePhase is NavVoicePhase.Streaming || voicePhase is NavVoicePhase.Polishing)
        when (voicePhase) {
            is NavVoicePhase.Routed -> {
                delay(3_200L)
                voicePhase = NavVoicePhase.Idle
            }
            is NavVoicePhase.Error -> {
                delay(4_500L)
                voicePhase = NavVoicePhase.Idle
            }
            else -> Unit
        }
    }

    fun startVoiceDestinationSearch() {
        if (voicePhase is NavVoicePhase.Streaming) {
            GeminiNanoSpeechEngine.finishDictation()
            return
        }
        if (voicePhase is NavVoicePhase.Polishing) return

        micLevel = 0f
        voicePhase = NavVoicePhase.Streaming(
            sourceLabel = "Opening microphone…",
            modeLabel = speechStatus.speechMode.shortLabel,
            liveText = "",
        )
        GeminiNanoSpeechEngine.startDictation(
            context = context,
            onStarted = { sourceLabel, modeLabel ->
                mainHandler.post {
                    voicePhase = NavVoicePhase.Streaming(sourceLabel, modeLabel, "")
                }
            },
            onLevel = { lvl -> mainHandler.post { micLevel = lvl } },
            onPartial = { live ->
                mainHandler.post {
                    val cur = voicePhase
                    if (cur is NavVoicePhase.Streaming) {
                        voicePhase = cur.copy(liveText = live)
                    }
                }
            },
            onCleaningUp = { raw ->
                mainHandler.post {
                    micLevel = 0f
                    voicePhase = NavVoicePhase.Polishing(raw)
                }
            },
            onResult = { res ->
                val query = CarNavHub.extractDestinationQuery(res.text.ifBlank { res.rawText })
                mainHandler.post {
                    micLevel = 0f
                    if (query.isEmpty()) {
                        voicePhase = NavVoicePhase.Error("Didn't catch a destination — try again")
                    } else {
                        CarNavHub.sendSearchDestination(query, autoPreview = true)
                        voicePhase = NavVoicePhase.Routed(query)
                    }
                }
            },
            onError = { err ->
                mainHandler.post {
                    micLevel = 0f
                    voicePhase = NavVoicePhase.Error(err)
                }
            },
        )
    }

    LaunchedEffect(voiceTriggerToken) {
        if (voiceTriggerToken > lastHandledVoiceToken) {
            lastHandledVoiceToken = voiceTriggerToken
            startVoiceDestinationSearch()
        }
    }

    LaunchedEffect(voiceCancelToken) {
        if (voiceCancelToken > lastHandledCancelToken) {
            lastHandledCancelToken = voiceCancelToken
            GeminiNanoSpeechEngine.cancelDictation()
            micLevel = 0f
            voicePhase = NavVoicePhase.Idle
        }
    }

    // Cancel recording if user navigates away from Nav tab
    LaunchedEffect(active) {
        if (!active && voicePhase is NavVoicePhase.Streaming) {
            GeminiNanoSpeechEngine.cancelDictation()
            micLevel = 0f
            voicePhase = NavVoicePhase.Idle
        }
    }

    // Start live Android GPS updates while the Navigation page is mounted (also backed by ProjectionService FGS)
    DisposableEffect(context) {
        val provider = CarLocationProvider(context) { fix ->
            CarNavHub.updateGpsFix(fix)
        }
        provider.start()
        onDispose {
            GeminiNanoSpeechEngine.cancelDictation()
            CarNavPromptSpeaker.stop()
            provider.stop()
            webViewRef?.let { wv ->
                runCatching {
                    wv.removeJavascriptInterface("AndroidNavHost")
                    wv.stopLoading()
                    wv.loadUrl("about:blank")
                    wv.onPause()
                    wv.destroy()
                }.let { }
            }
            webViewRef = null
        }
    }

    // Pause WebGL rendering when Park Mode or a Web App covers the screen
    LaunchedEffect(active, pageReady, bridgeReadyToken, webViewRef) {
        val wv = webViewRef ?: return@LaunchedEffect
        if (active) {
            wv.onResume()
            wv.resumeTimers()
            if (pageReady) {
                wv.evaluateJavascript("window.NavBridge&&window.NavBridge.setPaused(false);", null)
            }
        } else {
            if (pageReady) {
                wv.evaluateJavascript("window.NavBridge&&window.NavBridge.setPaused(true);", null)
            }
            wv.onPause()
        }
    }

    // Sync car Day/Night headlight sensor (or Settings override) with Drive3D theme
    LaunchedEffect(nightMode, pageReady, bridgeReadyToken, webViewRef) {
        val wv = webViewRef ?: return@LaunchedEffect
        if (!pageReady) return@LaunchedEffect
        val theme = if (nightMode) "night" else "day"
        wv.evaluateJavascript("window.NavBridge&&window.NavBridge.setTheme('$theme');", null)
    }

    // Reserve safe HUD margins for floating Cielo chrome while WebGL renders 100% edge-to-edge
    LaunchedEffect(safeInsets, pageReady, bridgeReadyToken, webViewRef) {
        val wv = webViewRef ?: return@LaunchedEffect
        if (!pageReady) return@LaunchedEffect
        wv.evaluateJavascript(safeInsets.toBridgeScript(), null)
    }

    // Sync live Cielo panel rects so Drive3D blurs the 3D WebGL backdrop directly behind each stained glass panel
    LaunchedEffect(glassRegions, pageReady, bridgeReadyToken, webViewRef) {
        val wv = webViewRef ?: return@LaunchedEffect
        if (!pageReady) return@LaunchedEffect
        wv.evaluateJavascript(CarNavHub.glassRegionsBridgeScript(glassRegions), null)
    }

    // Tell Drive3D whether it is running on the projected car screen (no VirtualDisplay IME) and driving state
    LaunchedEffect(isCarProjection, drivingRestricted, pageReady, bridgeReadyToken, webViewRef) {
        val wv = webViewRef ?: return@LaunchedEffect
        if (!pageReady) return@LaunchedEffect
        wv.evaluateJavascript(
            CarNavHub.hostCapabilitiesBridgeScript(
                carProjection = isCarProjection,
                drivingRestricted = drivingRestricted,
            ),
            null,
        )
    }

    // Mirror live keystrokes & submissions from PhoneKeyboardActivity straight into Drive3D search
    LaunchedEffect(liveSearchInput, pageReady, bridgeReadyToken, webViewRef) {
        val wv = webViewRef ?: return@LaunchedEffect
        val sync = liveSearchInput ?: return@LaunchedEffect
        if (!pageReady) return@LaunchedEffect
        wv.evaluateJavascript(CarNavHub.searchInputBridgeScript(sync), null)
        CarNavHub.consumeLiveSearchInput(sync.id)
    }

    // Stream live car & phone GPS fixes straight into Drive3D (replays automatically once bridgeReadyToken fires)
    LaunchedEffect(gpsFix, pageReady, bridgeReadyToken, webViewRef) {
        val wv = webViewRef ?: return@LaunchedEffect
        val fix = gpsFix ?: return@LaunchedEffect
        if (!pageReady) return@LaunchedEffect
        val js = fix.toBridgeScript() ?: return@LaunchedEffect
        wv.evaluateJavascript(js, null)
    }

    // Handle explicit Recenter GPS trigger from Cielo Settings
    LaunchedEffect(recenterGpsToken, pageReady, bridgeReadyToken, webViewRef) {
        val wv = webViewRef ?: return@LaunchedEffect
        if (!pageReady || recenterGpsToken <= lastHandledRecenterToken) return@LaunchedEffect
        lastHandledRecenterToken = recenterGpsToken
        wv.evaluateJavascript("window.NavBridge&&window.NavBridge.recenterGps&&window.NavBridge.recenterGps();", null)
    }

    // Dispatch destinations sent from voice search or the phone companion screen
    LaunchedEffect(pendingDest, pageReady, bridgeReadyToken, webViewRef) {
        val wv = webViewRef ?: return@LaunchedEffect
        val req = pendingDest ?: return@LaunchedEffect
        if (!pageReady) return@LaunchedEffect
        val js = CarNavHub.toBridgeScript(req) ?: run {
            CarNavHub.consumeDestination(req.id)
            return@LaunchedEffect
        }
        wv.evaluateJavascript(js, null)
        CarNavHub.consumeDestination(req.id)
    }

    // Reload Drive3D WebView whenever the user switches Nav Web Source (Bundled / GitHub Pages / Local Vite) or taps Reload
    LaunchedEffect(navSourceUrl, navReloadToken, webViewRef) {
        val wv = webViewRef ?: return@LaunchedEffect
        if (loadedReloadToken == navReloadToken && loadedSourceUrl == navSourceUrl) return@LaunchedEffect
        loadedSourceUrl = navSourceUrl
        loadedReloadToken = navReloadToken
        pageReady = false
        if (BuildConfig.DEBUG || navSourceUrl != null) {
            try { WebView.setWebContentsDebuggingEnabled(true) } catch (_: Throwable) {}
        }
        val targetUrl = CarNavAssets.startUrl(nightMode, navSourceUrl)
        if (navSourceUrl != null) {
            wv.clearCache(true)
        }
        AppLog.i("Reloading Drive3D Navigation: $targetUrl")
        wv.loadUrl(targetUrl)
    }

    // Forward hardware Back button to cancel active voice capture or dismiss Drive3D sheets cleanly
    BackHandler(enabled = active && (pageReady || voicePhase !is NavVoicePhase.Idle)) {
        if (voicePhase is NavVoicePhase.Streaming) {
            GeminiNanoSpeechEngine.cancelDictation()
            micLevel = 0f
            voicePhase = NavVoicePhase.Idle
        } else if (voicePhase !is NavVoicePhase.Idle) {
            voicePhase = NavVoicePhase.Idle
        } else {
            webViewRef?.evaluateJavascript("window.NavBridge&&window.NavBridge.handleBack();", null)
        }
    }

    // When Park Mode or a Web App covers the display, collapse to 0dp with NO opaque background
    // so the WebView stays mounted (preserving active routes) without intercepting touches.
    val containerMod = if (!active) {
        Modifier.size(0.dp)
    } else if (roundedCorners) {
        modifier
            .clip(RoundedCornerShape(16.dp))
            .background(if (nightMode) Color(0xFF0A101E) else Color(0xFFE5EDF5))
    } else {
        modifier.background(if (nightMode) Color(0xFF0A101E) else Color(0xFFE5EDF5))
    }

    Box(modifier = containerMod) {
        AndroidView(
            modifier = if (active) Modifier.fillMaxSize() else Modifier.size(0.dp),
            update = { wv ->
                val targetVis = if (active) View.VISIBLE else View.GONE
                if (wv.visibility != targetVis) {
                    wv.visibility = targetVis
                }
                wv.isEnabled = active
                wv.isClickable = active
                wv.isFocusable = active
                wv.isFocusableInTouchMode = active
                if (!active && wv.hasFocus()) {
                    wv.clearFocus()
                }
                if (active) {
                    wv.requestLayout()
                }
            },
            factory = { ctx ->
                if (BuildConfig.DEBUG || CarNavHub.navSourceUrl.value != null) {
                    try { WebView.setWebContentsDebuggingEnabled(true) } catch (_: Throwable) {}
                }
                WebView(ctx).apply {
                    layoutParams = ViewGroup.LayoutParams(
                        ViewGroup.LayoutParams.MATCH_PARENT,
                        ViewGroup.LayoutParams.MATCH_PARENT,
                    )
                    setBackgroundColor(if (nightMode) 0xFF0A101E.toInt() else 0xFFE5EDF5.toInt())
                    isHorizontalScrollBarEnabled = false
                    isVerticalScrollBarEnabled = false
                    overScrollMode = WebView.OVER_SCROLL_NEVER

                    settings.apply {
                        javaScriptEnabled = true
                        domStorageEnabled = true
                        setGeolocationEnabled(true)
                        mediaPlaybackRequiresUserGesture = false
                        useWideViewPort = true
                        loadWithOverviewMode = true
                        // Disable WebView's own pinch-zoom so 2-finger zoom & twist go straight to Three.js
                        setSupportZoom(false)
                        builtInZoomControls = false
                        displayZoomControls = false
                        setSupportMultipleWindows(false)
                        mixedContentMode = WebSettings.MIXED_CONTENT_COMPATIBILITY_MODE
                    }

                    // Expose native Android TTS with AUDIOFOCUS_GAIN_TRANSIENT_MAY_DUCK for turn-by-turn prompts
                    addJavascriptInterface(
                        object {
                            @JavascriptInterface
                            fun speak(text: String?) {
                                if (!text.isNullOrBlank()) {
                                    CarNavPromptSpeaker.speak(ctx, text)
                                }
                            }

                            @JavascriptInterface
                            fun stop() {
                                CarNavPromptSpeaker.stop()
                            }
                        },
                        "AndroidNavSpeech",
                    )

                    addJavascriptInterface(
                        object {
                            @JavascriptInterface
                            fun onBridgeReady() {
                                mainHandler.post {
                                    pageReady = true
                                    bridgeReadyToken++
                                }
                            }

                            @JavascriptInterface
                            fun openPhoneKeyboard(mode: String?, initialQuery: String?) {
                                mainHandler.post {
                                    if (!latestCarProjection || latestDrivingRestricted) return@post
                                    val safeMode = if (mode == PhoneKeyboardActivity.MODE_ALONG_ROUTE) {
                                        PhoneKeyboardActivity.MODE_ALONG_ROUTE
                                    } else {
                                        PhoneKeyboardActivity.MODE_DESTINATION
                                    }
                                    PhoneKeyboardActivity.launchOrNotify(
                                        context = ctx,
                                        mode = safeMode,
                                        initialQuery = initialQuery.orEmpty(),
                                    )
                                }
                            }

                            @JavascriptInterface
                            fun startVoiceSearch() {
                                mainHandler.post {
                                    val cb = latestVoiceSearchRequest
                                    if (cb != null) {
                                        cb()
                                    } else {
                                        startVoiceDestinationSearch()
                                    }
                                }
                            }
                        },
                        "AndroidNavHost",
                    )

                    webViewClient = object : WebViewClient() {
                        override fun shouldInterceptRequest(
                            view: WebView?,
                            request: WebResourceRequest?,
                        ): WebResourceResponse? = CarNavAssets.intercept(ctx.assets, request?.url)

                        override fun shouldOverrideUrlLoading(
                            view: WebView?,
                            request: WebResourceRequest?,
                        ): Boolean {
                            val target = request?.url?.toString()
                            return !CarNavAssets.isAllowedUrl(target, CarNavHub.navSourceUrl.value)
                        }

                        override fun onPageFinished(view: WebView?, url: String?) {
                            if (CarNavAssets.isAllowedUrl(url, CarNavHub.navSourceUrl.value)) {
                                pageReady = true
                                AppLog.i("Drive3D Navigation loaded ($url)")
                            }
                        }
                    }

                    webChromeClient = object : WebChromeClient() {
                        override fun onGeolocationPermissionsShowPrompt(
                            origin: String?,
                            callback: GeolocationPermissions.Callback?,
                        ) {
                            val allowed = CarNavAssets.isAllowedUrl(origin, CarNavHub.navSourceUrl.value) &&
                                CarLocationProvider.hasLocationPermission(ctx)
                            callback?.invoke(origin, allowed, false)
                        }

                        override fun onConsoleMessage(consoleMessage: ConsoleMessage?): Boolean {
                            if (consoleMessage?.messageLevel() == ConsoleMessage.MessageLevel.ERROR) {
                                AppLog.w("Drive3D WebView error: ${consoleMessage.message()}")
                            }
                            return super.onConsoleMessage(consoleMessage)
                        }
                    }

                    val activeSource = CarNavHub.navSourceUrl.value
                    loadedSourceUrl = activeSource
                    loadedReloadToken = CarNavHub.navReloadToken.value
                    val initialUrl = CarNavAssets.startUrl(nightMode, activeSource)
                    AppLog.i("Launching Drive3D Navigation: $initialUrl")
                    loadUrl(initialUrl)
                    webViewRef = this
                }
            },
        )

        // Floating Voice Destination Search pill (shown only while listening, polishing, or reporting status)
        if (active && showVoiceBanner && voicePhase !is NavVoicePhase.Idle) {
            NavVoiceOverlayBanner(
                phase = voicePhase,
                micLevel = micLevel,
                palette = palette,
                compact = compact,
                onFinishEarly = { GeminiNanoSpeechEngine.finishDictation() },
                onCancel = {
                    GeminiNanoSpeechEngine.cancelDictation()
                    micLevel = 0f
                    voicePhase = NavVoicePhase.Idle
                },
                modifier = Modifier
                    .align(Alignment.TopCenter)
                    .padding(top = if (compact) 8.dp else 14.dp, start = 12.dp, end = 12.dp),
            )
        }
    }
}

@Composable
private fun NavVoiceOverlayBanner(
    phase: NavVoicePhase,
    micLevel: Float,
    palette: ClockPalette,
    compact: Boolean,
    onFinishEarly: () -> Unit,
    onCancel: () -> Unit,
    modifier: Modifier = Modifier,
) {
    val accentColor = when (phase) {
        is NavVoicePhase.Streaming -> Color(0xFFEF4444)
        is NavVoicePhase.Polishing -> palette.accent
        is NavVoicePhase.Routed -> Color(0xFF22C55E)
        is NavVoicePhase.Error -> Color(0xFFF59E0B)
        NavVoicePhase.Idle -> palette.accent
    }

    Column(
        modifier = modifier
            .widthIn(max = 520.dp)
            .clip(RoundedCornerShape(18.dp))
            .background(palette.chipBg.copy(alpha = 0.96f))
            .border(1.5.dp, accentColor, RoundedCornerShape(18.dp))
            .padding(horizontal = if (compact) 12.dp else 16.dp, vertical = if (compact) 8.dp else 12.dp),
        verticalArrangement = Arrangement.spacedBy(8.dp),
    ) {
        Row(
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(10.dp),
        ) {
            Box(
                modifier = Modifier
                    .size(if (compact) 30.dp else 36.dp)
                    .clip(CircleShape)
                    .background(accentColor.copy(alpha = 0.2f)),
                contentAlignment = Alignment.Center,
            ) {
                Icon(
                    imageVector = if (phase is NavVoicePhase.Routed) CarIcons.Navigation else CarIcons.Mic,
                    contentDescription = null,
                    tint = accentColor,
                    modifier = Modifier.size(if (compact) 16.dp else 20.dp),
                )
            }

            Column(modifier = Modifier.weight(1f)) {
                Text(
                    text = when (phase) {
                        is NavVoicePhase.Streaming -> if (phase.liveText.isNotBlank()) "“${phase.liveText}”" else "Speak destination…"
                        is NavVoicePhase.Polishing -> "Finding “${phase.rawText}”…"
                        is NavVoicePhase.Routed -> "Routing to “${phase.query}”"
                        is NavVoicePhase.Error -> "Voice Search"
                        NavVoicePhase.Idle -> ""
                    },
                    color = palette.primaryText,
                    fontSize = if (compact) 13.sp else 15.sp,
                    fontWeight = FontWeight.SemiBold,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis,
                )
                val subtitle = when (phase) {
                    is NavVoicePhase.Streaming -> "${phase.sourceLabel} • ${phase.modeLabel}"
                    is NavVoicePhase.Polishing -> "Gemini Nano on-device cleanup"
                    is NavVoicePhase.Routed -> "Starting 3D route preview"
                    is NavVoicePhase.Error -> phase.message
                    NavVoicePhase.Idle -> ""
                }
                if (subtitle.isNotEmpty()) {
                    Text(
                        text = subtitle,
                        color = palette.secondaryText,
                        fontSize = if (compact) 11.sp else 12.sp,
                        maxLines = 2,
                        overflow = TextOverflow.Ellipsis,
                    )
                }
            }

            if (phase is NavVoicePhase.Streaming) {
                Box(
                    modifier = Modifier
                        .clip(RoundedCornerShape(10.dp))
                        .background(Color(0xFF22C55E).copy(alpha = 0.22f))
                        .border(1.dp, Color(0xFF22C55E), RoundedCornerShape(10.dp))
                        .clickable(onClick = onFinishEarly)
                        .padding(horizontal = 10.dp, vertical = 6.dp),
                ) {
                    Text(
                        text = "Search",
                        color = palette.primaryText,
                        fontSize = 12.sp,
                        fontWeight = FontWeight.SemiBold,
                    )
                }
            }

            if (phase is NavVoicePhase.Streaming || phase is NavVoicePhase.Error) {
                Box(
                    modifier = Modifier
                        .clip(RoundedCornerShape(10.dp))
                        .border(1.dp, palette.border, RoundedCornerShape(10.dp))
                        .clickable(onClick = onCancel)
                        .padding(horizontal = 8.dp, vertical = 6.dp),
                ) {
                    Icon(
                        imageVector = CarIcons.Close,
                        contentDescription = "Dismiss",
                        tint = palette.secondaryText,
                        modifier = Modifier.size(16.dp),
                    )
                }
            }
        }

        if (phase is NavVoicePhase.Streaming) {
            LinearProgressIndicator(
                progress = { micLevel.coerceIn(0.06f, 1f) },
                modifier = Modifier
                    .fillMaxWidth()
                    .height(4.dp)
                    .clip(CircleShape),
                color = accentColor,
                trackColor = palette.border,
            )
        } else if (phase is NavVoicePhase.Polishing) {
            LinearProgressIndicator(
                modifier = Modifier
                    .fillMaxWidth()
                    .height(4.dp)
                    .clip(CircleShape),
                color = accentColor,
                trackColor = palette.border,
            )
        }
    }
}
