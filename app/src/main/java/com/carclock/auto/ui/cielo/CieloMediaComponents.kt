package com.carclock.auto.ui

import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.animateColorAsState
import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateDpAsState
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.slideInHorizontally
import androidx.compose.animation.slideOutHorizontally
import androidx.compose.animation.togetherWith
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.gestures.detectDragGestures
import androidx.compose.foundation.gestures.detectHorizontalDragGestures
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.defaultMinSize
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.grid.GridCells
import androidx.compose.foundation.lazy.grid.LazyVerticalGrid
import androidx.compose.foundation.lazy.grid.items
import androidx.compose.foundation.lazy.itemsIndexed
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableLongStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.StrokeJoin
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.text.TextStyle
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
import kotlinx.coroutines.delay
import java.util.Locale
import kotlin.math.abs
import kotlin.math.sin

/**
 * Floating Material 3 Expressive Media dashboard card that hovers directly over the edge-to-edge
 * 3D map canvas in Cielo.
 *
 * Benchmarked to CarPlay & Android Auto Cielo rubrics:
 * - Dynamic radial artwork tonal glow with WCAG-guaranteed legibility in Light & Dark modes
 * - Morphing Play/Pause squircle + spring tactile press compression (`0.94f`)
 * - Animated track crossfade transitions + live 3-bar playing equalizer
 * - Glanceable tabular-numeral (`tnum`) seekbar + inline audio status feedback
 * - Car-safe touch targets (`>= 44–52dp`) and multi-session swipe/tap switching
 */
@Composable
internal fun CieloMediaCard(
    nowPlaying: PlaybackSnapshot?,
    activeSessions: List<PlaybackSnapshot>,
    actionStatus: String?,
    tokens: CieloTokens,
    compact: Boolean,
    fillHeight: Boolean = false,
    onTogglePlayPause: () -> Unit,
    onSkipPrevious: () -> Unit,
    onSkipNext: () -> Unit,
    onCycleSession: (Int) -> Unit,
    onOpenMediaWindow: () -> Unit,
    onCollapseColumn: (() -> Unit)? = null,
    modifier: Modifier = Modifier,
) {
    val cardBg by animateColorAsState(
        targetValue = tokens.cardSurface,
        animationSpec = CieloMotion.snappySpring(),
        label = "cieloMediaCardBg",
    )
    val primaryColor by animateColorAsState(
        targetValue = tokens.primary,
        animationSpec = CieloMotion.snappySpring(),
        label = "cieloMediaPrimary",
    )

    val cardShape = RoundedCornerShape(CieloShape.CardRadius)
    val glowAlpha = if (tokens.isDark) 0.34f else 0.18f
    val secondaryGlowAlpha = if (tokens.isDark) 0.16f else 0.09f

    Column(
        modifier = modifier
            .cieloStainedGlass(
                shape = cardShape,
                baseColor = cardBg,
                accentColor = primaryColor,
                tokens = tokens,
                glassId = "media_card",
                cornerRadiusDp = 26,
                elevation = 18.dp,
            )
            .drawBehind {
                // Dual-lobe expressive ambient artwork refraction across the frosted glass
                drawCircle(
                    brush = Brush.radialGradient(
                        colors = listOf(primaryColor.copy(alpha = glowAlpha), Color.Transparent),
                        center = Offset(size.width * 0.22f, size.height * 0.42f),
                        radius = size.maxDimension * 0.78f,
                    ),
                    radius = size.maxDimension * 0.78f,
                    center = Offset(size.width * 0.22f, size.height * 0.42f),
                )
                drawCircle(
                    brush = Brush.radialGradient(
                        colors = listOf(tokens.primaryContainer.copy(alpha = secondaryGlowAlpha), Color.Transparent),
                        center = Offset(size.width * 0.86f, size.height * 0.24f),
                        radius = size.maxDimension * 0.56f,
                    ),
                    radius = size.maxDimension * 0.56f,
                    center = Offset(size.width * 0.86f, size.height * 0.24f),
                )
            }
            .padding(if (compact) 12.dp else 14.dp),
        verticalArrangement = if (fillHeight) {
            Arrangement.SpaceBetween
        } else {
            Arrangement.spacedBy(if (compact) 10.dp else 12.dp)
        },
    ) {
        // Header: source pill + live playing equalizer + car-safe library & optional collapse controls
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .pointerInput(activeSessions.size) {
                    if (activeSessions.size > 1) {
                        var dragAccum = 0f
                        detectHorizontalDragGestures(
                            onDragStart = { dragAccum = 0f },
                            onHorizontalDrag = { _, dragAmount -> dragAccum += dragAmount },
                            onDragEnd = {
                                if (dragAccum <= -44f) onCycleSession(+1)
                                else if (dragAccum >= 44f) onCycleSession(-1)
                            },
                        )
                    }
                },
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Row(
                modifier = Modifier
                    .weight(1f, fill = false)
                    .defaultMinSize(minHeight = if (compact) 46.dp else 50.dp)
                    .clip(CircleShape)
                    .background(tokens.tonalContainer)
                    .border(1.dp, tokens.glassRim.copy(alpha = if (tokens.isDark) 0.18f else 0.55f), CircleShape)
                    .cieloTactileClickable {
                        if (activeSessions.size > 1) onCycleSession(+1) else onOpenMediaWindow()
                    }
                    .padding(horizontal = 15.dp, vertical = 8.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(8.dp),
            ) {
                if (nowPlaying?.isPlaying == true) {
                    CieloPlayingEqualizer(color = tokens.playingGreen)
                } else {
                    Box(
                        modifier = Modifier
                            .size(10.dp)
                            .clip(CircleShape)
                            .background(primaryColor),
                    )
                }
                Text(
                    text = nowPlaying?.appLabel ?: "Media",
                    color = tokens.textPrimary,
                    fontSize = if (compact) CieloType.LabelCompact else CieloType.ActionCompact,
                    fontWeight = FontWeight.Bold,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis,
                )
                if (activeSessions.size > 1) {
                    Text(
                        text = "• ${activeSessions.size}",
                        color = tokens.textSecondary,
                        style = TextStyle(
                            fontSize = CieloType.Meta,
                            fontWeight = FontWeight.Bold,
                            fontFeatureSettings = "tnum",
                        ),
                    )
                }
            }

            Row(
                horizontalArrangement = Arrangement.spacedBy(CieloTouch.MinSpacing),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Box(
                    modifier = Modifier
                        .size(if (compact) 46.dp else 50.dp)
                        .clip(CircleShape)
                        .background(tokens.tonalContainer)
                        .border(1.dp, tokens.glassRim.copy(alpha = if (tokens.isDark) 0.18f else 0.55f), CircleShape)
                        .cieloTactileClickable(onClick = onOpenMediaWindow),
                    contentAlignment = Alignment.Center,
                ) {
                    Icon(
                        imageVector = CarIcons.QueueMusic,
                        contentDescription = "Browse media library",
                        tint = primaryColor,
                        modifier = Modifier.size(24.dp),
                    )
                }
                if (onCollapseColumn != null) {
                    Box(
                        modifier = Modifier
                            .size(if (compact) 46.dp else 50.dp)
                            .clip(CircleShape)
                            .background(tokens.tonalContainer)
                            .border(1.dp, tokens.glassRim.copy(alpha = if (tokens.isDark) 0.18f else 0.55f), CircleShape)
                            .cieloTactileClickable(onClick = onCollapseColumn),
                        contentAlignment = Alignment.Center,
                    ) {
                        Icon(
                            imageVector = CarIcons.ChevronRight,
                            contentDescription = "Hide dashboard cards for full-screen map",
                            tint = tokens.textSecondary,
                            modifier = Modifier.size(24.dp),
                        )
                    }
                }
            }
        }

        if (nowPlaying != null) {
            // Animated Track Hero (vivid 96dp framed album art in full-height column mode)
            AnimatedContent(
                targetState = "${nowPlaying.packageName}:${nowPlaying.title}:${nowPlaying.artist}",
                transitionSpec = {
                    (slideInHorizontally(
                        initialOffsetX = { it / 6 },
                        animationSpec = CieloMotion.snappySpring(),
                    ) + fadeIn(tween(180))) togetherWith
                        (slideOutHorizontally(
                            targetOffsetX = { -it / 6 },
                            animationSpec = CieloMotion.snappySpring(),
                        ) + fadeOut(tween(120)))
                },
                label = "cieloTrackTransition",
            ) {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clip(RoundedCornerShape(CieloShape.ArtRadius))
                        .cieloTactileClickable(pressedScale = 0.98f, onClick = onOpenMediaWindow),
                    horizontalArrangement = Arrangement.spacedBy(if (compact) 12.dp else 14.dp),
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    CieloArtworkThumb(
                        snapshot = nowPlaying,
                        sizeDp = when {
                            compact -> 64
                            fillHeight -> 96
                            else -> 76
                        },
                        tokens = tokens,
                        primaryColor = primaryColor,
                    )

                    Column(
                        modifier = Modifier.weight(1f),
                        verticalArrangement = Arrangement.spacedBy(2.dp),
                    ) {
                        Text(
                            text = nowPlaying.title,
                            color = tokens.textPrimary,
                            fontSize = if (compact) CieloType.TitleCompact else CieloType.Title,
                            lineHeight = if (compact) 25.sp else 31.sp,
                            fontWeight = FontWeight.Bold,
                            letterSpacing = (-0.4).sp,
                            maxLines = if (fillHeight) 2 else 1,
                            overflow = TextOverflow.Ellipsis,
                        )
                        Text(
                            text = actionStatus ?: nowPlaying.artist.ifBlank { nowPlaying.appLabel },
                            color = if (actionStatus != null) primaryColor else tokens.textSecondary,
                            fontSize = if (compact) CieloType.BodyCompact else CieloType.Body,
                            fontWeight = FontWeight.SemiBold,
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis,
                        )
                        if (fillHeight && nowPlaying.album.isNotBlank() && actionStatus == null) {
                            Text(
                                text = nowPlaying.album,
                                color = tokens.textMuted,
                                fontSize = CieloType.Label,
                                fontWeight = FontWeight.Medium,
                                maxLines = 1,
                                overflow = TextOverflow.Ellipsis,
                            )
                        }
                    }
                }
            }

            // Glanceable live playback progress bar with tabular numerals
            if (nowPlaying.durationMs > 0L) {
                CieloPlaybackProgressBar(
                    positionMs = nowPlaying.positionMs,
                    durationMs = nowPlaying.durationMs,
                    isPlaying = nowPlaying.isPlaying,
                    trackKey = "${nowPlaying.packageName}:${nowPlaying.title}:${nowPlaying.positionMs}",
                    accentColor = primaryColor,
                    tokens = tokens,
                )
            }

            // Expressive car-safe transport row (62dp hero morphing Play/Pause + 56dp skips)
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceEvenly,
                verticalAlignment = Alignment.CenterVertically,
            ) {
                CieloTransportIconButton(
                    icon = CarIcons.SkipPrevious,
                    contentDescription = "Previous track",
                    enabled = nowPlaying.canSkipPrevious,
                    tokens = tokens,
                    compact = compact,
                    onClick = onSkipPrevious,
                )

                CieloMorphingPlayPauseButton(
                    isPlaying = nowPlaying.isPlaying,
                    accentColor = primaryColor,
                    onAccentColor = tokens.onPrimary,
                    compact = compact,
                    onClick = onTogglePlayPause,
                )

                CieloTransportIconButton(
                    icon = CarIcons.SkipNext,
                    contentDescription = "Next track",
                    enabled = nowPlaying.canSkipNext,
                    tokens = tokens,
                    compact = compact,
                    onClick = onSkipNext,
                )
            }
        } else {
            // Clean Expressive idle state
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(12.dp),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Box(
                    modifier = Modifier
                        .size(if (compact) 54.dp else 62.dp)
                        .clip(RoundedCornerShape(CieloShape.ArtRadius))
                        .background(tokens.tonalContainer),
                    contentAlignment = Alignment.Center,
                ) {
                    Icon(
                        imageVector = CarIcons.MusicNote,
                        contentDescription = null,
                        tint = primaryColor,
                        modifier = Modifier.size(if (compact) 26.dp else 30.dp),
                    )
                }
                Column(
                    modifier = Modifier.weight(1f),
                    verticalArrangement = Arrangement.spacedBy(3.dp),
                ) {
                    Text(
                        text = "Ready to Play",
                        color = tokens.textPrimary,
                        fontSize = if (compact) CieloType.TitleCompact else CieloType.Title,
                        fontWeight = FontWeight.Bold,
                        maxLines = 1,
                    )
                    Text(
                        text = actionStatus ?: "Resume audio or browse car media",
                        color = if (actionStatus != null) primaryColor else tokens.textSecondary,
                        fontSize = CieloType.Label,
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis,
                    )
                }
            }

            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(CieloTouch.MinSpacing),
            ) {
                CieloActionPill(
                    label = "Play",
                    icon = CarIcons.PlayArrow,
                    filled = true,
                    accentColor = primaryColor,
                    tokens = tokens,
                    compact = compact,
                    onClick = onTogglePlayPause,
                    modifier = Modifier.weight(1f),
                )
                CieloActionPill(
                    label = "Browse",
                    icon = CarIcons.QueueMusic,
                    filled = false,
                    accentColor = primaryColor,
                    tokens = tokens,
                    compact = compact,
                    onClick = onOpenMediaWindow,
                    modifier = Modifier.weight(1f),
                )
            }
        }
    }
}

/**
 * Floating overlapping Media Window rendered above the edge-to-edge 3D map with a tactile
 * swipe-to-dismiss edge grab bar and automotive-grade touch targets (`>= 48–58dp`).
 */
@Composable
internal fun CieloMediaWindow(
    apps: List<MediaAppEntry>,
    nowPlaying: PlaybackSnapshot?,
    activeSessions: List<PlaybackSnapshot>,
    browserState: BrowserState,
    sessionAccessGranted: Boolean,
    spotifyConfigured: Boolean,
    actionStatus: String?,
    isWideLayout: Boolean,
    tokens: CieloTokens,
    compact: Boolean,
    onRefresh: () -> Unit,
    onSelectApp: (MediaAppEntry) -> Unit,
    onSelectSession: (String) -> Unit,
    onOpenFolder: (BrowseItem) -> Unit,
    onPlayItem: (BrowseItem) -> Unit,
    onNavigateUp: () -> Unit,
    onCloseWindow: () -> Unit,
    modifier: Modifier = Modifier,
) {
    val primaryColor by animateColorAsState(
        targetValue = tokens.primary,
        animationSpec = CieloMotion.snappySpring(),
        label = "cieloMediaWindowPrimary",
    )
    var dismissDragPx by remember { mutableFloatStateOf(0f) }
    val animatedDrag by animateFloatAsState(
        targetValue = dismissDragPx,
        animationSpec = CieloMotion.snappySpring(),
        label = "cieloMediaWindowDrag",
    )

    val windowShape = RoundedCornerShape(CieloShape.WindowRadius)
    val openApp = browserState.app

    Box(
        modifier = modifier
            .graphicsLayer {
                if (isWideLayout) {
                    translationX = animatedDrag.coerceAtLeast(0f)
                } else {
                    translationY = animatedDrag.coerceAtLeast(0f)
                }
            }
            .cieloStainedGlass(
                shape = windowShape,
                baseColor = tokens.windowSurface,
                accentColor = primaryColor,
                tokens = tokens,
                glassId = "media_window",
                cornerRadiusDp = 28,
                elevation = 24.dp,
            ),
    ) {
        Row(modifier = Modifier.fillMaxSize()) {
            // Left swipe-to-dismiss grab rail on landscape/wide layouts
            if (isWideLayout) {
                Box(
                    modifier = Modifier
                        .fillMaxHeight()
                        .width(22.dp)
                        .pointerInput(Unit) {
                            detectDragGestures(
                                onDragEnd = {
                                    if (dismissDragPx > 110f) onCloseWindow()
                                    dismissDragPx = 0f
                                },
                                onDragCancel = { dismissDragPx = 0f },
                                onDrag = { _, dragAmount ->
                                    if (abs(dragAmount.x) >= abs(dragAmount.y)) {
                                        dismissDragPx = (dismissDragPx + dragAmount.x).coerceIn(0f, 320f)
                                    }
                                },
                            )
                        },
                    contentAlignment = Alignment.Center,
                ) {
                    Box(
                        modifier = Modifier
                            .width(4.dp)
                            .height(48.dp)
                            .clip(CircleShape)
                            .background(tokens.outline),
                    )
                }
            }

            Column(
                modifier = Modifier
                    .weight(1f)
                    .fillMaxHeight()
                    .padding(
                        start = if (isWideLayout) 0.dp else 14.dp,
                        end = if (compact) 12.dp else 16.dp,
                        top = if (compact) 10.dp else 14.dp,
                        bottom = if (compact) 12.dp else 16.dp,
                    ),
                verticalArrangement = Arrangement.spacedBy(if (compact) 8.dp else 12.dp),
            ) {
                // Top drag pill on portrait sheet layout
                if (!isWideLayout) {
                    Box(
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(18.dp)
                            .pointerInput(Unit) {
                                detectDragGestures(
                                    onDragEnd = {
                                        if (dismissDragPx > 90f) onCloseWindow()
                                        dismissDragPx = 0f
                                    },
                                    onDragCancel = { dismissDragPx = 0f },
                                    onDrag = { _, dragAmount ->
                                        dismissDragPx = (dismissDragPx + dragAmount.y).coerceIn(0f, 320f)
                                    },
                                )
                            },
                        contentAlignment = Alignment.Center,
                    ) {
                        Box(
                            modifier = Modifier
                                .width(42.dp)
                                .height(4.dp)
                                .clip(CircleShape)
                                .background(tokens.outline),
                        )
                    }
                }

                // Floating window header (all buttons >= 52dp car-safe targets)
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(CieloTouch.MinSpacing),
                ) {
                    if (openApp != null) {
                        Box(
                            modifier = Modifier
                                .size(CieloTouch.CompactTarget)
                                .clip(CircleShape)
                                .background(tokens.tonalContainer)
                                .cieloTactileClickable(onClick = onNavigateUp),
                            contentAlignment = Alignment.Center,
                        ) {
                            Icon(
                                imageVector = CarIcons.ArrowBack,
                                contentDescription = "Back",
                                tint = tokens.textPrimary,
                                modifier = Modifier.size(24.dp),
                            )
                        }
                    } else {
                        Box(
                            modifier = Modifier
                                .size(48.dp)
                                .clip(CircleShape)
                                .background(tokens.primaryContainer),
                            contentAlignment = Alignment.Center,
                        ) {
                            Icon(
                                imageVector = CarIcons.MusicNote,
                                contentDescription = null,
                                tint = tokens.onPrimaryContainer,
                                modifier = Modifier.size(24.dp),
                            )
                        }
                    }

                    Column(modifier = Modifier.weight(1f)) {
                        val heading = when {
                            openApp == null -> "Media"
                            browserState.stack.size > 1 -> browserState.stack.last().title
                            else -> openApp.label
                        }
                        Text(
                            text = heading,
                            color = tokens.textPrimary,
                            fontSize = if (compact) CieloType.HeroCompact else CieloType.Hero,
                            fontWeight = FontWeight.Bold,
                            letterSpacing = (-0.3).sp,
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis,
                        )
                        val sub = actionStatus ?: when {
                            openApp != null && browserState.connecting -> "Connecting to ${openApp.label}…"
                            openApp != null && browserState.loadingChildren -> "Loading library…"
                            openApp != null && browserState.sessionOnly -> "Active session controls"
                            openApp != null -> "${browserState.items.size} items"
                            sessionAccessGranted -> "${apps.size} car media apps"
                            else -> "Grant Notification Access for all active players"
                        }
                        Text(
                            text = sub,
                            color = if (actionStatus != null) primaryColor else tokens.textSecondary,
                            fontSize = CieloType.Label,
                            fontWeight = FontWeight.Medium,
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis,
                        )
                    }

                    Box(
                        modifier = Modifier
                            .size(CieloTouch.CompactTarget)
                            .clip(CircleShape)
                            .background(tokens.tonalContainer)
                            .cieloTactileClickable(onClick = onRefresh),
                        contentAlignment = Alignment.Center,
                    ) {
                        Icon(
                            imageVector = CarIcons.Refresh,
                            contentDescription = "Refresh media",
                            tint = primaryColor,
                            modifier = Modifier.size(24.dp),
                        )
                    }

                    Box(
                        modifier = Modifier
                            .size(CieloTouch.CompactTarget)
                            .clip(CircleShape)
                            .background(tokens.tonalContainer)
                            .cieloTactileClickable(onClick = onCloseWindow),
                        contentAlignment = Alignment.Center,
                    ) {
                        Icon(
                            imageVector = CarIcons.Close,
                            contentDescription = "Close media window",
                            tint = tokens.textPrimary,
                            modifier = Modifier.size(24.dp),
                        )
                    }
                }

                // Active session pills when multiple sessions exist
                if (activeSessions.size > 1 && openApp == null) {
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .horizontalScroll(rememberScrollState()),
                        horizontalArrangement = Arrangement.spacedBy(CieloTouch.MinSpacing),
                    ) {
                        activeSessions.forEach { session ->
                            val selected = session.packageName == nowPlaying?.packageName
                            Row(
                                modifier = Modifier
                                    .defaultMinSize(minHeight = CieloTouch.CompactTarget)
                                    .clip(CircleShape)
                                    .background(if (selected) tokens.primaryContainer else tokens.tonalContainer)
                                    .border(
                                        width = 1.dp,
                                        color = if (selected) primaryColor else tokens.outlineSubtle,
                                        shape = CircleShape,
                                    )
                                    .cieloTactileClickable { onSelectSession(session.packageName) }
                                    .padding(horizontal = 16.dp, vertical = 10.dp),
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(7.dp),
                            ) {
                                if (session.isPlaying) {
                                    CieloPlayingEqualizer(color = tokens.playingGreen)
                                }
                                Text(
                                    text = session.appLabel,
                                    color = if (selected) tokens.onPrimaryContainer else tokens.textSecondary,
                                    fontSize = CieloType.Action,
                                    fontWeight = FontWeight.Bold,
                                    maxLines = 1,
                                )
                            }
                        }
                    }
                }

                // Compact Now Playing strip inside the floating window
                nowPlaying?.let { np ->
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .clip(RoundedCornerShape(CieloShape.TileRadius))
                            .background(tokens.cardSurfaceElevated)
                            .border(1.25.dp, tokens.outlineSubtle, RoundedCornerShape(CieloShape.TileRadius))
                            .padding(horizontal = 14.dp, vertical = 10.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(12.dp),
                    ) {
                        CieloArtworkThumb(
                            snapshot = np,
                            sizeDp = if (compact) 48 else 56,
                            tokens = tokens,
                            primaryColor = primaryColor,
                        )
                        Column(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(2.dp)) {
                            Text(
                                text = np.title,
                                color = tokens.textPrimary,
                                fontSize = if (compact) CieloType.BodyCompact else CieloType.BodyLarge,
                                fontWeight = FontWeight.Bold,
                                maxLines = 1,
                                overflow = TextOverflow.Ellipsis,
                            )
                            Text(
                                text = np.subtitle,
                                color = tokens.textSecondary,
                                fontSize = CieloType.Label,
                                fontWeight = FontWeight.Medium,
                                maxLines = 1,
                                overflow = TextOverflow.Ellipsis,
                            )
                        }
                        CieloTransportIconButton(
                            icon = CarIcons.SkipPrevious,
                            contentDescription = "Previous",
                            enabled = np.canSkipPrevious,
                            tokens = tokens,
                            compact = true,
                            onClick = { CarMediaHub.skipPrevious() },
                        )
                        CieloMorphingPlayPauseButton(
                            isPlaying = np.isPlaying,
                            accentColor = primaryColor,
                            onAccentColor = tokens.onPrimary,
                            compact = true,
                            onClick = { CarMediaHub.togglePlayPause() },
                        )
                        CieloTransportIconButton(
                            icon = CarIcons.SkipNext,
                            contentDescription = "Next",
                            enabled = np.canSkipNext,
                            tokens = tokens,
                            compact = true,
                            onClick = { CarMediaHub.skipNext() },
                        )
                    }
                }

                // Body: Media App Grid or Library Browser
                Box(
                    modifier = Modifier
                        .weight(1f)
                        .fillMaxWidth(),
                ) {
                    if (openApp == null) {
                        if (apps.isEmpty()) {
                            Column(
                                modifier = Modifier
                                    .fillMaxSize()
                                    .padding(16.dp),
                                horizontalAlignment = Alignment.CenterHorizontally,
                                verticalArrangement = Arrangement.Center,
                            ) {
                                Icon(
                                    imageVector = CarIcons.MusicNote,
                                    contentDescription = null,
                                    tint = tokens.textMuted,
                                    modifier = Modifier.size(44.dp),
                                )
                                Spacer(Modifier.height(10.dp))
                                Text(
                                    text = "No media apps discovered",
                                    color = tokens.textPrimary,
                                    fontSize = CieloType.Title,
                                    fontWeight = FontWeight.Bold,
                                    textAlign = TextAlign.Center,
                                )
                                Text(
                                    text = "Start audio on your phone or enable Notification Access.",
                                    color = tokens.textSecondary,
                                    fontSize = CieloType.Label,
                                    textAlign = TextAlign.Center,
                                )
                            }
                        } else {
                            LazyVerticalGrid(
                                columns = GridCells.Adaptive(minSize = if (compact) 128.dp else 148.dp),
                                modifier = Modifier.fillMaxSize(),
                                contentPadding = PaddingValues(vertical = 2.dp),
                                horizontalArrangement = Arrangement.spacedBy(CieloTouch.MinSpacing),
                                verticalArrangement = Arrangement.spacedBy(CieloTouch.MinSpacing),
                            ) {
                                items(apps, key = { it.packageName }) { app ->
                                    val isSpotify = SpotifyAppRemoteConfig.isSpotifyPackage(app.packageName)
                                    val badge = when {
                                        app.isPlaying -> "Playing"
                                        isSpotify && spotifyConfigured -> "Spotify"
                                        app.canBrowse -> "Library"
                                        else -> "Session"
                                    }
                                    Column(
                                        modifier = Modifier
                                            .clip(RoundedCornerShape(CieloShape.TileRadius))
                                            .background(tokens.tonalContainer.copy(alpha = 0.78f))
                                            .border(
                                                width = if (app.isPlaying) 1.5.dp else 1.dp,
                                                color = if (app.isPlaying) tokens.playingGreen else tokens.outlineSubtle,
                                                shape = RoundedCornerShape(CieloShape.TileRadius),
                                            )
                                            .cieloTactileClickable { onSelectApp(app) }
                                            .padding(horizontal = 12.dp, vertical = 14.dp),
                                        horizontalAlignment = Alignment.CenterHorizontally,
                                        verticalArrangement = Arrangement.spacedBy(7.dp),
                                    ) {
                                        val bmp = app.icon
                                        if (bmp != null) {
                                            Image(
                                                bitmap = bmp,
                                                contentDescription = app.label,
                                                modifier = Modifier
                                                    .size(if (compact) 48.dp else 56.dp)
                                                    .clip(RoundedCornerShape(14.dp)),
                                            )
                                        } else {
                                            Box(
                                                modifier = Modifier
                                                    .size(if (compact) 48.dp else 56.dp)
                                                    .clip(CircleShape)
                                                    .background(tokens.primaryContainer),
                                                contentAlignment = Alignment.Center,
                                            ) {
                                                Icon(
                                                    imageVector = CarIcons.MusicNote,
                                                    contentDescription = null,
                                                    tint = tokens.onPrimaryContainer,
                                                    modifier = Modifier.size(26.dp),
                                                )
                                            }
                                        }
                                        Text(
                                            text = app.label,
                                            color = tokens.textPrimary,
                                            fontSize = CieloType.Action,
                                            fontWeight = FontWeight.Bold,
                                            maxLines = 1,
                                            overflow = TextOverflow.Ellipsis,
                                            textAlign = TextAlign.Center,
                                        )
                                        Text(
                                            text = badge,
                                            color = if (app.isPlaying) tokens.playingGreen else primaryColor,
                                            fontSize = CieloType.Meta,
                                            fontWeight = FontWeight.SemiBold,
                                        )
                                    }
                                }
                            }
                        }
                    } else if (browserState.sessionOnly) {
                        Column(
                            modifier = Modifier
                                .fillMaxSize()
                                .padding(14.dp),
                            horizontalAlignment = Alignment.CenterHorizontally,
                            verticalArrangement = Arrangement.Center,
                        ) {
                            Text(
                                text = "${openApp.label} Session Controls",
                                color = tokens.textPrimary,
                                fontSize = CieloType.Title,
                                fontWeight = FontWeight.Bold,
                            )
                            Spacer(Modifier.height(8.dp))
                            Text(
                                text = browserState.error
                                    ?: "Control playback above while keeping 3D Maps live beside this window.",
                                color = tokens.textSecondary,
                                fontSize = CieloType.Label,
                                textAlign = TextAlign.Center,
                            )
                        }
                    } else if (browserState.connecting || (browserState.loadingChildren && browserState.items.isEmpty())) {
                        Box(modifier = Modifier.fillMaxSize(), contentAlignment = Alignment.Center) {
                            Text(
                                text = if (browserState.connecting) "Connecting to ${openApp.label}…" else "Loading library…",
                                color = tokens.textSecondary,
                                fontSize = CieloType.Body,
                                fontWeight = FontWeight.Medium,
                            )
                        }
                    } else if (browserState.items.isEmpty()) {
                        Box(modifier = Modifier.fillMaxSize(), contentAlignment = Alignment.Center) {
                            Text(
                                text = browserState.error ?: "No playable items here",
                                color = tokens.textSecondary,
                                fontSize = CieloType.Body,
                                textAlign = TextAlign.Center,
                            )
                        }
                    } else {
                        LazyColumn(
                            modifier = Modifier.fillMaxSize(),
                            verticalArrangement = Arrangement.spacedBy(CieloTouch.MinSpacing),
                            contentPadding = PaddingValues(vertical = 2.dp),
                        ) {
                            itemsIndexed(
                                items = browserState.items,
                                key = { index, item -> "${item.mediaId}#$index" },
                            ) { _, item ->
                                Row(
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .defaultMinSize(minHeight = if (compact) 68.dp else 84.dp)
                                        .clip(RoundedCornerShape(CieloShape.TileRadius))
                                        .background(tokens.tonalContainer.copy(alpha = 0.72f))
                                        .cieloTactileClickable(pressedScale = 0.98f) {
                                            if (item.isBrowsable && !item.isPlayable) onOpenFolder(item)
                                            else if (item.isPlayable) onPlayItem(item)
                                            else if (item.isBrowsable) onOpenFolder(item)
                                        }
                                        .padding(horizontal = 16.dp, vertical = 12.dp),
                                    verticalAlignment = Alignment.CenterVertically,
                                    horizontalArrangement = Arrangement.spacedBy(14.dp),
                                ) {
                                    val bmp = item.icon
                                    if (bmp != null) {
                                        Image(
                                            bitmap = bmp,
                                            contentDescription = item.title,
                                            contentScale = ContentScale.Crop,
                                            modifier = Modifier
                                                .size(58.dp)
                                                .clip(RoundedCornerShape(14.dp)),
                                        )
                                    } else {
                                        Box(
                                            modifier = Modifier
                                                .size(58.dp)
                                                .clip(RoundedCornerShape(14.dp))
                                                .background(tokens.primaryContainer.copy(alpha = 0.80f)),
                                            contentAlignment = Alignment.Center,
                                        ) {
                                            Icon(
                                                imageVector = if (item.isBrowsable && !item.isPlayable) CarIcons.Folder else CarIcons.MusicNote,
                                                contentDescription = null,
                                                tint = tokens.onPrimaryContainer,
                                                modifier = Modifier.size(28.dp),
                                            )
                                        }
                                    }

                                    Column(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(3.dp)) {
                                        Text(
                                            text = item.title,
                                            color = tokens.textPrimary,
                                            fontSize = CieloType.BodyLarge,
                                            fontWeight = FontWeight.Bold,
                                            maxLines = 1,
                                            overflow = TextOverflow.Ellipsis,
                                        )
                                        if (item.subtitle.isNotBlank()) {
                                            Text(
                                                text = item.subtitle,
                                                color = tokens.textSecondary,
                                                fontSize = CieloType.Label,
                                                fontWeight = FontWeight.Medium,
                                                maxLines = 1,
                                                overflow = TextOverflow.Ellipsis,
                                            )
                                        }
                                    }

                                    Icon(
                                        imageVector = if (item.isBrowsable && !item.isPlayable) {
                                            CarIcons.ChevronRight
                                        } else {
                                            CarIcons.PlayArrow
                                        },
                                        contentDescription = null,
                                        tint = if (item.isPlayable) primaryColor else tokens.textSecondary,
                                        modifier = Modifier.size(30.dp),
                                    )
                                }
                            }
                        }
                    }
                }
            }
        }
    }
}

/** Subtle 3-bar live audio equalizer micro-animation used when media or TTS speech is active. */
@Composable
internal fun CieloPlayingEqualizer(
    color: Color,
    modifier: Modifier = Modifier,
) {
    val infinite = rememberInfiniteTransition(label = "cieloEq")
    val phase by infinite.animateFloat(
        initialValue = 0f,
        targetValue = 6.2831855f,
        animationSpec = infiniteRepeatable(
            animation = tween(900, easing = LinearEasing),
            repeatMode = RepeatMode.Restart,
        ),
        label = "cieloEqPhase",
    )
    Row(
        modifier = modifier.height(18.dp),
        horizontalArrangement = Arrangement.spacedBy(3.dp),
        verticalAlignment = Alignment.Bottom,
    ) {
        repeat(3) { idx ->
            val wave = ((sin(phase + idx * 1.45f) + 1f) * 0.5f)
            val barH = (6f + 12f * wave).dp
            Box(
                modifier = Modifier
                    .width(3.5.dp)
                    .height(barH)
                    .clip(CircleShape)
                    .background(color),
            )
        }
    }
}

@Composable
private fun CieloArtworkThumb(
    snapshot: PlaybackSnapshot,
    sizeDp: Int,
    tokens: CieloTokens,
    primaryColor: Color,
) {
    val art = snapshot.artwork
    val shape = RoundedCornerShape(CieloShape.ArtRadius)
    val rimColor = Color.White.copy(alpha = if (tokens.isDark) 0.30f else 0.78f)
    if (art != null) {
        Image(
            bitmap = art,
            contentDescription = snapshot.title,
            contentScale = ContentScale.Crop,
            modifier = Modifier
                .size(sizeDp.dp)
                .shadow(
                    elevation = 10.dp,
                    shape = shape,
                    ambientColor = primaryColor.copy(alpha = 0.45f),
                    spotColor = tokens.shadowAmbient,
                )
                .clip(shape)
                .border(1.5.dp, rimColor, shape),
        )
    } else {
        Box(
            modifier = Modifier
                .size(sizeDp.dp)
                .shadow(8.dp, shape, ambientColor = primaryColor.copy(alpha = 0.35f), spotColor = tokens.shadowAmbient)
                .clip(shape)
                .background(tokens.primaryContainer)
                .border(1.5.dp, primaryColor.copy(alpha = 0.42f), shape),
            contentAlignment = Alignment.Center,
        ) {
            Icon(
                imageVector = CarIcons.MusicNote,
                contentDescription = null,
                tint = tokens.onPrimaryContainer,
                modifier = Modifier.size((sizeDp * 0.46f).dp),
            )
        }
    }
}

/**
 * Signature Material 3 Expressive animated wavy playback scrubber:
 * - Organic undulating sine wave along the elapsed segment when playing
 * - Smoothly flattens to a crisp rounded line when paused
 * - Glowing playhead thumb with specular rim for instant arm's-length glanceability
 */
@Composable
private fun CieloPlaybackProgressBar(
    positionMs: Long,
    durationMs: Long,
    isPlaying: Boolean,
    trackKey: String,
    accentColor: Color,
    tokens: CieloTokens,
) {
    var livePosMs by remember(trackKey) { mutableLongStateOf(positionMs.coerceIn(0L, durationMs)) }

    LaunchedEffect(trackKey, isPlaying, durationMs) {
        livePosMs = positionMs.coerceIn(0L, durationMs)
        if (!isPlaying) return@LaunchedEffect
        while (livePosMs < durationMs) {
            delay(1_000L)
            livePosMs = (livePosMs + 1_000L).coerceAtMost(durationMs)
        }
    }

    val targetFraction = (livePosMs.toFloat() / durationMs.toFloat()).coerceIn(0f, 1f)
    val animatedFraction by animateFloatAsState(
        targetValue = targetFraction,
        animationSpec = CieloMotion.snappySpring(),
        label = "cieloProgressFraction",
    )
    val waveAmplitude by animateFloatAsState(
        targetValue = if (isPlaying) 1f else 0f,
        animationSpec = CieloMotion.snappySpring(),
        label = "cieloWaveAmp",
    )
    val infinite = rememberInfiniteTransition(label = "cieloWavePhase")
    val wavePhase by infinite.animateFloat(
        initialValue = 0f,
        targetValue = 6.2831855f,
        animationSpec = infiniteRepeatable(
            animation = tween(durationMillis = 1600, easing = LinearEasing),
            repeatMode = RepeatMode.Restart,
        ),
        label = "cieloWavePhaseAnim",
    )

    val inactiveColor = tokens.tonalContainer.copy(alpha = if (tokens.isDark) 0.92f else 0.95f)
    val thumbRim = if (tokens.isDark) Color.White.copy(alpha = 0.90f) else Color.White

    Column(verticalArrangement = Arrangement.spacedBy(3.dp)) {
        Canvas(
            modifier = Modifier
                .fillMaxWidth()
                .height(22.dp),
        ) {
            val midY = size.height / 2f
            val strokePx = 4.5.dp.toPx()
            val thumbRadius = 6.5.dp.toPx()
            val padX = thumbRadius + 1.dp.toPx()
            val usableW = (size.width - padX * 2f).coerceAtLeast(1f)
            val progressX = padX + usableW * animatedFraction.coerceIn(0.02f, 1f)

            // Remaining inactive track
            drawLine(
                color = inactiveColor,
                start = Offset(progressX, midY),
                end = Offset(size.width - padX, midY),
                strokeWidth = strokePx,
                cap = StrokeCap.Round,
            )

            // Active elapsed segment: animated M3E sine wave when playing, clean line when paused
            val ampPx = 3.6.dp.toPx() * waveAmplitude
            val waveLenPx = 22.dp.toPx()
            val activeLen = (progressX - padX).coerceAtLeast(1f)
            val path = Path()
            val stepPx = 3f
            var dx = 0f
            var first = true
            while (dx <= activeLen) {
                val x = padX + dx
                // Taper wave softly near the thumb so it meets the playhead cleanly
                val edgeTaper = ((activeLen - dx) / 14.dp.toPx()).coerceIn(0f, 1f)
                val y = midY + sin((dx / waveLenPx) * 6.2831855f - wavePhase) * ampPx * edgeTaper
                if (first) {
                    path.moveTo(x, y)
                    first = false
                } else {
                    path.lineTo(x, y)
                }
                dx += stepPx
            }
            path.lineTo(progressX, midY)

            drawPath(
                path = path,
                color = accentColor,
                style = Stroke(
                    width = strokePx,
                    cap = StrokeCap.Round,
                    join = StrokeJoin.Round,
                ),
            )

            // Glowing playhead thumb
            drawCircle(
                color = accentColor.copy(alpha = 0.28f),
                radius = thumbRadius * 1.55f,
                center = Offset(progressX, midY),
            )
            drawCircle(
                color = accentColor,
                radius = thumbRadius,
                center = Offset(progressX, midY),
            )
            drawCircle(
                color = thumbRim,
                radius = thumbRadius * 0.46f,
                center = Offset(progressX, midY),
            )
        }
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
        ) {
            Text(
                text = formatMediaDuration(livePosMs),
                color = tokens.textMuted,
                style = TextStyle(
                    fontSize = CieloType.Meta,
                    fontWeight = FontWeight.SemiBold,
                    fontFeatureSettings = "tnum",
                ),
            )
            Text(
                text = formatMediaDuration(durationMs),
                color = tokens.textMuted,
                style = TextStyle(
                    fontSize = CieloType.Meta,
                    fontWeight = FontWeight.SemiBold,
                    fontFeatureSettings = "tnum",
                ),
            )
        }
    }
}

/**
 * Signature Material 3 Expressive Play/Pause button: smoothly morphs between a full circle
 * when paused and a soft rounded squircle when actively playing, with tactile spring compression.
 */
@Composable
internal fun CieloMorphingPlayPauseButton(
    isPlaying: Boolean,
    accentColor: Color,
    onAccentColor: Color,
    compact: Boolean,
    onClick: () -> Unit,
) {
    val cornerRadius by animateDpAsState(
        targetValue = if (isPlaying) 22.dp else 37.dp,
        animationSpec = CieloMotion.expressiveSpring(),
        label = "playPauseCornerMorph",
    )
    val width by animateDpAsState(
        targetValue = when {
            compact && isPlaying -> 72.dp
            compact -> 60.dp
            isPlaying -> 104.dp
            else -> 76.dp
        },
        animationSpec = CieloMotion.expressiveSpring(),
        label = "playPauseWidthMorph",
    )
    val height = if (compact) CieloTouch.CompactTarget else CieloTouch.PrimaryTarget
    val shape = RoundedCornerShape(cornerRadius)

    Box(
        modifier = Modifier
            .size(width = width, height = height)
            .shadow(
                elevation = if (isPlaying) 12.dp else 8.dp,
                shape = shape,
                ambientColor = accentColor.copy(alpha = 0.55f),
                spotColor = accentColor.copy(alpha = 0.55f),
            )
            .clip(shape)
            .background(accentColor)
            .border(1.2.dp, Color.White.copy(alpha = 0.30f), shape)
            .cieloTactileClickable(onClick = onClick),
        contentAlignment = Alignment.Center,
    ) {
        Icon(
            imageVector = if (isPlaying) CarIcons.Pause else CarIcons.PlayArrow,
            contentDescription = if (isPlaying) "Pause" else "Play",
            tint = onAccentColor,
            modifier = Modifier.size(if (compact) 28.dp else 38.dp),
        )
    }
}

@Composable
private fun CieloTransportIconButton(
    icon: ImageVector,
    contentDescription: String,
    enabled: Boolean,
    tokens: CieloTokens,
    compact: Boolean,
    onClick: () -> Unit,
) {
    Box(
        modifier = Modifier
            .size(if (compact) CieloTouch.CompactTarget else CieloTouch.StandardTarget)
            .clip(CircleShape)
            .background(tokens.tonalContainer.copy(alpha = if (enabled) 0.96f else 0.44f))
            .border(
                1.2.dp,
                tokens.glassRim.copy(alpha = if (enabled) (if (tokens.isDark) 0.24f else 0.72f) else 0.12f),
                CircleShape,
            )
            .cieloTactileClickable(enabled = enabled, onClick = onClick),
        contentAlignment = Alignment.Center,
    ) {
        Icon(
            imageVector = icon,
            contentDescription = contentDescription,
            tint = if (enabled) tokens.textPrimary else tokens.textMuted.copy(alpha = 0.45f),
            modifier = Modifier.size(if (compact) 26.dp else 32.dp),
        )
    }
}

@Composable
internal fun CieloActionPill(
    label: String,
    icon: ImageVector,
    filled: Boolean,
    accentColor: Color,
    tokens: CieloTokens,
    compact: Boolean,
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
) {
    val bg = if (filled) accentColor else tokens.tonalContainer
    val fg = if (filled) tokens.onPrimary else tokens.textPrimary
    Row(
        modifier = modifier
            .defaultMinSize(minHeight = if (compact) CieloTouch.CompactTarget else CieloTouch.StandardTarget)
            .clip(CircleShape)
            .background(bg)
            .cieloTactileClickable(onClick = onClick)
            .padding(horizontal = if (compact) 14.dp else 16.dp, vertical = 12.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(8.dp, Alignment.CenterHorizontally),
    ) {
        Icon(
            imageVector = icon,
            contentDescription = null,
            tint = fg,
            modifier = Modifier.size(if (compact) 22.dp else 25.dp),
        )
        Text(
            text = label,
            color = fg,
            fontSize = if (compact) CieloType.ActionCompact else CieloType.Action,
            fontWeight = FontWeight.Bold,
            maxLines = 1,
            softWrap = false,
            overflow = TextOverflow.Ellipsis,
        )
    }
}

internal fun formatMediaDuration(ms: Long): String {
    val totalSec = (ms.coerceAtLeast(0L) / 1_000L).toInt()
    val hours = totalSec / 3600
    val mins = (totalSec % 3600) / 60
    val secs = totalSec % 60
    return if (hours > 0) {
        String.format(Locale.US, "%d:%02d:%02d", hours, mins, secs)
    } else {
        String.format(Locale.US, "%d:%02d", mins, secs)
    }
}
