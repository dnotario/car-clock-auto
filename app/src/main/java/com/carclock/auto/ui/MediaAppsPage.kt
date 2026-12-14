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
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.grid.GridCells
import androidx.compose.foundation.lazy.grid.LazyVerticalGrid
import androidx.compose.foundation.lazy.grid.items
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.carclock.auto.media.CarMediaHub
import com.carclock.auto.media.CarMediaHub.BrowseItem
import com.carclock.auto.media.CarMediaHub.BrowserState
import com.carclock.auto.media.CarMediaHub.PlaybackSnapshot
import com.carclock.auto.media.MediaAppDiscovery.MediaAppEntry

/**
 * Car-native Media Apps & Controls page (Page 2 of [ClockCarScreen]).
 *
 * Lists apps discovered strictly through Android's Media Enumeration (`MediaBrowserService` /
 * `MediaLibraryService`) and Media Control (`MediaSessionManager` / `MediaController`) APIs,
 * lets the user browse playlists/albums/podcasts inside the car display, and provides large
 * car-friendly Play/Pause/Previous/Next controls—without ever launching apps on the phone screen.
 */
@Composable
internal fun MediaAppsPage(
    palette: ClockPalette,
    compact: Boolean = false,
    modifier: Modifier = Modifier,
) {
    val context = LocalContext.current
    val apps by CarMediaHub.mediaApps.collectAsState()
    val nowPlaying by CarMediaHub.nowPlaying.collectAsState()
    val browserState by CarMediaHub.browserState.collectAsState()
    val sessionAccessGranted by CarMediaHub.sessionAccessGranted.collectAsState()

    LaunchedEffect(Unit) {
        CarMediaHub.refresh(context)
    }

    Column(
        modifier = modifier.fillMaxSize(),
        verticalArrangement = Arrangement.spacedBy(if (compact) 6.dp else 10.dp),
    ) {
        // Persistent Now Playing & Transport Control Bar whenever a media controller is active
        nowPlaying?.let { np ->
            NowPlayingBar(
                snapshot = np,
                palette = palette,
                compact = compact,
            )
        }

        val openApp = browserState.app
        if (openApp != null) {
            MediaBrowserView(
                state = browserState,
                palette = palette,
                compact = compact,
                modifier = Modifier
                    .weight(1f)
                    .fillMaxWidth(),
            )
        } else {
            MediaAppGridView(
                apps = apps,
                sessionAccessGranted = sessionAccessGranted,
                palette = palette,
                compact = compact,
                onRefresh = { CarMediaHub.refresh(context) },
                onSelectApp = { CarMediaHub.openMediaApp(context, it) },
                modifier = Modifier
                    .weight(1f)
                    .fillMaxWidth(),
            )
        }
    }
}

@Composable
private fun NowPlayingBar(
    snapshot: PlaybackSnapshot,
    palette: ClockPalette,
    compact: Boolean,
) {
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(if (compact) 12.dp else 16.dp))
            .background(palette.chipBg)
            .border(1.25.dp, palette.accent.copy(alpha = 0.55f), RoundedCornerShape(if (compact) 12.dp else 16.dp))
            .padding(horizontal = if (compact) 10.dp else 14.dp, vertical = if (compact) 6.dp else 10.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(if (compact) 8.dp else 12.dp),
    ) {
        val artSize = if (compact) 38.dp else 50.dp
        val art = snapshot.artwork
        if (art != null) {
            Image(
                bitmap = art,
                contentDescription = snapshot.title,
                contentScale = ContentScale.Crop,
                modifier = Modifier
                    .size(artSize)
                    .clip(RoundedCornerShape(8.dp)),
            )
        } else {
            Box(
                modifier = Modifier
                    .size(artSize)
                    .clip(RoundedCornerShape(8.dp))
                    .background(palette.accent.copy(alpha = 0.2f)),
                contentAlignment = Alignment.Center,
            ) {
                Icon(
                    imageVector = CarIcons.MusicNote,
                    contentDescription = null,
                    tint = palette.accent,
                    modifier = Modifier.size(if (compact) 20.dp else 26.dp),
                )
            }
        }

        Column(modifier = Modifier.weight(1f)) {
            Text(
                text = snapshot.title,
                color = palette.primaryText,
                fontSize = if (compact) 14.sp else 16.sp,
                fontWeight = FontWeight.SemiBold,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis,
            )
            Text(
                text = snapshot.subtitle,
                color = palette.secondaryText,
                fontSize = if (compact) 11.sp else 13.sp,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis,
            )
        }

        Row(
            horizontalArrangement = Arrangement.spacedBy(if (compact) 6.dp else 8.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            TransportButton(
                icon = CarIcons.SkipPrevious,
                contentDescription = "Previous",
                enabled = snapshot.canSkipPrevious,
                accent = false,
                palette = palette,
                compact = compact,
                onClick = { CarMediaHub.skipPrevious() },
            )
            TransportButton(
                icon = if (snapshot.isPlaying) CarIcons.Pause else CarIcons.PlayArrow,
                contentDescription = if (snapshot.isPlaying) "Pause" else "Play",
                enabled = true,
                accent = true,
                palette = palette,
                compact = compact,
                onClick = { CarMediaHub.togglePlayPause() },
            )
            TransportButton(
                icon = CarIcons.SkipNext,
                contentDescription = "Next",
                enabled = snapshot.canSkipNext,
                accent = false,
                palette = palette,
                compact = compact,
                onClick = { CarMediaHub.skipNext() },
            )
        }
    }
}

@Composable
private fun TransportButton(
    icon: ImageVector,
    contentDescription: String,
    enabled: Boolean,
    accent: Boolean,
    palette: ClockPalette,
    compact: Boolean,
    onClick: () -> Unit,
) {
    val size = if (compact) 36.dp else 44.dp
    Box(
        modifier = Modifier
            .size(size)
            .clip(CircleShape)
            .background(
                when {
                    accent -> palette.accent.copy(alpha = 0.25f)
                    else -> palette.bgBottom.copy(alpha = 0.45f)
                },
            )
            .border(
                1.25.dp,
                if (accent) palette.accent else palette.border,
                CircleShape,
            )
            .clickable(enabled = enabled, onClick = onClick),
        contentAlignment = Alignment.Center,
    ) {
        Icon(
            imageVector = icon,
            contentDescription = contentDescription,
            tint = when {
                !enabled -> palette.secondaryText.copy(alpha = 0.35f)
                accent -> palette.primaryText
                else -> palette.primaryText
            },
            modifier = Modifier.size(if (compact) 20.dp else 24.dp),
        )
    }
}

@Composable
private fun MediaAppGridView(
    apps: List<MediaAppEntry>,
    sessionAccessGranted: Boolean,
    palette: ClockPalette,
    compact: Boolean,
    onRefresh: () -> Unit,
    onSelectApp: (MediaAppEntry) -> Unit,
    modifier: Modifier = Modifier,
) {
    Column(
        modifier = modifier,
        verticalArrangement = Arrangement.spacedBy(if (compact) 6.dp else 10.dp),
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(top = if (compact) 2.dp else 4.dp),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Column(modifier = Modifier.weight(1f).padding(end = 8.dp)) {
                Text(
                    text = "Media Apps (${apps.size})",
                    color = palette.primaryText,
                    fontSize = if (compact) 14.sp else 18.sp,
                    fontWeight = FontWeight.SemiBold,
                    maxLines = 1,
                )
                if (!compact) {
                    Text(
                        text = if (sessionAccessGranted) {
                            "MediaBrowser library apps & active MediaSession controls"
                        } else {
                            "Browsable MediaBrowser apps (enable Notification Access in app for all active players)"
                        },
                        color = palette.secondaryText,
                        fontSize = 12.sp,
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
                    .clickable(onClick = onRefresh)
                    .padding(
                        horizontal = if (compact) 10.dp else 14.dp,
                        vertical = if (compact) 5.dp else 8.dp,
                    ),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(6.dp),
            ) {
                Icon(
                    imageVector = CarIcons.Refresh,
                    contentDescription = "Refresh media apps",
                    tint = palette.accent,
                    modifier = Modifier.size(if (compact) 15.dp else 18.dp),
                )
                Text(
                    text = "Refresh",
                    color = palette.primaryText,
                    fontSize = if (compact) 12.sp else 14.sp,
                    fontWeight = FontWeight.Medium,
                    maxLines = 1,
                )
            }
        }

        if (apps.isEmpty()) {
            Box(
                modifier = Modifier
                    .weight(1f)
                    .fillMaxWidth(),
                contentAlignment = Alignment.Center,
            ) {
                Column(
                    horizontalAlignment = Alignment.CenterHorizontally,
                    verticalArrangement = Arrangement.spacedBy(6.dp),
                ) {
                    Icon(
                        imageVector = CarIcons.MusicNote,
                        contentDescription = null,
                        tint = palette.secondaryText,
                        modifier = Modifier.size(36.dp),
                    )
                    Text(
                        text = "No MediaBrowser apps or active media sessions found",
                        color = palette.primaryText,
                        fontSize = if (compact) 14.sp else 16.sp,
                        fontWeight = FontWeight.Medium,
                        textAlign = TextAlign.Center,
                    )
                    Text(
                        text = "Install a media app (Spotify, YouTube Music, Pocket Casts, VLC) or enable Media Session Access in CarClock Auto.",
                        color = palette.secondaryText,
                        fontSize = 12.sp,
                        textAlign = TextAlign.Center,
                    )
                }
            }
        } else {
            LazyVerticalGrid(
                columns = GridCells.Adaptive(minSize = if (compact) 116.dp else 144.dp),
                modifier = Modifier
                    .weight(1f)
                    .fillMaxWidth(),
                contentPadding = PaddingValues(vertical = 2.dp),
                horizontalArrangement = Arrangement.spacedBy(if (compact) 8.dp else 12.dp),
                verticalArrangement = Arrangement.spacedBy(if (compact) 8.dp else 12.dp),
            ) {
                items(apps, key = { it.packageName }) { app ->
                    MediaAppTile(
                        app = app,
                        palette = palette,
                        compact = compact,
                        onClick = { onSelectApp(app) },
                    )
                }
            }
        }
    }
}

@Composable
private fun MediaAppTile(
    app: MediaAppEntry,
    palette: ClockPalette,
    compact: Boolean,
    onClick: () -> Unit,
) {
    val iconSize = if (compact) 40.dp else 52.dp
    val badgeText = when {
        app.isPlaying -> "Playing"
        app.canBrowse -> "Browse"
        else -> "Controls"
    }
    val badgeColor = when {
        app.isPlaying -> Color(0xFF22C55E)
        app.canBrowse -> palette.accent
        else -> Color(0xFFF59E0B)
    }

    Column(
        modifier = Modifier
            .clip(RoundedCornerShape(if (compact) 12.dp else 16.dp))
            .background(palette.chipBg)
            .border(
                width = if (app.isPlaying) 1.5.dp else 1.dp,
                color = if (app.isPlaying) Color(0xFF22C55E) else palette.border,
                shape = RoundedCornerShape(if (compact) 12.dp else 16.dp),
            )
            .clickable(onClick = onClick)
            .padding(
                horizontal = if (compact) 8.dp else 12.dp,
                vertical = if (compact) 8.dp else 12.dp,
            ),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.spacedBy(if (compact) 5.dp else 8.dp),
    ) {
        val bmp = app.icon
        if (bmp != null) {
            Image(
                bitmap = bmp,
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
                    .background(palette.accent.copy(alpha = 0.2f)),
                contentAlignment = Alignment.Center,
            ) {
                Icon(
                    imageVector = CarIcons.MusicNote,
                    contentDescription = null,
                    tint = palette.accent,
                    modifier = Modifier.size(if (compact) 22.dp else 28.dp),
                )
            }
        }

        Text(
            text = app.label,
            color = palette.primaryText,
            fontSize = if (compact) 12.sp else 14.sp,
            fontWeight = FontWeight.SemiBold,
            maxLines = 1,
            overflow = TextOverflow.Ellipsis,
            textAlign = TextAlign.Center,
        )

        Text(
            text = badgeText,
            color = badgeColor,
            fontSize = 11.sp,
            fontWeight = FontWeight.Medium,
            maxLines = 1,
        )
    }
}

@Composable
private fun MediaBrowserView(
    state: BrowserState,
    palette: ClockPalette,
    compact: Boolean,
    modifier: Modifier = Modifier,
) {
    val currentTitle = state.stack.lastOrNull()?.title ?: state.app?.label.orEmpty()
    val backLabel = if (state.stack.size <= 1) "Media Apps" else "Back"

    Column(
        modifier = modifier,
        verticalArrangement = Arrangement.spacedBy(if (compact) 6.dp else 10.dp),
    ) {
        // Browser navigation header
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.spacedBy(8.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Row(
                modifier = Modifier
                    .clip(RoundedCornerShape(12.dp))
                    .background(palette.chipBg)
                    .border(1.dp, palette.border, RoundedCornerShape(12.dp))
                    .clickable { CarMediaHub.navigateUp() }
                    .padding(
                        horizontal = if (compact) 10.dp else 14.dp,
                        vertical = if (compact) 6.dp else 8.dp,
                    ),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(4.dp),
            ) {
                Icon(
                    imageVector = CarIcons.ArrowBack,
                    contentDescription = backLabel,
                    tint = palette.accent,
                    modifier = Modifier.size(if (compact) 16.dp else 18.dp),
                )
                Text(
                    text = backLabel,
                    color = palette.primaryText,
                    fontSize = if (compact) 12.sp else 14.sp,
                    fontWeight = FontWeight.SemiBold,
                    maxLines = 1,
                )
            }

            Text(
                text = currentTitle,
                color = palette.primaryText,
                fontSize = if (compact) 14.sp else 17.sp,
                fontWeight = FontWeight.SemiBold,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis,
                modifier = Modifier.weight(1f),
            )

            Row(
                modifier = Modifier
                    .clip(RoundedCornerShape(12.dp))
                    .background(palette.chipBg)
                    .border(1.dp, palette.border, RoundedCornerShape(12.dp))
                    .clickable { CarMediaHub.refreshCurrentFolder() }
                    .padding(
                        horizontal = if (compact) 8.dp else 12.dp,
                        vertical = if (compact) 6.dp else 8.dp,
                    ),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Icon(
                    imageVector = CarIcons.Refresh,
                    contentDescription = "Reload folder",
                    tint = palette.accent,
                    modifier = Modifier.size(if (compact) 16.dp else 18.dp),
                )
            }
        }

        when {
            state.connecting || state.loadingChildren -> {
                Box(
                    modifier = Modifier
                        .weight(1f)
                        .fillMaxWidth(),
                    contentAlignment = Alignment.Center,
                ) {
                    Text(
                        text = if (state.connecting) "Connecting to ${state.app?.label}…" else "Loading library…",
                        color = palette.secondaryText,
                        fontSize = 15.sp,
                    )
                }
            }

            state.error != null -> {
                Box(
                    modifier = Modifier
                        .weight(1f)
                        .fillMaxWidth(),
                    contentAlignment = Alignment.Center,
                ) {
                    Text(
                        text = state.error,
                        color = Color(0xFFFBBF24),
                        fontSize = 14.sp,
                        textAlign = TextAlign.Center,
                    )
                }
            }

            else -> {
                LazyColumn(
                    modifier = Modifier
                        .weight(1f)
                        .fillMaxWidth(),
                    verticalArrangement = Arrangement.spacedBy(if (compact) 6.dp else 8.dp),
                    contentPadding = PaddingValues(vertical = 2.dp),
                ) {
                    items(state.items, key = { it.mediaId }) { item ->
                        MediaBrowseRow(
                            item = item,
                            palette = palette,
                            compact = compact,
                            onClick = {
                                if (item.isPlayable && !item.isBrowsable) {
                                    CarMediaHub.playItem(item)
                                } else if (item.isBrowsable) {
                                    CarMediaHub.openFolder(item)
                                } else if (item.isPlayable) {
                                    CarMediaHub.playItem(item)
                                }
                            },
                            onPlayDirect = if (item.isPlayable && item.isBrowsable) {
                                { CarMediaHub.playItem(item) }
                            } else {
                                null
                            },
                        )
                    }
                }
            }
        }
    }
}

@Composable
private fun MediaBrowseRow(
    item: BrowseItem,
    palette: ClockPalette,
    compact: Boolean,
    onClick: () -> Unit,
    onPlayDirect: (() -> Unit)?,
) {
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(12.dp))
            .background(palette.chipBg)
            .border(1.dp, palette.border, RoundedCornerShape(12.dp))
            .clickable(onClick = onClick)
            .padding(
                horizontal = if (compact) 10.dp else 14.dp,
                vertical = if (compact) 8.dp else 10.dp,
            ),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(10.dp),
    ) {
        val thumbSize = if (compact) 34.dp else 44.dp
        val iconBmp = item.icon
        if (iconBmp != null) {
            Image(
                bitmap = iconBmp,
                contentDescription = item.title,
                contentScale = ContentScale.Crop,
                modifier = Modifier
                    .size(thumbSize)
                    .clip(RoundedCornerShape(8.dp)),
            )
        } else {
            Box(
                modifier = Modifier
                    .size(thumbSize)
                    .clip(RoundedCornerShape(8.dp))
                    .background(palette.accent.copy(alpha = 0.16f)),
                contentAlignment = Alignment.Center,
            ) {
                Icon(
                    imageVector = if (item.isBrowsable) CarIcons.Folder else CarIcons.MusicNote,
                    contentDescription = null,
                    tint = palette.accent,
                    modifier = Modifier.size(if (compact) 18.dp else 22.dp),
                )
            }
        }

        Column(modifier = Modifier.weight(1f)) {
            Text(
                text = item.title,
                color = palette.primaryText,
                fontSize = if (compact) 13.sp else 15.sp,
                fontWeight = FontWeight.Medium,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis,
            )
            if (item.subtitle.isNotBlank()) {
                Text(
                    text = item.subtitle,
                    color = palette.secondaryText,
                    fontSize = if (compact) 11.sp else 12.sp,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis,
                )
            }
        }

        if (onPlayDirect != null) {
            Box(
                modifier = Modifier
                    .size(if (compact) 32.dp else 38.dp)
                    .clip(CircleShape)
                    .background(palette.accent.copy(alpha = 0.22f))
                    .clickable(onClick = onPlayDirect),
                contentAlignment = Alignment.Center,
            ) {
                Icon(
                    imageVector = CarIcons.PlayArrow,
                    contentDescription = "Play",
                    tint = palette.accent,
                    modifier = Modifier.size(18.dp),
                )
            }
        }

        Icon(
            imageVector = if (item.isBrowsable) CarIcons.ChevronRight else CarIcons.PlayArrow,
            contentDescription = if (item.isBrowsable) "Open folder" else "Play",
            tint = if (item.isBrowsable) palette.secondaryText else palette.accent,
            modifier = Modifier.size(if (compact) 18.dp else 22.dp),
        )
    }
}
