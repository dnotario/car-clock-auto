package com.carclock.auto.ui

import androidx.activity.compose.BackHandler
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.defaultMinSize
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.grid.GridCells
import androidx.compose.foundation.lazy.grid.LazyVerticalGrid
import androidx.compose.foundation.lazy.grid.items
import androidx.compose.foundation.lazy.itemsIndexed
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
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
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
import com.carclock.auto.media.SpotifyAppRemoteConfig
import com.carclock.auto.service.ProjectionService

/**
 * Car-native Media Apps & Controls page (Page 2 of [ClockCarScreen]).
 *
 * Lists apps discovered through Android's Media Enumeration (`MediaBrowserService` /
 * `MediaLibraryService`), Media Control (`MediaSessionManager` / `MediaController`), and
 * Spotify's App Remote SDK (`SpotifyRemoteBridge`), lets the user browse playlists/albums/podcasts
 * inside the car display, provides a dedicated session controls panel for apps that restrict
 * third-party browsing, and surfaces live audio routing/action status—without ever launching apps
 * on the phone screen.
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
    val actionStatus by CarMediaHub.actionStatus.collectAsState()
    val serviceState by ProjectionService.state.collectAsState()
    val spotifyConfig by SpotifyAppRemoteConfig.config.collectAsState()

    LaunchedEffect(Unit) {
        CarMediaHub.refresh(context)
    }

    BackHandler(enabled = browserState.app != null) {
        CarMediaHub.navigateUp()
    }

    Column(
        modifier = modifier.fillMaxSize(),
        verticalArrangement = Arrangement.spacedBy(if (compact) 6.dp else 10.dp),
    ) {
        // Persistent Now Playing & Transport Control Bar whenever a media controller is active
        nowPlaying?.let { np ->
            NowPlayingBar(
                snapshot = np,
                statusNote = actionStatus ?: serviceState.audioStatus.takeIf {
                    serviceState.connected && (it.contains("blocks") || it.contains("Paused") || it.contains("Grant"))
                },
                palette = palette,
                compact = compact,
            )
        }

        val openApp = browserState.app
        if (openApp != null) {
            MediaBrowserView(
                state = browserState,
                nowPlaying = nowPlaying,
                actionStatus = actionStatus,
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
                spotifyConfigured = spotifyConfig.isConfigured,
                actionStatus = actionStatus,
                hasNowPlaying = nowPlaying != null,
                palette = palette,
                compact = compact,
                onRefresh = { CarMediaHub.refresh(context) },
                onQuickPlayPause = { CarMediaHub.togglePlayPause() },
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
    statusNote: String?,
    palette: ClockPalette,
    compact: Boolean,
) {
    val context = LocalContext.current
    val barShape = RoundedCornerShape(if (compact) 12.dp else 16.dp)
    Column(
        modifier = Modifier
            .fillMaxWidth()
            .clip(barShape)
            .background(palette.chipBg)
            .border(1.25.dp, palette.accent.copy(alpha = 0.55f), barShape),
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = if (compact) 10.dp else 14.dp, vertical = if (compact) 6.dp else 10.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(if (compact) 8.dp else 10.dp),
        ) {
            val artSize = if (compact) 40.dp else 52.dp
            val art = snapshot.artwork
            if (art != null) {
                Image(
                    bitmap = art,
                    contentDescription = snapshot.title,
                    contentScale = ContentScale.Crop,
                    modifier = Modifier
                        .size(artSize)
                        .clip(RoundedCornerShape(8.dp))
                        .clickable(enabled = snapshot.isSpotify) {
                            CarMediaHub.openCurrentJumpTarget(context)
                        },
                )
            } else {
                Box(
                    modifier = Modifier
                        .size(artSize)
                        .clip(RoundedCornerShape(8.dp))
                        .background(palette.accent.copy(alpha = 0.2f))
                        .clickable(enabled = snapshot.isSpotify) {
                            CarMediaHub.openCurrentJumpTarget(context)
                        },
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

            Column(
                modifier = Modifier
                    .weight(1f)
                    .clickable(enabled = snapshot.isSpotify) {
                        CarMediaHub.openCurrentJumpTarget(context)
                    },
            ) {
                Text(
                    text = snapshot.title,
                    color = palette.primaryText,
                    fontSize = if (compact) 14.sp else 16.sp,
                    lineHeight = if (compact) 18.sp else 20.sp,
                    fontWeight = FontWeight.SemiBold,
                    minLines = 1,
                    maxLines = 1,
                    softWrap = false,
                    overflow = TextOverflow.Ellipsis,
                )
                Text(
                    text = (statusNote ?: snapshot.subtitle).ifBlank { " " },
                    color = if (statusNote != null && statusNote.contains("blocks")) Color(0xFFFBBF24) else palette.secondaryText,
                    fontSize = if (compact) 11.sp else 13.sp,
                    lineHeight = if (compact) 14.sp else 16.sp,
                    minLines = 1,
                    maxLines = 1,
                    softWrap = false,
                    overflow = TextOverflow.Ellipsis,
                )
            }

            Row(
                horizontalArrangement = Arrangement.spacedBy(if (compact) 6.dp else 8.dp),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                if (snapshot.isSpotify || snapshot.canSave) {
                    val liked = snapshot.isSaved == true
                    TransportButton(
                        icon = if (liked) CarIcons.Favorite else CarIcons.FavoriteBorder,
                        contentDescription = if (liked) "Liked" else "Like",
                        enabled = true,
                        accent = liked,
                        palette = palette,
                        compact = compact,
                        onClick = { CarMediaHub.toggleLikeCurrent(context) },
                    )
                }
                if (snapshot.isPodcast) {
                    Box(
                        modifier = Modifier
                            .defaultMinSize(minWidth = 48.dp, minHeight = 48.dp)
                            .clip(CircleShape)
                            .background(palette.bgBottom.copy(alpha = 0.55f))
                            .border(1.25.dp, palette.border, CircleShape)
                            .clickable { CarMediaHub.cyclePodcastSpeed() }
                            .padding(horizontal = 12.dp, vertical = 6.dp),
                        contentAlignment = Alignment.Center,
                    ) {
                        Text(
                            text = CarMediaHub.formatPlaybackSpeed(snapshot.playbackSpeed),
                            color = palette.primaryText,
                            fontSize = if (compact) 14.sp else 15.sp,
                            fontWeight = FontWeight.Bold,
                            maxLines = 1,
                            softWrap = false,
                        )
                    }
                }
                if (snapshot.isSpotify) {
                    TransportButton(
                        icon = if (snapshot.isPodcast) CarIcons.Podcasts else CarIcons.Album,
                        contentDescription = if (snapshot.isPodcast) "Go to Episodes" else "Go to Album",
                        enabled = true,
                        accent = false,
                        palette = palette,
                        compact = compact,
                        onClick = { CarMediaHub.openCurrentJumpTarget(context) },
                    )
                }
                TransportButton(
                    icon = if (snapshot.isPodcast) CarIcons.Replay15 else CarIcons.SkipPrevious,
                    contentDescription = if (snapshot.isPodcast) "Rewind 15s" else "Previous",
                    enabled = snapshot.isPodcast || snapshot.canSkipPrevious,
                    accent = false,
                    palette = palette,
                    compact = compact,
                    onClick = {
                        if (snapshot.isPodcast) CarMediaHub.seekRelative(-15_000L)
                        else CarMediaHub.skipPrevious()
                    },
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
                    icon = if (snapshot.isPodcast) CarIcons.Forward15 else CarIcons.SkipNext,
                    contentDescription = if (snapshot.isPodcast) "Forward 15s" else "Next",
                    enabled = snapshot.isPodcast || snapshot.canSkipNext,
                    accent = false,
                    palette = palette,
                    compact = compact,
                    onClick = {
                        if (snapshot.isPodcast) CarMediaHub.seekRelative(15_000L)
                        else CarMediaHub.skipNext()
                    },
                )
            }
        }

        if (snapshot.durationMs > 0L) {
            val frac = (snapshot.positionMs.toFloat() / snapshot.durationMs.toFloat()).coerceIn(0f, 1f)
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .height(3.dp)
                    .background(palette.border.copy(alpha = 0.45f)),
            ) {
                Box(
                    modifier = Modifier
                        .fillMaxWidth(frac.coerceAtLeast(0.02f))
                        .fillMaxHeight()
                        .background(palette.accent),
                )
            }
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
    large: Boolean = false,
    onClick: () -> Unit,
) {
    val size = when {
        large -> if (compact) 56.dp else 64.dp
        compact -> 48.dp
        else -> 52.dp
    }
    Box(
        modifier = Modifier
            .size(size)
            .clip(CircleShape)
            .background(
                when {
                    accent -> palette.accent.copy(alpha = 0.28f)
                    else -> palette.bgBottom.copy(alpha = 0.55f)
                },
            )
            .border(
                1.5.dp,
                if (accent) palette.accent else palette.border,
                CircleShape,
            )
            .clickable(enabled = enabled, onClick = onClick),
        contentAlignment = Alignment.Center,
    ) {
        Icon(
            imageVector = icon,
            contentDescription = contentDescription,
            tint = if (!enabled) palette.secondaryText.copy(alpha = 0.35f) else palette.primaryText,
            modifier = Modifier.size(if (large) 30.dp else if (compact) 23.dp else 26.dp),
        )
    }
}

@Composable
private fun MediaAppGridView(
    apps: List<MediaAppEntry>,
    sessionAccessGranted: Boolean,
    spotifyConfigured: Boolean,
    actionStatus: String?,
    hasNowPlaying: Boolean,
    palette: ClockPalette,
    compact: Boolean,
    onRefresh: () -> Unit,
    onQuickPlayPause: () -> Unit,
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
                    fontSize = if (compact) 16.sp else 18.sp,
                    fontWeight = FontWeight.SemiBold,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis,
                )
                val sub = actionStatus ?: if (sessionAccessGranted) {
                    "MediaBrowser library apps & active MediaSession controls"
                } else {
                    "Enable Notification Access in CarClock Auto for all active players"
                }
                if (!compact || actionStatus != null) {
                    Text(
                        text = sub,
                        color = if (actionStatus != null) palette.accent else palette.secondaryText,
                        fontSize = 13.sp,
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis,
                    )
                }
            }

            Row(
                horizontalArrangement = Arrangement.spacedBy(8.dp),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                if (!hasNowPlaying) {
                    Row(
                        modifier = Modifier
                            .defaultMinSize(minWidth = 48.dp, minHeight = 48.dp)
                            .clip(RoundedCornerShape(14.dp))
                            .background(palette.accent.copy(alpha = 0.22f))
                            .border(1.25.dp, palette.accent, RoundedCornerShape(14.dp))
                            .clickable(onClick = onQuickPlayPause)
                            .padding(horizontal = if (compact) 12.dp else 16.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(6.dp, Alignment.CenterHorizontally),
                    ) {
                        Icon(
                            imageVector = CarIcons.PlayArrow,
                            contentDescription = "Play / Resume",
                            tint = palette.accent,
                            modifier = Modifier.size(21.dp),
                        )
                        if (!compact) {
                            Text(
                                text = "Play",
                                color = palette.primaryText,
                                fontSize = 15.sp,
                                fontWeight = FontWeight.SemiBold,
                                maxLines = 1,
                                softWrap = false,
                            )
                        }
                    }
                }

                Row(
                    modifier = Modifier
                        .defaultMinSize(minWidth = 48.dp, minHeight = 48.dp)
                        .clip(RoundedCornerShape(14.dp))
                        .background(palette.chipBg)
                        .border(1.25.dp, palette.border, RoundedCornerShape(14.dp))
                        .clickable(onClick = onRefresh)
                        .padding(horizontal = if (compact) 12.dp else 16.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(6.dp, Alignment.CenterHorizontally),
                ) {
                    Icon(
                        imageVector = CarIcons.Refresh,
                        contentDescription = "Refresh media apps",
                        tint = palette.accent,
                        modifier = Modifier.size(20.dp),
                    )
                    if (!compact) {
                        Text(
                            text = "Refresh",
                            color = palette.primaryText,
                            fontSize = 15.sp,
                            fontWeight = FontWeight.SemiBold,
                            maxLines = 1,
                            softWrap = false,
                        )
                    }
                }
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
                    verticalArrangement = Arrangement.spacedBy(8.dp),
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
                        text = "Start audio in any player or enable Notification Access in CarClock Auto.",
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
                        spotifyConfigured = spotifyConfigured,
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
    spotifyConfigured: Boolean,
    palette: ClockPalette,
    compact: Boolean,
    onClick: () -> Unit,
) {
    val iconSize = if (compact) 40.dp else 52.dp
    val isSpotify = SpotifyAppRemoteConfig.isSpotifyPackage(app.packageName)
    val badgeText = when {
        app.isPlaying -> "Playing"
        isSpotify && spotifyConfigured -> "Spotify SDK"
        isSpotify -> "Setup SDK"
        app.canBrowse -> "Browse"
        else -> "Controls"
    }
    val badgeColor = when {
        app.isPlaying -> Color(0xFF22C55E)
        isSpotify && spotifyConfigured -> palette.accent
        isSpotify -> Color(0xFFF59E0B)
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
                vertical = if (compact) 10.dp else 12.dp,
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
    nowPlaying: PlaybackSnapshot?,
    actionStatus: String?,
    palette: ClockPalette,
    compact: Boolean,
    modifier: Modifier = Modifier,
) {
    val currentTitle = state.stack.lastOrNull()?.title ?: state.app?.label.orEmpty()
    val backLabel = if (state.stack.size <= 1 || state.sessionOnly) "Media Apps" else "Back"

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
                    .defaultMinSize(minHeight = if (compact) 38.dp else 44.dp)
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

            Column(modifier = Modifier.weight(1f)) {
                Text(
                    text = currentTitle,
                    color = palette.primaryText,
                    fontSize = if (compact) 14.sp else 17.sp,
                    fontWeight = FontWeight.SemiBold,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis,
                )
                if (actionStatus != null) {
                    Text(
                        text = actionStatus,
                        color = palette.accent,
                        fontSize = 11.sp,
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis,
                    )
                }
            }

            Row(
                modifier = Modifier
                    .defaultMinSize(minHeight = if (compact) 38.dp else 44.dp)
                    .clip(RoundedCornerShape(12.dp))
                    .background(palette.chipBg)
                    .border(1.dp, palette.border, RoundedCornerShape(12.dp))
                    .clickable { CarMediaHub.refreshCurrentFolder() }
                    .padding(
                        horizontal = if (compact) 10.dp else 14.dp,
                        vertical = if (compact) 6.dp else 8.dp,
                    ),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(4.dp),
            ) {
                Icon(
                    imageVector = CarIcons.Refresh,
                    contentDescription = "Reload folder",
                    tint = palette.accent,
                    modifier = Modifier.size(if (compact) 16.dp else 18.dp),
                )
                if (!compact) {
                    Text(
                        text = if (state.sessionOnly) "Retry" else "Reload",
                        color = palette.primaryText,
                        fontSize = 13.sp,
                        fontWeight = FontWeight.Medium,
                    )
                }
            }
        }

        // Spotify Quick Actions Bar (Search, Up Next Queue, Go to Episodes/Album)
        val context = LocalContext.current
        val isSpotifyBrowser = state.app?.packageName?.let { SpotifyAppRemoteConfig.isSpotifyPackage(it) } == true
        if (isSpotifyBrowser && !state.sessionOnly) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(8.dp),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                val activeNode = state.stack.lastOrNull()?.mediaId.orEmpty()
                ClassicMediaQuickPill(
                    icon = CarIcons.Search,
                    label = "Search",
                    active = activeNode.startsWith("web:search:"),
                    palette = palette,
                    compact = compact,
                    onClick = {
                        PhoneKeyboardActivity.launchOrNotify(
                            context = context,
                            mode = PhoneKeyboardActivity.MODE_SPOTIFY_SEARCH,
                            initialQuery = CarMediaHub.spotifySearchQuery.value,
                        )
                    },
                    modifier = Modifier.weight(1f),
                )
                ClassicMediaQuickPill(
                    icon = CarIcons.QueueMusic,
                    label = "Queue",
                    active = activeNode == "web:queue",
                    palette = palette,
                    compact = compact,
                    onClick = { CarMediaHub.openSpotifyQueue(context) },
                    modifier = Modifier.weight(1f),
                )
                if (nowPlaying?.isSpotify == true) {
                    ClassicMediaQuickPill(
                        icon = if (nowPlaying.isPodcast) CarIcons.Podcasts else CarIcons.Album,
                        label = if (nowPlaying.isPodcast) "Episodes" else "Album",
                        active = if (nowPlaying.isPodcast) activeNode.startsWith("web:show:") else activeNode.startsWith("web:album:"),
                        palette = palette,
                        compact = compact,
                        onClick = { CarMediaHub.openCurrentJumpTarget(context, preferContextPlaylist = false) },
                        modifier = Modifier.weight(1f),
                    )
                }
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

            state.sessionOnly || state.error != null -> {
                // Dedicated Media Session Controls panel (works even when an app refuses MediaBrowser)
                Column(
                    modifier = Modifier
                        .weight(1f)
                        .fillMaxWidth()
                        .clip(RoundedCornerShape(16.dp))
                        .background(palette.chipBg)
                        .border(1.dp, palette.border, RoundedCornerShape(16.dp))
                        .padding(if (compact) 12.dp else 20.dp),
                    horizontalAlignment = Alignment.CenterHorizontally,
                    verticalArrangement = Arrangement.spacedBy(if (compact) 10.dp else 16.dp, Alignment.CenterVertically),
                ) {
                    val np = nowPlaying
                    Text(
                        text = np?.title ?: state.app?.label.orEmpty(),
                        color = palette.primaryText,
                        fontSize = if (compact) 16.sp else 22.sp,
                        fontWeight = FontWeight.Bold,
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis,
                        textAlign = TextAlign.Center,
                    )
                    Text(
                        text = state.error ?: np?.subtitle ?: "Media Session Controls",
                        color = if (state.error != null) Color(0xFFFBBF24) else palette.secondaryText,
                        fontSize = if (compact) 12.sp else 14.sp,
                        textAlign = TextAlign.Center,
                        maxLines = 4,
                        overflow = TextOverflow.Ellipsis,
                    )
                    Row(
                        horizontalArrangement = Arrangement.spacedBy(if (compact) 18.dp else 28.dp),
                        verticalAlignment = Alignment.CenterVertically,
                    ) {
                        TransportButton(
                            icon = CarIcons.SkipPrevious,
                            contentDescription = "Previous",
                            enabled = np?.canSkipPrevious ?: true,
                            accent = false,
                            palette = palette,
                            compact = compact,
                            large = true,
                            onClick = { CarMediaHub.skipPrevious() },
                        )
                        TransportButton(
                            icon = if (np?.isPlaying == true) CarIcons.Pause else CarIcons.PlayArrow,
                            contentDescription = if (np?.isPlaying == true) "Pause" else "Play",
                            enabled = true,
                            accent = true,
                            palette = palette,
                            compact = compact,
                            large = true,
                            onClick = { CarMediaHub.togglePlayPause() },
                        )
                        TransportButton(
                            icon = CarIcons.SkipNext,
                            contentDescription = "Next",
                            enabled = np?.canSkipNext ?: true,
                            accent = false,
                            palette = palette,
                            compact = compact,
                            large = true,
                            onClick = { CarMediaHub.skipNext() },
                        )
                    }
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
                    itemsIndexed(state.items, key = { idx, item -> "${item.mediaId}#$idx" }) { _, item ->
                        val activeTrackUri = nowPlaying?.trackUri
                        val isPlayingRow = nowPlaying != null && !item.isBrowsable && item.isPlayable && (
                            (!activeTrackUri.isNullOrBlank() && item.mediaId.contains(activeTrackUri)) ||
                                (item.title.equals(nowPlaying.title, ignoreCase = true) &&
                                    (nowPlaying.artist.isBlank() || item.subtitle.contains(nowPlaying.artist, ignoreCase = true)))
                            )
                        MediaBrowseRow(
                            item = item,
                            isCurrentlyPlaying = isPlayingRow,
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
                            onQueue = if (item.canQueue) {
                                { CarMediaHub.queueItem(item) }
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
private fun ClassicMediaQuickPill(
    icon: ImageVector,
    label: String,
    active: Boolean,
    palette: ClockPalette,
    compact: Boolean,
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
) {
    val fontSize = if (compact) 12.sp else 13.sp
    val fg = if (active) palette.accent else palette.primaryText
    BoxWithConstraints(
        modifier = modifier
            .defaultMinSize(minHeight = if (compact) 38.dp else 44.dp)
            .clip(CircleShape)
            .background(if (active) palette.accent.copy(alpha = 0.22f) else palette.chipBg)
            .border(1.dp, if (active) palette.accent else palette.border, CircleShape)
            .semantics { contentDescription = label }
            .clickable(onClick = onClick),
        contentAlignment = Alignment.Center,
    ) {
        val textFits = rememberCieloTextFits(
            text = label,
            fontSize = fontSize,
            fontWeight = FontWeight.SemiBold,
            availableWidthDp = (maxWidth - 43.dp).coerceAtLeast(0.dp),
        )
        if (!textFits) {
            Icon(
                imageVector = icon,
                contentDescription = null,
                tint = fg,
                modifier = Modifier.size(if (compact) 19.dp else 21.dp),
            )
        } else {
            Row(
                modifier = Modifier.padding(horizontal = 10.dp, vertical = 6.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(6.dp, Alignment.CenterHorizontally),
            ) {
                Icon(
                    imageVector = icon,
                    contentDescription = null,
                    tint = fg,
                    modifier = Modifier.size(17.dp),
                )
                Text(
                    text = label,
                    color = fg,
                    fontSize = fontSize,
                    fontWeight = FontWeight.SemiBold,
                    maxLines = 1,
                    softWrap = false,
                    overflow = TextOverflow.Ellipsis,
                )
            }
        }
    }
}

@Composable
private fun MediaBrowseRow(
    item: BrowseItem,
    isCurrentlyPlaying: Boolean = false,
    palette: ClockPalette,
    compact: Boolean,
    onClick: () -> Unit,
    onPlayDirect: (() -> Unit)?,
    onQueue: (() -> Unit)? = null,
) {
    val activeGreen = Color(0xFF22C55E)
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .defaultMinSize(minHeight = if (compact) 48.dp else 58.dp)
            .clip(RoundedCornerShape(12.dp))
            .background(if (isCurrentlyPlaying) activeGreen.copy(alpha = 0.14f) else palette.chipBg)
            .border(
                width = if (isCurrentlyPlaying) 1.5.dp else 1.dp,
                color = if (isCurrentlyPlaying) activeGreen.copy(alpha = 0.7f) else palette.border,
                shape = RoundedCornerShape(12.dp),
            )
            .clickable(onClick = onClick)
            .padding(
                horizontal = if (compact) 10.dp else 14.dp,
                vertical = if (compact) 8.dp else 10.dp,
            ),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(10.dp),
    ) {
        val thumbSize = if (compact) 36.dp else 44.dp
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
            val id = item.mediaId.lowercase()
            val sub = item.subtitle.lowercase()
            val fallbackIcon = when {
                id == "web:queue" || id.contains(":playlist:") || sub.startsWith("playlist") -> CarIcons.QueueMusic
                id == "web:shows" || id.contains(":show:") || id.contains(":episode:") ||
                    sub.startsWith("podcast") || sub.startsWith("episode") -> CarIcons.Podcasts
                id == "web:albums" || id.contains(":album:") || sub.startsWith("album") -> CarIcons.Album
                item.isBrowsable && !item.isPlayable -> CarIcons.Folder
                else -> CarIcons.MusicNote
            }
            Box(
                modifier = Modifier
                    .size(thumbSize)
                    .clip(RoundedCornerShape(8.dp))
                    .background(if (isCurrentlyPlaying) activeGreen.copy(alpha = 0.22f) else palette.accent.copy(alpha = 0.16f)),
                contentAlignment = Alignment.Center,
            ) {
                Icon(
                    imageVector = fallbackIcon,
                    contentDescription = null,
                    tint = if (isCurrentlyPlaying) activeGreen else palette.accent,
                    modifier = Modifier.size(if (compact) 18.dp else 22.dp),
                )
            }
        }

        Column(modifier = Modifier.weight(1f)) {
            Text(
                text = item.title,
                color = if (isCurrentlyPlaying) activeGreen else palette.primaryText,
                fontSize = if (compact) 13.sp else 15.sp,
                fontWeight = if (isCurrentlyPlaying) FontWeight.Bold else FontWeight.Medium,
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

        if (onQueue != null) {
            Box(
                modifier = Modifier
                    .size(if (compact) 40.dp else 44.dp)
                    .clip(CircleShape)
                    .background(palette.bgBottom.copy(alpha = 0.55f))
                    .border(1.dp, palette.border, CircleShape)
                    .clickable(onClick = onQueue),
                contentAlignment = Alignment.Center,
            ) {
                Icon(
                    imageVector = CarIcons.PlaylistAdd,
                    contentDescription = "Add to Queue",
                    tint = palette.accent,
                    modifier = Modifier.size(20.dp),
                )
            }
        }

        if (onPlayDirect != null) {
            Box(
                modifier = Modifier
                    .size(if (compact) 40.dp else 44.dp)
                    .clip(CircleShape)
                    .background(palette.accent.copy(alpha = 0.22f))
                    .clickable(onClick = onPlayDirect),
                contentAlignment = Alignment.Center,
            ) {
                Icon(
                    imageVector = CarIcons.PlayArrow,
                    contentDescription = "Play",
                    tint = palette.accent,
                    modifier = Modifier.size(20.dp),
                )
            }
        }

        if (isCurrentlyPlaying) {
            CieloPlayingEqualizer(color = activeGreen)
        } else {
            Icon(
                imageVector = if (item.isBrowsable) CarIcons.ChevronRight else CarIcons.PlayArrow,
                contentDescription = if (item.isBrowsable) "Open folder" else "Play",
                tint = if (item.isBrowsable) palette.secondaryText else palette.accent,
                modifier = Modifier.size(if (compact) 18.dp else 22.dp),
            )
        }
    }
}
