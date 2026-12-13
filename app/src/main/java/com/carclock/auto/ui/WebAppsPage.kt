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
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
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
import com.carclock.auto.launcher.WebAppStore
import com.carclock.auto.launcher.WebAppStore.WebApp
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext

/**
 * Swipeable page showing first-class Web Apps / PWAs—both auto-discovered installed Chrome
 * WebAPKs from the phone's launcher and saved/custom URLs—running natively inside the car
 * screen's VirtualDisplay (`WebView`).
 */
@Composable
internal fun WebAppsPage(
    palette: ClockPalette,
    compact: Boolean = false,
    onOpenWebApp: (WebApp) -> Unit,
    modifier: Modifier = Modifier,
) {
    val context = LocalContext.current
    val savedApps by WebAppStore.apps.collectAsState()
    val installedPwas by WebAppStore.installedPwas.collectAsState()
    val allApps = remember(installedPwas, savedApps) {
        WebAppStore.mergeInstalledAndSaved(installedPwas, savedApps)
    }

    LaunchedEffect(Unit) {
        withContext(Dispatchers.IO) {
            WebAppStore.ensureLoaded(context)
            WebAppStore.discoverInstalledPwas(context)
        }
    }

    Column(
        modifier = modifier.fillMaxSize(),
        verticalArrangement = Arrangement.spacedBy(if (compact) 6.dp else 12.dp),
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(top = if (compact) 2.dp else 6.dp),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically,
        ) {
            val discoveredSuffix = if (installedPwas.isNotEmpty()) " (${installedPwas.size} installed PWA)" else ""
            if (compact) {
                Text(
                    text = "Web Apps (${allApps.size})$discoveredSuffix — native car screen",
                    color = Color(0xFF38BDF8),
                    fontSize = 13.sp,
                    fontWeight = FontWeight.Medium,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis,
                )
            } else {
                Column {
                    Text(
                        text = "Web Apps / PWAs (${allApps.size})$discoveredSuffix",
                        color = palette.primaryText,
                        fontSize = 18.sp,
                        fontWeight = FontWeight.SemiBold,
                    )
                    Text(
                        text = "Runs natively inside the car screen. Installed Chrome PWAs auto-appear, or paste any URL from CarClock Auto on phone.",
                        color = palette.secondaryText,
                        fontSize = 13.sp,
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis,
                    )
                }
            }
        }

        LazyVerticalGrid(
            columns = GridCells.Adaptive(minSize = if (compact) 120.dp else 156.dp),
            modifier = Modifier
                .weight(1f)
                .fillMaxWidth(),
            contentPadding = PaddingValues(vertical = 2.dp),
            horizontalArrangement = Arrangement.spacedBy(if (compact) 8.dp else 12.dp),
            verticalArrangement = Arrangement.spacedBy(if (compact) 8.dp else 12.dp),
        ) {
            items(allApps, key = { it.id }) { app ->
                WebAppTile(
                    app = app,
                    palette = palette,
                    compact = compact,
                    onClick = { onOpenWebApp(app) },
                )
            }
        }
    }
}

@Composable
private fun WebAppTile(
    app: WebApp,
    palette: ClockPalette,
    compact: Boolean,
    onClick: () -> Unit,
) {
    val accent = Color(app.accentArgb)
    val badgeSize = if (compact) 40.dp else 54.dp
    Column(
        modifier = Modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(if (compact) 14.dp else 18.dp))
            .background(palette.chipBg)
            .border(
                width = 1.25.dp,
                color = if (app.installedPwaPackage != null) palette.accent.copy(alpha = 0.65f) else palette.border,
                shape = RoundedCornerShape(if (compact) 14.dp else 18.dp),
            )
            .clickable(onClick = onClick)
            .padding(horizontal = 10.dp, vertical = if (compact) 8.dp else 14.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.Center,
    ) {
        if (app.icon != null) {
            Image(
                bitmap = app.icon,
                contentDescription = app.name,
                modifier = Modifier
                    .size(badgeSize)
                    .clip(RoundedCornerShape(14.dp)),
            )
        } else {
            Box(
                modifier = Modifier
                    .size(badgeSize)
                    .clip(RoundedCornerShape(14.dp))
                    .background(accent.copy(alpha = 0.22f))
                    .border(1.25.dp, accent.copy(alpha = 0.65f), RoundedCornerShape(14.dp)),
                contentAlignment = Alignment.Center,
            ) {
                Text(
                    text = app.name.take(2).uppercase(),
                    color = accent,
                    fontSize = if (compact) 17.sp else 22.sp,
                    fontWeight = FontWeight.Bold,
                )
            }
        }
        Spacer(Modifier.height(if (compact) 6.dp else 10.dp))
        Text(
            text = app.name,
            color = palette.primaryText,
            fontSize = if (compact) 13.sp else 15.sp,
            fontWeight = FontWeight.SemiBold,
            maxLines = 1,
            overflow = TextOverflow.Ellipsis,
            textAlign = TextAlign.Center,
            modifier = Modifier.fillMaxWidth(),
        )
        if (!compact) {
            Text(
                text = if (app.installedPwaPackage != null) "PWA • ${app.hostLabel}" else app.hostLabel,
                color = if (app.installedPwaPackage != null) palette.accent else palette.secondaryText,
                fontSize = 11.sp,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis,
                textAlign = TextAlign.Center,
                modifier = Modifier.fillMaxWidth(),
            )
        }
    }
}
