package com.carclock.auto.ui

import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.lazy.grid.GridCells
import androidx.compose.foundation.lazy.grid.LazyVerticalGrid
import androidx.compose.foundation.lazy.grid.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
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
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.carclock.auto.launcher.AppLauncherRepository
import com.carclock.auto.launcher.AppLauncherRepository.LaunchResult
import com.carclock.auto.launcher.AppLauncherRepository.LaunchableApp
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.delay
import kotlinx.coroutines.withContext

/**
 * Car-friendly scrollable app launcher grid (Page 2 of the swipeable parked UI).
 * Lists every launchable app installed on the phone and opens the tapped app on Android's home display.
 */
@Composable
internal fun AppLauncherPage(
    palette: ClockPalette,
    compact: Boolean = false,
    mirrorAuthorized: Boolean = false,
    onLaunchPhoneApp: ((LaunchableApp) -> LaunchResult)? = null,
    onOpenWebApp: ((com.carclock.auto.launcher.WebAppStore.WebApp) -> Unit)? = null,
    modifier: Modifier = Modifier,
) {
    val context = LocalContext.current
    var apps by remember { mutableStateOf<List<LaunchableApp>>(emptyList()) }
    var loading by remember { mutableStateOf(true) }
    var reloadNonce by remember { mutableIntStateOf(0) }
    var statusBanner by remember { mutableStateOf<Pair<String, Color>?>(null) }

    LaunchedEffect(reloadNonce) {
        loading = true
        apps = withContext(Dispatchers.IO) {
            AppLauncherRepository.loadLaunchableApps(context)
        }
        loading = false
    }

    LaunchedEffect(statusBanner) {
        if (statusBanner != null) {
            delay(4_500L)
            statusBanner = null
        }
    }

    val defaultHint = if (mirrorAuthorized) {
        "Car-screen mirroring ready — tap any app (2-finger tap or HOME to return)"
    } else {
        "Grant Screen Capture in CarClock Auto on phone to mirror apps on car screen"
    }
    val defaultHintColor = if (mirrorAuthorized) Color(0xFF4ADE80) else palette.secondaryText

    Column(
        modifier = modifier.fillMaxSize(),
        verticalArrangement = Arrangement.spacedBy(if (compact) 6.dp else 12.dp),
    ) {
        // Sub-header with app count, launch feedback banner, and refresh button
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(top = if (compact) 2.dp else 6.dp),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically,
        ) {
            if (compact) {
                val banner = statusBanner
                Text(
                    text = banner?.first ?: if (loading) "Loading phone apps…" else "Phone Apps (${apps.size}) — ${if (mirrorAuthorized) "mirrors to car" else "tap to launch"}",
                    color = banner?.second ?: defaultHintColor,
                    fontSize = 13.sp,
                    fontWeight = FontWeight.Medium,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis,
                    modifier = Modifier.weight(1f).padding(end = 8.dp),
                )
            } else {
                Column(modifier = Modifier.weight(1f).padding(end = 10.dp)) {
                    Text(
                        text = if (loading) "Loading phone apps…" else "Phone Apps (${apps.size})",
                        color = palette.primaryText,
                        fontSize = 18.sp,
                        fontWeight = FontWeight.SemiBold,
                    )
                    val banner = statusBanner
                    Text(
                        text = banner?.first ?: defaultHint,
                        color = banner?.second ?: defaultHintColor,
                        fontSize = 13.sp,
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis,
                    )
                }
            }

            Row(
                modifier = Modifier
                    .clip(RoundedCornerShape(12.dp))
                    .background(palette.chipBg)
                    .border(1.dp, palette.border, RoundedCornerShape(12.dp))
                    .clickable { reloadNonce++ }
                    .padding(
                        horizontal = if (compact) 10.dp else 14.dp,
                        vertical = if (compact) 5.dp else 9.dp,
                    ),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(6.dp),
            ) {
                Icon(
                    imageVector = CarIcons.Refresh,
                    contentDescription = "Refresh apps",
                    tint = palette.accent,
                    modifier = Modifier.size(if (compact) 16.dp else 18.dp),
                )
                Text(
                    text = "Refresh",
                    color = palette.primaryText,
                    fontSize = if (compact) 13.sp else 14.sp,
                    fontWeight = FontWeight.Medium,
                    maxLines = 1,
                )
            }
        }

        if (loading) {
            Box(
                modifier = Modifier
                    .weight(1f)
                    .fillMaxWidth(),
                contentAlignment = Alignment.Center,
            ) {
                Text(
                    text = "Loading installed apps…",
                    color = palette.secondaryText,
                    fontSize = 16.sp,
                )
            }
        } else if (apps.isEmpty()) {
            Box(
                modifier = Modifier
                    .weight(1f)
                    .fillMaxWidth(),
                contentAlignment = Alignment.Center,
            ) {
                Text(
                    text = "No launchable apps found",
                    color = palette.secondaryText,
                    fontSize = 16.sp,
                )
            }
        } else {
            LazyVerticalGrid(
                columns = GridCells.Adaptive(minSize = if (compact) 108.dp else 132.dp),
                modifier = Modifier
                    .weight(1f)
                    .fillMaxWidth(),
                contentPadding = PaddingValues(vertical = 2.dp),
                horizontalArrangement = Arrangement.spacedBy(if (compact) 8.dp else 12.dp),
                verticalArrangement = Arrangement.spacedBy(if (compact) 8.dp else 12.dp),
            ) {
                items(apps, key = { it.componentKey }) { app ->
                    AppLauncherTile(
                        app = app,
                        palette = palette,
                        compact = compact,
                        onClick = {
                            val pwaUrl = app.webAppUrl
                            if (pwaUrl != null && onOpenWebApp != null) {
                                onOpenWebApp(
                                    com.carclock.auto.launcher.WebAppStore.WebApp(
                                        id = "webapk-${app.packageName}",
                                        name = app.label,
                                        url = pwaUrl,
                                        accentArgb = 0xFF38BDF8L,
                                        fullScreen = true,
                                        installedPwaPackage = app.packageName,
                                        icon = app.icon,
                                    ),
                                )
                                return@AppLauncherTile
                            }
                            val res = onLaunchPhoneApp?.invoke(app)
                                ?: AppLauncherRepository.launchOnHomeDisplay(context, app)
                            statusBanner = when (res) {
                                is LaunchResult.Launched -> {
                                    if (mirrorAuthorized && onLaunchPhoneApp != null) {
                                        "Mirroring ${res.label} on car screen…" to Color(0xFF22C55E)
                                    } else if (res.needsOverlayPermissionHint) {
                                        "Sent ${res.label} — enable 'Display over other apps' in CarClock Auto if blocked" to Color(0xFFF59E0B)
                                    } else {
                                        "Launched ${res.label} on phone display" to Color(0xFF22C55E)
                                    }
                                }
                                is LaunchResult.Failed -> {
                                    "Could not open ${res.label}: ${res.reason}" to Color(0xFFF87171)
                                }
                            }
                        },
                    )
                }
            }
        }
    }
}

@Composable
private fun AppLauncherTile(
    app: LaunchableApp,
    palette: ClockPalette,
    compact: Boolean,
    onClick: () -> Unit,
) {
    val iconSize = if (compact) 40.dp else 54.dp
    Column(
        modifier = Modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(if (compact) 14.dp else 18.dp))
            .background(palette.chipBg)
            .border(1.25.dp, palette.border, RoundedCornerShape(if (compact) 14.dp else 18.dp))
            .clickable(onClick = onClick)
            .padding(horizontal = 8.dp, vertical = if (compact) 8.dp else 14.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.Center,
    ) {
        if (app.icon != null) {
            Image(
                bitmap = app.icon,
                contentDescription = app.label,
                modifier = Modifier
                    .size(iconSize)
                    .clip(RoundedCornerShape(12.dp)),
            )
        } else {
            Box(
                modifier = Modifier
                    .size(iconSize)
                    .clip(CircleShape)
                    .background(palette.accent.copy(alpha = 0.22f)),
                contentAlignment = Alignment.Center,
            ) {
                Text(
                    text = app.label.take(1).uppercase(),
                    color = palette.accent,
                    fontSize = if (compact) 18.sp else 24.sp,
                    fontWeight = FontWeight.Bold,
                )
            }
        }
        Spacer(Modifier.height(if (compact) 6.dp else 10.dp))
        Text(
            text = app.label,
            color = palette.primaryText,
            fontSize = if (compact) 13.sp else 15.sp,
            fontWeight = FontWeight.Medium,
            maxLines = 1,
            overflow = TextOverflow.Ellipsis,
            textAlign = TextAlign.Center,
            modifier = Modifier.fillMaxWidth(),
        )
    }
}
