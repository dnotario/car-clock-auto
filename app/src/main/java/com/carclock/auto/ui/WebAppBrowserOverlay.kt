package com.carclock.auto.ui

import android.annotation.SuppressLint
import android.graphics.Bitmap
import android.view.View
import android.view.ViewGroup
import android.webkit.CookieManager
import android.webkit.WebChromeClient
import android.webkit.WebResourceRequest
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.FrameLayout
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
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Icon
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.viewinterop.AndroidView
import com.carclock.auto.AppLog
import com.carclock.auto.launcher.WebAppStore.WebApp

private const val DESKTOP_UA =
    "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36"

/**
 * First-class in-display PWA / Web App container running directly inside CarClock's
 * [com.carclock.auto.video.ProjectionDisplay] (`VirtualDisplay`).
 *
 * Completely independent of the phone screen: touches, scrolling, HTML5 video/audio,
 * cookies, localStorage, and fullscreen video stay inside the car display.
 */
@SuppressLint("SetJavaScriptEnabled")
@Composable
internal fun WebAppBrowserOverlay(
    app: WebApp,
    palette: ClockPalette,
    compact: Boolean,
    paused: Boolean,
    displaySafeInsets: com.carclock.auto.nav.CarNavHub.MapSafeInsets = com.carclock.auto.nav.CarNavHub.MapSafeInsets.Zero,
    onClose: () -> Unit,
) {
    var webViewRef by remember { mutableStateOf<WebView?>(null) }
    var pageTitle by remember(app.id) { mutableStateOf(app.name) }
    var progress by remember(app.id) { mutableIntStateOf(0) }
    var canGoBack by remember(app.id) { mutableStateOf(false) }
    var canGoForward by remember(app.id) { mutableStateOf(false) }
    var desktopMode by remember(app.id) { mutableStateOf(app.desktopMode) }
    var immersive by remember(app.id) { mutableStateOf(app.fullScreen) }
    var fullscreenView by remember(app.id) { mutableStateOf<View?>(null) }
    var fullscreenCallback by remember(app.id) { mutableStateOf<WebChromeClient.CustomViewCallback?>(null) }

    LaunchedEffect(paused, webViewRef) {
        val wv = webViewRef ?: return@LaunchedEffect
        if (paused) {
            wv.onPause()
            wv.pauseTimers()
        } else {
            wv.onResume()
            wv.resumeTimers()
        }
    }

    DisposableEffect(app.id) {
        onDispose {
            try { CookieManager.getInstance().flush() } catch (_: Throwable) {}
            fullscreenCallback?.onCustomViewHidden()
            webViewRef?.let { wv ->
                try {
                    wv.stopLoading()
                    wv.loadUrl("about:blank")
                    wv.onPause()
                    wv.destroy()
                } catch (_: Throwable) {}
            }
            webViewRef = null
        }
    }

    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(Color(0xFF0A101E))
            .padding(
                androidx.compose.foundation.layout.PaddingValues.Absolute(
                    left = displaySafeInsets.leftDp.dp,
                    top = displaySafeInsets.topDp.dp,
                    right = displaySafeInsets.rightDp.dp,
                    bottom = displaySafeInsets.bottomDp.dp,
                ),
            ),
    ) {
        Column(modifier = Modifier.fillMaxSize()) {
            // Optional car-friendly PWA toolbar (hidden in immersive full-screen mode)
            if (!immersive) {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .background(palette.chipBg)
                        .padding(horizontal = if (compact) 10.dp else 14.dp, vertical = 6.dp),
                    horizontalArrangement = Arrangement.spacedBy(if (compact) 6.dp else 10.dp),
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    BrowserIconButton(
                        icon = CarIcons.ArrowBack,
                        contentDescription = "Back",
                        enabled = canGoBack,
                        palette = palette,
                        compact = compact,
                        onClick = { webViewRef?.goBack() },
                    )
                    BrowserIconButton(
                        icon = CarIcons.ArrowForward,
                        contentDescription = "Forward",
                        enabled = canGoForward,
                        palette = palette,
                        compact = compact,
                        onClick = { webViewRef?.goForward() },
                    )
                    BrowserIconButton(
                        icon = CarIcons.Refresh,
                        contentDescription = "Reload",
                        enabled = true,
                        palette = palette,
                        compact = compact,
                        onClick = { webViewRef?.reload() },
                    )

                    Column(modifier = Modifier.weight(1f).padding(horizontal = 6.dp)) {
                        Text(
                            text = pageTitle,
                            color = palette.primaryText,
                            fontSize = if (compact) 16.sp else 18.sp,
                            fontWeight = FontWeight.Bold,
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis,
                        )
                        if (!compact) {
                            Text(
                                text = app.hostLabel,
                                color = palette.secondaryText,
                                fontSize = 13.sp,
                                maxLines = 1,
                                overflow = TextOverflow.Ellipsis,
                            )
                        }
                    }

                    // Desktop / Mobile user-agent toggle (48dp touch target, adaptive Icon-Only on compact screens)
                    Row(
                        modifier = Modifier
                            .height(48.dp)
                            .clip(RoundedCornerShape(14.dp))
                            .background(if (desktopMode) palette.accent.copy(alpha = 0.22f) else Color.Transparent)
                            .border(1.25.dp, if (desktopMode) palette.accent else palette.border, RoundedCornerShape(14.dp))
                            .clickable {
                                desktopMode = !desktopMode
                                webViewRef?.let { wv ->
                                    wv.settings.userAgentString = if (desktopMode) DESKTOP_UA else null
                                    wv.reload()
                                }
                            }
                            .padding(horizontal = if (compact) 12.dp else 14.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(6.dp),
                    ) {
                        Icon(
                            imageVector = CarIcons.Desktop,
                            contentDescription = if (desktopMode) "Desktop mode" else "Mobile mode",
                            tint = if (desktopMode) palette.accent else palette.secondaryText,
                            modifier = Modifier.size(20.dp),
                        )
                        if (!compact) {
                            Text(
                                text = if (desktopMode) "Desktop" else "Mobile",
                                color = palette.primaryText,
                                fontSize = 15.sp,
                                fontWeight = FontWeight.SemiBold,
                                maxLines = 1,
                                softWrap = false,
                            )
                        }
                    }

                    // Full-screen collapse button (48dp touch target)
                    Row(
                        modifier = Modifier
                            .height(48.dp)
                            .clip(RoundedCornerShape(14.dp))
                            .border(1.25.dp, palette.border, RoundedCornerShape(14.dp))
                            .clickable { immersive = true }
                            .padding(horizontal = if (compact) 12.dp else 16.dp),
                        verticalAlignment = Alignment.CenterVertically,
                    ) {
                        Text(
                            text = "Full",
                            color = palette.primaryText,
                            fontSize = 15.sp,
                            fontWeight = FontWeight.SemiBold,
                            maxLines = 1,
                            softWrap = false,
                        )
                    }

                    // High-contrast Day/Night Close button (48dp touch target, adaptive Icon-Only on compact)
                    Row(
                        modifier = Modifier
                            .height(48.dp)
                            .clip(RoundedCornerShape(14.dp))
                            .background(Color(0xFFDC2626))
                            .clickable(onClick = onClose)
                            .padding(horizontal = if (compact) 14.dp else 16.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(6.dp),
                    ) {
                        Icon(
                            imageVector = CarIcons.Close,
                            contentDescription = "Close web app",
                            tint = Color.White,
                            modifier = Modifier.size(20.dp),
                        )
                        if (!compact) {
                            Text(
                                text = "Close",
                                color = Color.White,
                                fontSize = 15.sp,
                                fontWeight = FontWeight.Bold,
                                maxLines = 1,
                                softWrap = false,
                            )
                        }
                    }
                }
            }

            if (progress in 1..99) {
                LinearProgressIndicator(
                    progress = { progress / 100f },
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(3.dp),
                    color = palette.accent,
                    trackColor = palette.border,
                )
            }

            // Embedded WebView rendering directly onto the car VirtualDisplay
            AndroidView(
                modifier = Modifier
                    .weight(1f)
                    .fillMaxWidth(),
                factory = { ctx ->
                    WebView(ctx).apply {
                        layoutParams = ViewGroup.LayoutParams(
                            ViewGroup.LayoutParams.MATCH_PARENT,
                            ViewGroup.LayoutParams.MATCH_PARENT,
                        )
                        setBackgroundColor(android.graphics.Color.BLACK)
                        CookieManager.getInstance().setAcceptCookie(true)
                        CookieManager.getInstance().setAcceptThirdPartyCookies(this, true)

                        settings.apply {
                            javaScriptEnabled = true
                            domStorageEnabled = true
                            mediaPlaybackRequiresUserGesture = false
                            useWideViewPort = true
                            loadWithOverviewMode = true
                            builtInZoomControls = true
                            displayZoomControls = false
                            setSupportMultipleWindows(false)
                            mixedContentMode = WebSettings.MIXED_CONTENT_COMPATIBILITY_MODE
                            if (desktopMode) {
                                userAgentString = DESKTOP_UA
                            }
                        }

                        webViewClient = object : WebViewClient() {
                            override fun shouldOverrideUrlLoading(
                                view: WebView?,
                                request: WebResourceRequest?,
                            ): Boolean {
                                val scheme = request?.url?.scheme?.lowercase() ?: return true
                                // Keep http/https links inside the car WebView; ignore intent:// / tel: etc.
                                return scheme != "http" && scheme != "https"
                            }

                            override fun onPageStarted(view: WebView?, url: String?, favicon: Bitmap?) {
                                canGoBack = view?.canGoBack() == true
                                canGoForward = view?.canGoForward() == true
                            }

                            override fun onPageFinished(view: WebView?, url: String?) {
                                canGoBack = view?.canGoBack() == true
                                canGoForward = view?.canGoForward() == true
                                view?.title?.takeIf { it.isNotBlank() }?.let { pageTitle = it }
                                try { CookieManager.getInstance().flush() } catch (_: Throwable) {}
                            }
                        }

                        webChromeClient = object : WebChromeClient() {
                            override fun onProgressChanged(view: WebView?, newProgress: Int) {
                                progress = newProgress
                            }

                            override fun onReceivedTitle(view: WebView?, title: String?) {
                                if (!title.isNullOrBlank()) pageTitle = title
                            }

                            override fun onShowCustomView(view: View?, callback: CustomViewCallback?) {
                                if (view == null) return
                                fullscreenCallback?.onCustomViewHidden()
                                fullscreenView = view
                                fullscreenCallback = callback
                            }

                            override fun onHideCustomView() {
                                fullscreenView = null
                                fullscreenCallback?.onCustomViewHidden()
                                fullscreenCallback = null
                            }
                        }

                        AppLog.i("Opening in-display PWA '${app.name}': ${app.url}")
                        loadUrl(app.url)
                        webViewRef = this
                    }
                },
            )
        }

        // Unobtrusive floating corner controls when running edge-to-edge full screen (48dp car targets)
        if (immersive && fullscreenView == null) {
            Row(
                modifier = Modifier
                    .align(Alignment.TopEnd)
                    .padding(if (compact) 8.dp else 12.dp)
                    .clip(RoundedCornerShape(16.dp))
                    .background(Color(0xE60F172A))
                    .border(1.25.dp, Color(0xFF475569), RoundedCornerShape(16.dp))
                    .padding(horizontal = 6.dp, vertical = 5.dp),
                horizontalArrangement = Arrangement.spacedBy(6.dp),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                if (canGoBack) {
                    Box(
                        modifier = Modifier
                            .size(48.dp)
                            .clip(RoundedCornerShape(12.dp))
                            .clickable { webViewRef?.goBack() },
                        contentAlignment = Alignment.Center,
                    ) {
                        Icon(CarIcons.ArrowBack, contentDescription = "Back", tint = Color.White, modifier = Modifier.size(22.dp))
                    }
                }
                Box(
                    modifier = Modifier
                        .height(48.dp)
                        .clip(RoundedCornerShape(12.dp))
                        .clickable { immersive = false }
                        .padding(horizontal = 14.dp),
                    contentAlignment = Alignment.Center,
                ) {
                    Text("Bar", color = Color(0xFFE2E8F0), fontSize = 15.sp, fontWeight = FontWeight.SemiBold)
                }
                Row(
                    modifier = Modifier
                        .height(48.dp)
                        .clip(RoundedCornerShape(12.dp))
                        .background(Color(0xFFDC2626))
                        .clickable(onClick = onClose)
                        .padding(horizontal = 14.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(5.dp),
                ) {
                    Icon(CarIcons.Close, contentDescription = "Close web app", tint = Color.White, modifier = Modifier.size(20.dp))
                    if (!compact) {
                        Text("Close", color = Color.White, fontSize = 15.sp, fontWeight = FontWeight.Bold)
                    }
                }
            }
        }

        // Fullscreen HTML5 video container inside the car VirtualDisplay
        val fsView = fullscreenView
        if (fsView != null) {
            Box(
                modifier = Modifier
                    .fillMaxSize()
                    .background(Color.Black),
            ) {
                AndroidView(
                    modifier = Modifier.fillMaxSize(),
                    factory = { ctx ->
                        FrameLayout(ctx).apply {
                            (fsView.parent as? ViewGroup)?.removeView(fsView)
                            addView(
                                fsView,
                                FrameLayout.LayoutParams(
                                    ViewGroup.LayoutParams.MATCH_PARENT,
                                    ViewGroup.LayoutParams.MATCH_PARENT,
                                ),
                            )
                        }
                    },
                )
                Row(
                    modifier = Modifier
                        .align(Alignment.TopEnd)
                        .padding(14.dp)
                        .height(48.dp)
                        .clip(RoundedCornerShape(14.dp))
                        .background(Color(0xE60F172A))
                        .border(1.25.dp, Color(0xFF475569), RoundedCornerShape(14.dp))
                        .clickable {
                            fullscreenView = null
                            fullscreenCallback?.onCustomViewHidden()
                            fullscreenCallback = null
                        }
                        .padding(horizontal = 16.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(6.dp),
                ) {
                    Icon(CarIcons.Close, contentDescription = "Exit fullscreen", tint = Color.White, modifier = Modifier.size(20.dp))
                    Text("Exit Fullscreen", color = Color.White, fontSize = 15.sp, fontWeight = FontWeight.Bold)
                }
            }
        }
    }
}

@Composable
private fun BrowserIconButton(
    icon: ImageVector,
    contentDescription: String,
    enabled: Boolean,
    palette: ClockPalette,
    compact: Boolean,
    onClick: () -> Unit,
) {
    Box(
        modifier = Modifier
            .size(48.dp)
            .clip(RoundedCornerShape(14.dp))
            .background(if (enabled) palette.border.copy(alpha = 0.35f) else Color.Transparent)
            .clickable(enabled = enabled, onClick = onClick),
        contentAlignment = Alignment.Center,
    ) {
        Icon(
            imageVector = icon,
            contentDescription = contentDescription,
            tint = if (enabled) palette.primaryText else palette.secondaryText.copy(alpha = 0.35f),
            modifier = Modifier.size(if (compact) 21.dp else 23.dp),
        )
    }
}
