package com.carclock.auto.ui

import android.annotation.SuppressLint
import android.view.ViewGroup
import android.webkit.ConsoleMessage
import android.webkit.GeolocationPermissions
import android.webkit.WebChromeClient
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.activity.compose.BackHandler
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.dp
import androidx.compose.ui.viewinterop.AndroidView
import com.carclock.auto.AppLog
import com.carclock.auto.nav.CarLocationProvider
import com.carclock.auto.nav.CarNavAssets
import com.carclock.auto.nav.CarNavHub

/**
 * Embedded Three.js Drive3D navigation view running directly inside CarClock's
 * [com.carclock.auto.video.ProjectionDisplay] (`VirtualDisplay`) and [CarPreviewActivity].
 *
 * - Loads the bundled Drive3D assets locally via `https://nav.carclock.local/` ([CarNavAssets])
 *   for instant startup while streaming live OpenFreeMap vector tiles, OSRM routes, Nominatim
 *   search, and Esri World Imagery satellite tiles over HTTPS.
 * - Streams live Android GPS fixes ([CarLocationProvider] → `window.NavBridge.setGps`).
 * - Syncs car Day/Night sensor changes (`window.NavBridge.setTheme`).
 * - Pauses the WebGL render loop cleanly when switched away to another tab (`setPaused(true)`),
 *   preserving active turn-by-turn routes with zero background GPU burn.
 */
@SuppressLint("SetJavaScriptEnabled")
@Composable
internal fun NavigationPage(
    nightMode: Boolean,
    active: Boolean,
    roundedCorners: Boolean,
    modifier: Modifier = Modifier,
) {
    val context = LocalContext.current
    var webViewRef by remember { mutableStateOf<WebView?>(null) }
    var pageReady by remember { mutableStateOf(false) }
    val gpsFix by CarNavHub.gpsFix.collectAsState()
    val pendingDest by CarNavHub.pendingDestination.collectAsState()

    // Start live Android GPS updates while the Navigation page is mounted
    DisposableEffect(context) {
        val provider = CarLocationProvider(context) { fix ->
            CarNavHub.updateGpsFix(fix)
        }
        provider.start()
        onDispose {
            provider.stop()
            webViewRef?.let { wv ->
                runCatching {
                    wv.stopLoading()
                    wv.loadUrl("about:blank")
                    wv.onPause()
                    wv.destroy()
                }
            }
            webViewRef = null
        }
    }

    // Pause WebGL rendering when off-tab so Clock/Media/Msgs stay effortless with 0% background GPU burn
    LaunchedEffect(active, pageReady, webViewRef) {
        val wv = webViewRef ?: return@LaunchedEffect
        if (pageReady) {
            wv.evaluateJavascript("window.NavBridge&&window.NavBridge.setPaused(${!active});", null)
        }
        if (active) {
            wv.onResume()
            wv.resumeTimers()
        } else {
            wv.onPause()
        }
    }

    // Sync car Day/Night headlight sensor with Drive3D theme
    LaunchedEffect(nightMode, pageReady, webViewRef) {
        val wv = webViewRef ?: return@LaunchedEffect
        if (!pageReady) return@LaunchedEffect
        val theme = if (nightMode) "night" else "day"
        wv.evaluateJavascript("window.NavBridge&&window.NavBridge.setTheme('$theme');", null)
    }

    // Stream live Android GPS fixes straight into Drive3D
    LaunchedEffect(gpsFix, pageReady, webViewRef) {
        val wv = webViewRef ?: return@LaunchedEffect
        val fix = gpsFix ?: return@LaunchedEffect
        if (!pageReady) return@LaunchedEffect
        val js = fix.toBridgeScript() ?: return@LaunchedEffect
        wv.evaluateJavascript(js, null)
    }

    // Dispatch destinations sent from the phone companion screen
    LaunchedEffect(pendingDest, pageReady, webViewRef) {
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

    // Forward hardware Back button to dismiss Drive3D Search / Steps / Layers / Preview cleanly
    BackHandler(enabled = active && pageReady) {
        webViewRef?.evaluateJavascript("window.NavBridge&&window.NavBridge.handleBack();", null)
    }

    val containerMod = if (roundedCorners) {
        modifier
            .clip(RoundedCornerShape(16.dp))
            .background(if (nightMode) Color(0xFF0A101E) else Color(0xFFE5EDF5))
    } else {
        modifier.background(if (nightMode) Color(0xFF0A101E) else Color(0xFFE5EDF5))
    }

    Box(modifier = containerMod) {
        AndroidView(
            modifier = Modifier.fillMaxSize(),
            update = { wv ->
                val targetVis = if (active) android.view.View.VISIBLE else android.view.View.GONE
                if (wv.visibility != targetVis) {
                    wv.visibility = targetVis
                }
            },
            factory = { ctx ->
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

                    webViewClient = object : WebViewClient() {
                        override fun shouldInterceptRequest(
                            view: WebView?,
                            request: WebResourceRequest?,
                        ): WebResourceResponse? = CarNavAssets.intercept(ctx.assets, request?.url)

                        override fun shouldOverrideUrlLoading(
                            view: WebView?,
                            request: WebResourceRequest?,
                        ): Boolean {
                            val host = request?.url?.host
                            // Keep navigation locked inside the bundled Drive3D app
                            return !CarNavAssets.isVirtualHost(host)
                        }

                        override fun onPageFinished(view: WebView?, url: String?) {
                            if (url != null && url.startsWith(CarNavAssets.ORIGIN)) {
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
                            val allowed = origin != null &&
                                origin.startsWith(CarNavAssets.ORIGIN) &&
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

                    val initialUrl = CarNavAssets.startUrl(nightMode)
                    AppLog.i("Launching Drive3D Navigation tab: $initialUrl")
                    loadUrl(initialUrl)
                    webViewRef = this
                }
            },
        )
    }
}
