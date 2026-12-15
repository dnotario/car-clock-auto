package com.carclock.auto.ui

import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.SizeTransform
import androidx.compose.animation.animateColorAsState
import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateDpAsState
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.snap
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
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.defaultMinSize
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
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
import androidx.compose.runtime.mutableStateOf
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
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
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
import kotlin.math.PI
import kotlin.math.abs
import kotlin.math.cos
import kotlin.math.roundToLong
import kotlin.math.sin

internal sealed interface CieloSpotifyVoicePhase {
    data object Idle : CieloSpotifyVoicePhase
    data class Listening(val sourceLabel: String, val liveText: String) : CieloSpotifyVoicePhase
    data class Searching(val query: String) : CieloSpotifyVoicePhase
    data class Error(val message: String) : CieloSpotifyVoicePhase
}

internal enum class CieloSpotifySearchFilter(val label: String) {
    ALL("All"),
    SONGS("Songs"),
    PODCASTS("Podcasts"),
    ALBUMS("Albums"),
    PLAYLISTS("Playlists"),
}

internal fun classifySpotifySearchItem(item: BrowseItem): CieloSpotifySearchFilter {
    val id = item.mediaId.lowercase(Locale.US)
    val sub = item.subtitle.lowercase(Locale.US)
    return when {
        id.contains(":episode:") || id.contains(":show:") ||
            sub.startsWith("podcast") || sub.startsWith("episode") -> CieloSpotifySearchFilter.PODCASTS
        id.contains(":album:") || sub.startsWith("album") -> CieloSpotifySearchFilter.ALBUMS
        id.contains(":playlist:") || sub.startsWith("playlist") -> CieloSpotifySearchFilter.PLAYLISTS
        id.contains(":track:") || sub.startsWith("song") || sub.startsWith("track") -> CieloSpotifySearchFilter.SONGS
        item.isBrowsable -> CieloSpotifySearchFilter.PLAYLISTS
        else -> CieloSpotifySearchFilter.SONGS
    }
}

internal fun filterSpotifySearchItems(
    items: List<BrowseItem>,
    filter: CieloSpotifySearchFilter,
): List<BrowseItem> {
    if (filter == CieloSpotifySearchFilter.ALL) return items
    return items.filter { classifySpotifySearchItem(it) == filter }
}

/**
 * Floating Material 3 Expressive Media dashboard card that hovers directly over the edge-to-edge
 * 3D map canvas in Cielo.
 *
 * Benchmarked to CarPlay & Android Auto Cielo rubrics:
 * - Dynamic radial artwork tonal glow with WCAG-guaranteed legibility in Light & Dark modes
 * - Morphing Play/Pause squircle + spring tactile press compression (`0.94f`)
 * - Animated track crossfade transitions + live 3-bar playing equalizer
 * - Interactive tabular-numeral (`tnum`) seekbar + inline audio status feedback
 * - Podcast-aware ±15s & speed controls, Like/Save, Shuffle/Repeat, Queue, and Go to Episodes/Album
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
    onSeekTo: (Long) -> Unit = { CarMediaHub.seekTo(it) },
    onSeekRelative: (Long) -> Unit = { CarMediaHub.seekRelative(it) },
    onToggleShuffle: () -> Unit = { CarMediaHub.toggleShuffle() },
    onToggleRepeat: () -> Unit = { CarMediaHub.toggleRepeat() },
    onCyclePodcastSpeed: () -> Unit = { CarMediaHub.cyclePodcastSpeed() },
    onToggleLike: () -> Unit = { CarMediaHub.toggleLikeCurrent() },
    onOpenJumpTarget: (() -> Unit)? = null,
    onOpenContextTarget: (() -> Unit)? = null,
    onOpenQueue: (() -> Unit)? = null,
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
            Arrangement.spacedBy(if (compact) 8.dp else 10.dp)
        },
    ) {
        // Header: source pill (tap to switch sessions) + live playing equalizer + library & collapse controls
        Row(
            modifier = Modifier.fillMaxWidth(),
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
            val jumpTarget = remember(nowPlaying) { CarMediaHub.resolveJumpTarget(nowPlaying) }
            val contextTarget = remember(nowPlaying) { CarMediaHub.resolveContextTarget(nowPlaying) }
            val showRichRow = nowPlaying.isSpotify || nowPlaying.isPodcast || nowPlaying.canSave ||
                nowPlaying.canToggleShuffle || nowPlaying.canToggleRepeat

            // Animated Track Hero (3 locked single-line text slots — zero vertical jank AND zero descender clipping)
            val heroMinHeight = when {
                compact -> 72.dp
                fillHeight && !showRichRow -> 86.dp
                else -> 80.dp
            }
            AnimatedContent(
                targetState = "${nowPlaying.packageName}:${nowPlaying.title}:${nowPlaying.artist}",
                transitionSpec = {
                    ((slideInHorizontally(
                        initialOffsetX = { it / 6 },
                        animationSpec = CieloMotion.snappySpring(),
                    ) + fadeIn(tween(180))) togetherWith
                        (slideOutHorizontally(
                            targetOffsetX = { -it / 6 },
                            animationSpec = CieloMotion.snappySpring(),
                        ) + fadeOut(tween(120)))) using SizeTransform(clip = false) { _, _ -> snap() }
                },
                modifier = Modifier
                    .fillMaxWidth()
                    .heightIn(min = heroMinHeight),
                label = "cieloTrackTransition",
            ) {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clip(RoundedCornerShape(CieloShape.ArtRadius))
                        .cieloTactileClickable(pressedScale = 0.98f) {
                            if (nowPlaying.isSpotify && onOpenJumpTarget != null) {
                                onOpenJumpTarget()
                            } else {
                                onOpenMediaWindow()
                            }
                        },
                    horizontalArrangement = Arrangement.spacedBy(if (compact) 12.dp else 14.dp),
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    CieloArtworkThumb(
                        snapshot = nowPlaying,
                        sizeDp = when {
                            compact -> 58
                            fillHeight && showRichRow -> 72
                            fillHeight -> 80
                            else -> 70
                        },
                        tokens = tokens,
                        primaryColor = primaryColor,
                    )

                    Column(
                        modifier = Modifier.weight(1f),
                        verticalArrangement = Arrangement.spacedBy(2.dp, Alignment.CenterVertically),
                    ) {
                        Text(
                            text = nowPlaying.title,
                            color = tokens.textPrimary,
                            fontSize = if (compact) CieloType.TitleCompact else CieloType.Title,
                            lineHeight = if (compact) 23.sp else 27.sp,
                            fontWeight = FontWeight.Bold,
                            letterSpacing = (-0.4).sp,
                            minLines = 1,
                            maxLines = 1,
                            softWrap = false,
                            overflow = TextOverflow.Ellipsis,
                        )
                        Text(
                            text = actionStatus ?: nowPlaying.artist.ifBlank { nowPlaying.appLabel },
                            color = if (actionStatus != null) primaryColor else tokens.textSecondary,
                            fontSize = if (compact) CieloType.BodyCompact else CieloType.Body,
                            lineHeight = if (compact) 21.sp else 24.sp,
                            fontWeight = FontWeight.SemiBold,
                            minLines = 1,
                            maxLines = 1,
                            softWrap = false,
                            overflow = TextOverflow.Ellipsis,
                        )
                        val hasDistinctContext = actionStatus == null &&
                            nowPlaying.contextTitle.isNotBlank() &&
                            nowPlaying.contextTitle != nowPlaying.album
                        val canTapContext = hasDistinctContext && onOpenContextTarget != null &&
                            contextTarget != null && contextTarget.webNodeId != jumpTarget?.webNodeId
                        val metaLine = when {
                            actionStatus != null -> ""
                            hasDistinctContext -> if (canTapContext) {
                                "From ${nowPlaying.contextTitle} ▸"
                            } else {
                                "From ${nowPlaying.contextTitle}"
                            }
                            nowPlaying.album.isNotBlank() -> nowPlaying.album
                            else -> ""
                        }
                        val metaMod = if (canTapContext) {
                            Modifier
                                .clip(RoundedCornerShape(8.dp))
                                .cieloTactileClickable(pressedScale = 0.96f, onClick = { onOpenContextTarget?.invoke() })
                                .padding(vertical = 1.dp)
                        } else {
                            Modifier
                        }
                        // Always reserve the 3rd metadata line so toggling actionStatus or skipping
                        // to a track without album/playlist info never shifts controls vertically.
                        Text(
                            text = metaLine.ifBlank { " " },
                            color = if (canTapContext) {
                                primaryColor
                            } else {
                                tokens.textMuted
                            },
                            fontSize = if (compact) CieloType.Meta else CieloType.LabelCompact,
                            lineHeight = if (compact) 18.sp else 20.sp,
                            fontWeight = if (hasDistinctContext) FontWeight.SemiBold else FontWeight.Medium,
                            minLines = 1,
                            maxLines = 1,
                            softWrap = false,
                            overflow = TextOverflow.Ellipsis,
                            modifier = metaMod,
                        )
                    }
                }
            }

            // Interactive live playback progress scrubber with tabular numerals (swipe-excluded)
            if (nowPlaying.durationMs > 0L || nowPlaying.isSpotify || nowPlaying.canSeek) {
                CieloPlaybackProgressBar(
                    positionMs = nowPlaying.positionMs,
                    durationMs = nowPlaying.durationMs,
                    isPlaying = nowPlaying.isPlaying,
                    isPodcast = nowPlaying.isPodcast,
                    trackKey = "${nowPlaying.packageName}:${nowPlaying.title}:${nowPlaying.positionMs}",
                    accentColor = primaryColor,
                    tokens = tokens,
                    canSeek = nowPlaying.canSeek,
                    onSeekTo = onSeekTo,
                )
            }

            // Expressive car-safe transport row (podcast-aware -15s/+15s or music prev/next)
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceEvenly,
                verticalAlignment = Alignment.CenterVertically,
            ) {
                if (nowPlaying.isPodcast) {
                    CieloSkipDeltaButton(
                        forward = false,
                        seconds = 15,
                        contentDescription = "Rewind 15 seconds",
                        tokens = tokens,
                        compact = compact,
                        onClick = { onSeekRelative(-15_000L) },
                    )
                } else {
                    CieloTransportIconButton(
                        icon = CarIcons.SkipPrevious,
                        contentDescription = "Previous track",
                        enabled = nowPlaying.canSkipPrevious,
                        tokens = tokens,
                        compact = compact,
                        onClick = onSkipPrevious,
                    )
                }

                CieloMorphingPlayPauseButton(
                    isPlaying = nowPlaying.isPlaying,
                    accentColor = primaryColor,
                    onAccentColor = tokens.onPrimary,
                    compact = compact,
                    onClick = onTogglePlayPause,
                )

                if (nowPlaying.isPodcast) {
                    CieloSkipDeltaButton(
                        forward = true,
                        seconds = 15,
                        contentDescription = "Forward 15 seconds",
                        tokens = tokens,
                        compact = compact,
                        onClick = { onSeekRelative(15_000L) },
                    )
                } else {
                    CieloTransportIconButton(
                        icon = CarIcons.SkipNext,
                        contentDescription = "Next track",
                        enabled = nowPlaying.canSkipNext,
                        tokens = tokens,
                        compact = compact,
                        onClick = onSkipNext,
                    )
                }
            }

            // Zero-scroll, full-width, car-safe Action Dock (never conflicts with card right-swipe)
            if (showRichRow) {
                CieloMediaActionDock(
                    nowPlaying = nowPlaying,
                    jumpTarget = jumpTarget,
                    tokens = tokens,
                    primaryColor = primaryColor,
                    compact = compact,
                    onToggleLike = onToggleLike,
                    onCyclePodcastSpeed = onCyclePodcastSpeed,
                    onOpenJumpTarget = onOpenJumpTarget,
                    onOpenQueue = onOpenQueue,
                    onOpenMediaWindow = onOpenMediaWindow,
                    onToggleShuffle = onToggleShuffle,
                    onToggleRepeat = onToggleRepeat,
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
    spotifyVoicePhase: CieloSpotifyVoicePhase = CieloSpotifyVoicePhase.Idle,
    spotifyVoiceMicLevel: Float = 0f,
    onStartVoiceSearch: (() -> Unit)? = null,
    onFinishVoiceSearch: (() -> Unit)? = null,
    onCancelVoiceSearch: (() -> Unit)? = null,
    onOpenKeyboardSearch: (() -> Unit)? = null,
    onOpenQueue: (() -> Unit)? = null,
    onOpenJumpTarget: (() -> Unit)? = null,
    onQueueItem: (BrowseItem) -> Unit = { CarMediaHub.queueItem(it) },
    onToggleLike: () -> Unit = { CarMediaHub.toggleLikeCurrent() },
    onSeekRelative: (Long) -> Unit = { CarMediaHub.seekRelative(it) },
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
                    alpha = (1f - (animatedDrag / 320f).coerceIn(0f, 0.50f))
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
            )
            .cieloSwipeInterceptor(
                key1 = isWideLayout,
                allowHorizontal = isWideLayout,
                allowVertical = false,
                horizontalDirection = +1,
                onDragStart = { dismissDragPx = 0f },
                onHorizontalDrag = { _, totalX ->
                    dismissDragPx = totalX.coerceIn(0f, 320f)
                },
                onHorizontalDragEnd = { totalX ->
                    if (totalX > 96f) onCloseWindow()
                    dismissDragPx = 0f
                },
                onDragCancel = { dismissDragPx = 0f },
            ),
    ) {
        Row(modifier = Modifier.fillMaxSize()) {
            // Left grab-pill visual cue on landscape/wide layouts (entire window surface is swipeable)
            if (isWideLayout) {
                Box(
                    modifier = Modifier
                        .fillMaxHeight()
                        .width(22.dp),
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
                        start = if (isWideLayout) 4.dp else 14.dp,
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

                // Floating window header (adaptive 46dp on compact phones, 56dp on wide car displays)
                val headerBtnSize = if (compact) 46.dp else CieloTouch.CompactTarget
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(if (compact) 8.dp else CieloTouch.MinSpacing),
                ) {
                    if (openApp != null) {
                        Box(
                            modifier = Modifier
                                .size(headerBtnSize)
                                .clip(CircleShape)
                                .background(tokens.tonalContainer)
                                .cieloTactileClickable(onClick = onNavigateUp),
                            contentAlignment = Alignment.Center,
                        ) {
                            Icon(
                                imageVector = CarIcons.ArrowBack,
                                contentDescription = "Back",
                                tint = tokens.textPrimary,
                                modifier = Modifier.size(if (compact) 22.dp else 24.dp),
                            )
                        }
                    } else {
                        Box(
                            modifier = Modifier
                                .size(if (compact) 44.dp else 48.dp)
                                .clip(CircleShape)
                                .background(tokens.primaryContainer),
                            contentAlignment = Alignment.Center,
                        ) {
                            Icon(
                                imageVector = CarIcons.MusicNote,
                                contentDescription = null,
                                tint = tokens.onPrimaryContainer,
                                modifier = Modifier.size(if (compact) 22.dp else 24.dp),
                            )
                        }
                    }

                    BoxWithConstraints(modifier = Modifier.weight(1f)) {
                        val rawHeading = when {
                            openApp == null -> "Media"
                            browserState.stack.size > 1 -> browserState.stack.last().title
                            else -> openApp.label
                        }
                        val headingFontSize = when {
                            maxWidth < 180.dp -> CieloType.TitleCompact
                            compact -> CieloType.HeroCompact
                            else -> CieloType.Hero
                        }
                        val heading = if (
                            rawHeading == "Up Next Queue" &&
                            !rememberCieloTextFits(
                                text = rawHeading,
                                fontSize = headingFontSize,
                                fontWeight = FontWeight.Bold,
                                availableWidthDp = maxWidth,
                            )
                        ) {
                            "Up Next"
                        } else {
                            rawHeading
                        }
                        Column(modifier = Modifier.fillMaxWidth()) {
                            Text(
                                text = heading,
                                color = tokens.textPrimary,
                                fontSize = headingFontSize,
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
                                fontSize = if (compact) CieloType.LabelCompact else CieloType.Label,
                                fontWeight = FontWeight.Medium,
                                maxLines = 1,
                                overflow = TextOverflow.Ellipsis,
                            )
                        }
                    }

                    Box(
                        modifier = Modifier
                            .size(headerBtnSize)
                            .clip(CircleShape)
                            .background(tokens.tonalContainer)
                            .cieloTactileClickable(onClick = onRefresh),
                        contentAlignment = Alignment.Center,
                    ) {
                        Icon(
                            imageVector = CarIcons.Refresh,
                            contentDescription = "Refresh media",
                            tint = primaryColor,
                            modifier = Modifier.size(if (compact) 22.dp else 24.dp),
                        )
                    }

                    Box(
                        modifier = Modifier
                            .size(headerBtnSize)
                            .clip(CircleShape)
                            .background(tokens.tonalContainer)
                            .cieloTactileClickable(onClick = onCloseWindow),
                        contentAlignment = Alignment.Center,
                    ) {
                        Icon(
                            imageVector = CarIcons.Close,
                            contentDescription = "Close media window",
                            tint = tokens.textPrimary,
                            modifier = Modifier.size(if (compact) 22.dp else 24.dp),
                        )
                    }
                }

                // Active session pills when multiple sessions exist
                if (activeSessions.size > 1 && openApp == null) {
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .cieloExcludeHorizontalSwipe("media_window_sessions", enabled = true)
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

                // Compact Now Playing strip with hairline playback progress bar along bottom edge
                nowPlaying?.let { np ->
                    val stripShape = RoundedCornerShape(CieloShape.TileRadius)
                    BoxWithConstraints(
                        modifier = Modifier
                            .fillMaxWidth()
                            .clip(stripShape)
                            .background(tokens.cardSurfaceElevated)
                            .border(1.25.dp, tokens.outlineSubtle, stripShape),
                    ) {
                        val ultraNarrowStrip = maxWidth < 370.dp
                        Column(modifier = Modifier.fillMaxWidth()) {
                            val stripGap = if (compact) 6.dp else 10.dp
                            val stripBtnSize = if (compact) 46.dp else CieloTouch.CompactTarget
                            Row(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .padding(horizontal = if (compact) 10.dp else 14.dp, vertical = 10.dp),
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(stripGap),
                            ) {
                                Row(
                                    modifier = Modifier
                                        .weight(1f)
                                        .clip(RoundedCornerShape(12.dp))
                                        .cieloTactileClickable(pressedScale = 0.98f) {
                                            if (np.isSpotify && onOpenJumpTarget != null) onOpenJumpTarget()
                                        },
                                    verticalAlignment = Alignment.CenterVertically,
                                    horizontalArrangement = Arrangement.spacedBy(if (compact) 8.dp else 10.dp),
                                ) {
                                    CieloArtworkThumb(
                                        snapshot = np,
                                        sizeDp = if (compact) 44 else 54,
                                        tokens = tokens,
                                        primaryColor = primaryColor,
                                    )
                                    Column(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(2.dp)) {
                                        Text(
                                            text = np.title,
                                            color = tokens.textPrimary,
                                            fontSize = if (compact) CieloType.BodyCompact else CieloType.BodyLarge,
                                            lineHeight = if (compact) 21.sp else 26.sp,
                                            fontWeight = FontWeight.Bold,
                                            minLines = 1,
                                            maxLines = 1,
                                            softWrap = false,
                                            overflow = TextOverflow.Ellipsis,
                                        )
                                        Text(
                                            text = np.subtitle.ifBlank { " " },
                                            color = tokens.textSecondary,
                                            fontSize = if (compact) CieloType.LabelCompact else CieloType.Label,
                                            lineHeight = if (compact) 19.sp else 21.sp,
                                            fontWeight = FontWeight.Medium,
                                            minLines = 1,
                                            maxLines = 1,
                                            softWrap = false,
                                            overflow = TextOverflow.Ellipsis,
                                        )
                                    }
                                }

                                if (!ultraNarrowStrip && (np.isSpotify || np.canSave)) {
                                    val liked = np.isSaved == true
                                    val heartColor = if (tokens.isDark) tokens.playingGreen else Color(0xFF047857)
                                    Box(
                                        modifier = Modifier
                                            .size(stripBtnSize)
                                            .clip(CircleShape)
                                            .background(if (liked) tokens.playingGreen.copy(alpha = if (tokens.isDark) 0.22f else 0.18f) else tokens.tonalContainer)
                                            .border(
                                                1.dp,
                                                if (liked) tokens.playingGreen.copy(alpha = 0.55f) else tokens.outlineSubtle,
                                                CircleShape,
                                            )
                                            .cieloTactileClickable(onClick = onToggleLike),
                                        contentAlignment = Alignment.Center,
                                    ) {
                                        Icon(
                                            imageVector = if (liked) CarIcons.Favorite else CarIcons.FavoriteBorder,
                                            contentDescription = if (liked) "Remove from library" else "Save to library",
                                            tint = if (liked) heartColor else tokens.textSecondary,
                                            modifier = Modifier.size(if (compact) 20.dp else 22.dp),
                                        )
                                    }
                                }

                                if (!ultraNarrowStrip) {
                                    if (np.isPodcast) {
                                        CieloSkipDeltaButton(
                                            forward = false,
                                            seconds = 15,
                                            contentDescription = "Rewind 15s",
                                            tokens = tokens,
                                            compact = true,
                                            sizeOverride = stripBtnSize,
                                            onClick = { onSeekRelative(-15_000L) },
                                        )
                                    } else {
                                        CieloTransportIconButton(
                                            icon = CarIcons.SkipPrevious,
                                            contentDescription = "Previous",
                                            enabled = np.canSkipPrevious,
                                            tokens = tokens,
                                            compact = true,
                                            sizeOverride = stripBtnSize,
                                            onClick = { CarMediaHub.skipPrevious() },
                                        )
                                    }
                                }
                                CieloMorphingPlayPauseButton(
                                    isPlaying = np.isPlaying,
                                    accentColor = primaryColor,
                                    onAccentColor = tokens.onPrimary,
                                    compact = true,
                                    denseStrip = compact,
                                    onClick = { CarMediaHub.togglePlayPause() },
                                )
                                if (np.isPodcast) {
                                    CieloSkipDeltaButton(
                                        forward = true,
                                        seconds = 15,
                                        contentDescription = "Forward 15s",
                                        tokens = tokens,
                                        compact = true,
                                        sizeOverride = stripBtnSize,
                                        onClick = { onSeekRelative(15_000L) },
                                    )
                                } else {
                                    CieloTransportIconButton(
                                        icon = CarIcons.SkipNext,
                                        contentDescription = "Next",
                                        enabled = np.canSkipNext,
                                        tokens = tokens,
                                        compact = true,
                                        sizeOverride = stripBtnSize,
                                        onClick = { CarMediaHub.skipNext() },
                                    )
                                }
                            }

                            if (np.durationMs > 0L) {
                                val frac = (np.positionMs.toFloat() / np.durationMs.toFloat()).coerceIn(0f, 1f)
                                Box(
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .height(3.5.dp)
                                        .background(tokens.tonalContainer.copy(alpha = 0.85f)),
                                ) {
                                    Box(
                                        modifier = Modifier
                                            .fillMaxWidth(frac.coerceAtLeast(0.02f))
                                            .fillMaxHeight()
                                            .background(primaryColor),
                                    )
                                }
                            }
                        }
                    }
                }

                // Balanced zero-scroll Spotify Quick Tools Dock (Voice, Search, Queue, Episodes/Album)
                val currentNodeId = browserState.stack.lastOrNull()?.mediaId.orEmpty()
                val isSearchNode = currentNodeId.startsWith("web:search:")
                var searchFilter by remember(currentNodeId) { mutableStateOf(CieloSpotifySearchFilter.ALL) }
                val displayedItems = remember(browserState.items, isSearchNode, searchFilter) {
                    if (isSearchNode) filterSpotifySearchItems(browserState.items, searchFilter)
                    else browserState.items
                }

                val showSpotifyTools = spotifyConfigured &&
                    (openApp == null || SpotifyAppRemoteConfig.isSpotifyPackage(openApp.packageName)) &&
                    (onStartVoiceSearch != null || onOpenKeyboardSearch != null || onOpenQueue != null ||
                        (onOpenJumpTarget != null && nowPlaying?.isSpotify == true))
                if (showSpotifyTools) {
                    if (spotifyVoicePhase !is CieloSpotifyVoicePhase.Idle) {
                        CieloSpotifyVoiceSearchBanner(
                            phase = spotifyVoicePhase,
                            micLevel = spotifyVoiceMicLevel,
                            tokens = tokens,
                            primaryColor = primaryColor,
                            onFinish = { onFinishVoiceSearch?.invoke() },
                            onCancel = { onCancelVoiceSearch?.invoke() },
                        )
                    } else {
                        val toolHeight = if (compact) 46.dp else 50.dp
                        val isQueueNode = currentNodeId == "web:queue"
                        val isJumpNode = if (nowPlaying?.isPodcast == true) {
                            currentNodeId.startsWith("web:show:")
                        } else {
                            currentNodeId.startsWith("web:album:")
                        }
                        val hasJumpTool = onOpenJumpTarget != null && nowPlaying?.isSpotify == true
                        val jumpLabel = if (nowPlaying?.isPodcast == true) "Episodes" else "Album"
                        val toolSpecs = buildList {
                            if (onStartVoiceSearch != null) add("Voice" to 1.0f)
                            if (onOpenKeyboardSearch != null) add("Search" to 1.0f)
                            if (onOpenQueue != null) add("Queue" to 0.95f)
                            if (hasJumpTool) add(jumpLabel to 1.05f)
                        }
                        val totalWeight = toolSpecs.sumOf { it.second.toDouble() }.toFloat().coerceAtLeast(1f)
                        val toolGap = 8.dp
                        val totalGaps = toolGap * (toolSpecs.size - 1).coerceAtLeast(0)

                        BoxWithConstraints(modifier = Modifier.fillMaxWidth()) {
                            val usableRowWidth = (maxWidth - totalGaps).coerceAtLeast(0.dp)
                            val voiceFits = if (onStartVoiceSearch != null) {
                                rememberCieloTextFits(
                                    text = "Voice",
                                    fontSize = CieloType.LabelCompact,
                                    availableWidthDp = usableRowWidth * (1.0f / totalWeight) - 44.dp,
                                )
                            } else true
                            val searchFits = if (onOpenKeyboardSearch != null) {
                                rememberCieloTextFits(
                                    text = "Search",
                                    fontSize = CieloType.LabelCompact,
                                    availableWidthDp = usableRowWidth * (1.0f / totalWeight) - 44.dp,
                                )
                            } else true
                            val queueFits = if (onOpenQueue != null) {
                                rememberCieloTextFits(
                                    text = "Queue",
                                    fontSize = CieloType.LabelCompact,
                                    availableWidthDp = usableRowWidth * (0.95f / totalWeight) - 44.dp,
                                )
                            } else true
                            val jumpFits = if (hasJumpTool) {
                                rememberCieloTextFits(
                                    text = jumpLabel,
                                    fontSize = CieloType.LabelCompact,
                                    availableWidthDp = usableRowWidth * (1.05f / totalWeight) - 44.dp,
                                )
                            } else true
                            val toolsIconOnly = !(voiceFits && searchFits && queueFits && jumpFits)

                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.spacedBy(toolGap),
                                verticalAlignment = Alignment.CenterVertically,
                            ) {
                                if (onStartVoiceSearch != null) {
                                    CieloDockActionButton(
                                        icon = CarIcons.Mic,
                                        label = "Voice",
                                        active = false,
                                        activeColor = primaryColor,
                                        iconTintOverride = primaryColor,
                                        tokens = tokens,
                                        height = toolHeight,
                                        iconOnly = toolsIconOnly,
                                        onClick = onStartVoiceSearch,
                                        modifier = Modifier.weight(1.0f),
                                    )
                                }
                                if (onOpenKeyboardSearch != null) {
                                    CieloDockActionButton(
                                        icon = CarIcons.Search,
                                        label = "Search",
                                        active = isSearchNode,
                                        activeColor = primaryColor,
                                        tokens = tokens,
                                        height = toolHeight,
                                        iconOnly = toolsIconOnly,
                                        onClick = onOpenKeyboardSearch,
                                        modifier = Modifier.weight(1.0f),
                                    )
                                }
                                if (onOpenQueue != null) {
                                    CieloDockActionButton(
                                        icon = CarIcons.QueueMusic,
                                        label = "Queue",
                                        active = isQueueNode,
                                        activeColor = primaryColor,
                                        tokens = tokens,
                                        height = toolHeight,
                                        iconOnly = toolsIconOnly,
                                        onClick = onOpenQueue,
                                        modifier = Modifier.weight(0.95f),
                                    )
                                }
                                if (hasJumpTool) {
                                    val jumpIcon = if (nowPlaying.isPodcast) CarIcons.Podcasts else CarIcons.Album
                                    CieloDockActionButton(
                                        icon = jumpIcon,
                                        label = jumpLabel,
                                        active = isJumpNode,
                                        activeColor = primaryColor,
                                        tokens = tokens,
                                        height = toolHeight,
                                        iconOnly = toolsIconOnly,
                                        onClick = onOpenJumpTarget,
                                        modifier = Modifier.weight(1.05f),
                                    )
                                }
                            }
                        }
                    }
                }

                // 1-tap car-safe Search Result Category Filter Chips (swipe-excluded)
                if (isSearchNode && browserState.items.isNotEmpty()) {
                    val categoryCounts = remember(browserState.items) {
                        browserState.items.groupingBy { classifySpotifySearchItem(it) }.eachCount()
                    }
                    val availableFilters = remember(categoryCounts) {
                        buildList {
                            add(CieloSpotifySearchFilter.ALL)
                            CieloSpotifySearchFilter.entries.forEach { cat ->
                                if (cat != CieloSpotifySearchFilter.ALL && (categoryCounts[cat] ?: 0) > 0) {
                                    add(cat)
                                }
                            }
                        }
                    }
                    if (availableFilters.size > 2) {
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .cieloExcludeHorizontalSwipe("media_search_filters", enabled = true)
                                .horizontalScroll(rememberScrollState()),
                            horizontalArrangement = Arrangement.spacedBy(8.dp),
                            verticalAlignment = Alignment.CenterVertically,
                        ) {
                            availableFilters.forEach { cat ->
                                val selected = searchFilter == cat
                                val count = if (cat == CieloSpotifySearchFilter.ALL) {
                                    browserState.items.size
                                } else {
                                    categoryCounts[cat] ?: 0
                                }
                                Row(
                                    modifier = Modifier
                                        .defaultMinSize(minHeight = if (compact) 42.dp else 46.dp)
                                        .clip(CircleShape)
                                        .background(if (selected) tokens.primaryContainer else tokens.tonalContainer.copy(alpha = 0.85f))
                                        .border(
                                            1.dp,
                                            if (selected) primaryColor else tokens.outlineSubtle,
                                            CircleShape,
                                        )
                                        .cieloTactileClickable { searchFilter = cat }
                                        .padding(horizontal = 14.dp, vertical = 8.dp),
                                    verticalAlignment = Alignment.CenterVertically,
                                    horizontalArrangement = Arrangement.spacedBy(5.dp),
                                ) {
                                    Text(
                                        text = "${cat.label} ($count)",
                                        color = if (selected) tokens.onPrimaryContainer else tokens.textSecondary,
                                        style = TextStyle(
                                            fontSize = CieloType.LabelCompact,
                                            fontWeight = if (selected) FontWeight.Bold else FontWeight.SemiBold,
                                            fontFeatureSettings = "tnum",
                                        ),
                                        maxLines = 1,
                                        softWrap = false,
                                    )
                                }
                            }
                        }
                    }
                }

                // Body: Media App Grid or Library Browser
                BoxWithConstraints(
                    modifier = Modifier
                        .weight(1f)
                        .fillMaxWidth(),
                ) {
                    val isNarrowList = maxWidth < 370.dp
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
                                            color = if (app.isPlaying) {
                                                if (tokens.isDark) tokens.playingGreen else Color(0xFF047857)
                                            } else {
                                                primaryColor
                                            },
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
                    } else if (displayedItems.isEmpty()) {
                        Box(modifier = Modifier.fillMaxSize(), contentAlignment = Alignment.Center) {
                            Text(
                                text = if (isSearchNode && searchFilter != CieloSpotifySearchFilter.ALL) {
                                    "No ${searchFilter.label.lowercase(Locale.US)} in these results"
                                } else {
                                    browserState.error ?: "No playable items here"
                                },
                                color = tokens.textSecondary,
                                fontSize = CieloType.Body,
                                textAlign = TextAlign.Center,
                            )
                        }
                    } else {
                        val playingTitleColor = if (tokens.isDark) tokens.playingGreen else Color(0xFF047857)
                        LazyColumn(
                            modifier = Modifier.fillMaxSize(),
                            verticalArrangement = Arrangement.spacedBy(CieloTouch.MinSpacing),
                            contentPadding = PaddingValues(vertical = 2.dp),
                        ) {
                            itemsIndexed(
                                items = displayedItems,
                                key = { index, item -> "${item.mediaId}#$index" },
                            ) { _, item ->
                                val isCurrentPlaying = isBrowseItemCurrentlyPlaying(item, nowPlaying)
                                val rowShape = RoundedCornerShape(CieloShape.TileRadius)
                                val rowBg = if (isCurrentPlaying) {
                                    tokens.playingGreen.copy(alpha = if (tokens.isDark) 0.16f else 0.12f)
                                } else {
                                    tokens.tonalContainer.copy(alpha = 0.72f)
                                }
                                val rowArtSize = if (isNarrowList) 44.dp else 56.dp
                                val rowActionSize = if (isNarrowList) 44.dp else 50.dp
                                val showQueueAction = item.canQueue && !isCurrentPlaying
                                Row(
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .defaultMinSize(minHeight = if (compact || isNarrowList) 64.dp else 80.dp)
                                        .clip(rowShape)
                                        .background(rowBg)
                                        .then(
                                            if (isCurrentPlaying) {
                                                Modifier.border(
                                                    1.5.dp,
                                                    tokens.playingGreen.copy(alpha = 0.65f),
                                                    rowShape,
                                                )
                                            } else {
                                                Modifier
                                            },
                                        )
                                        .cieloTactileClickable(pressedScale = 0.98f) {
                                            if (item.isBrowsable) onOpenFolder(item)
                                            else if (item.isPlayable) onPlayItem(item)
                                        }
                                        .padding(
                                            horizontal = if (isNarrowList) 10.dp else 14.dp,
                                            vertical = if (isNarrowList) 9.dp else 10.dp,
                                        ),
                                    verticalAlignment = Alignment.CenterVertically,
                                    horizontalArrangement = Arrangement.spacedBy(if (isNarrowList) 10.dp else 12.dp),
                                ) {
                                    val bmp = item.icon
                                    if (bmp != null) {
                                        Image(
                                            bitmap = bmp,
                                            contentDescription = item.title,
                                            contentScale = ContentScale.Crop,
                                            modifier = Modifier
                                                .size(rowArtSize)
                                                .clip(RoundedCornerShape(if (isNarrowList) 12.dp else 14.dp)),
                                        )
                                    } else {
                                        Box(
                                            modifier = Modifier
                                                .size(rowArtSize)
                                                .clip(RoundedCornerShape(if (isNarrowList) 12.dp else 14.dp))
                                                .background(
                                                    if (isCurrentPlaying) {
                                                        tokens.playingGreen.copy(alpha = 0.22f)
                                                    } else {
                                                        tokens.primaryContainer.copy(alpha = 0.80f)
                                                    },
                                                ),
                                            contentAlignment = Alignment.Center,
                                        ) {
                                            Icon(
                                                imageVector = resolveBrowseItemFallbackIcon(item),
                                                contentDescription = null,
                                                tint = if (isCurrentPlaying) playingTitleColor else tokens.onPrimaryContainer,
                                                modifier = Modifier.size(if (isNarrowList) 22.dp else 26.dp),
                                            )
                                        }
                                    }

                                    Column(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(2.dp)) {
                                        Text(
                                            text = item.title,
                                            color = if (isCurrentPlaying) playingTitleColor else tokens.textPrimary,
                                            fontSize = if (isNarrowList) CieloType.TitleCompact else CieloType.BodyLarge,
                                            fontWeight = FontWeight.Bold,
                                            maxLines = 1,
                                            overflow = TextOverflow.Ellipsis,
                                        )
                                        if (item.subtitle.isNotBlank()) {
                                            Text(
                                                text = item.subtitle,
                                                color = tokens.textSecondary,
                                                fontSize = if (isNarrowList) CieloType.Meta else CieloType.Label,
                                                fontWeight = FontWeight.Medium,
                                                maxLines = 1,
                                                overflow = TextOverflow.Ellipsis,
                                            )
                                        }
                                    }

                                    if (showQueueAction) {
                                        Box(
                                            modifier = Modifier
                                                .size(rowActionSize)
                                                .clip(CircleShape)
                                                .background(tokens.cardSurfaceElevated)
                                                .border(1.dp, tokens.outlineSubtle, CircleShape)
                                                .cieloTactileClickable { onQueueItem(item) },
                                            contentAlignment = Alignment.Center,
                                        ) {
                                            Icon(
                                                imageVector = CarIcons.PlaylistAdd,
                                                contentDescription = "Add to Queue",
                                                tint = primaryColor,
                                                modifier = Modifier.size(if (isNarrowList) 21.dp else 23.dp),
                                            )
                                        }
                                    }

                                    if (item.isBrowsable && item.isPlayable) {
                                        Box(
                                            modifier = Modifier
                                                .size(rowActionSize)
                                                .clip(CircleShape)
                                                .background(primaryColor.copy(alpha = 0.20f))
                                                .border(1.dp, primaryColor.copy(alpha = 0.45f), CircleShape)
                                                .cieloTactileClickable { onPlayItem(item) },
                                            contentAlignment = Alignment.Center,
                                        ) {
                                            Icon(
                                                imageVector = CarIcons.PlayArrow,
                                                contentDescription = "Play ${item.title}",
                                                tint = primaryColor,
                                                modifier = Modifier.size(if (isNarrowList) 22.dp else 25.dp),
                                            )
                                        }
                                    }

                                    if (isCurrentPlaying) {
                                        CieloPlayingEqualizer(
                                            color = playingTitleColor,
                                            modifier = Modifier.padding(horizontal = 4.dp),
                                        )
                                    } else if (!(isNarrowList && !item.isBrowsable && showQueueAction)) {
                                        Icon(
                                            imageVector = if (item.isBrowsable) {
                                                CarIcons.ChevronRight
                                            } else {
                                                CarIcons.PlayArrow
                                            },
                                            contentDescription = null,
                                            tint = if (!item.isBrowsable && item.isPlayable) primaryColor else tokens.textSecondary,
                                            modifier = Modifier.size(if (isNarrowList) 24.dp else 28.dp),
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
 * - Interactive tap-to-seek and drag-to-scrub with glowing playhead thumb
 */
@Composable
private fun CieloPlaybackProgressBar(
    positionMs: Long,
    durationMs: Long,
    isPlaying: Boolean,
    isPodcast: Boolean = false,
    trackKey: String,
    accentColor: Color,
    tokens: CieloTokens,
    canSeek: Boolean = true,
    onSeekTo: ((Long) -> Unit)? = null,
) {
    val safeDuration = durationMs.coerceAtLeast(0L)
    val hasDuration = safeDuration > 0L
    var livePosMs by remember(trackKey) {
        mutableLongStateOf(if (hasDuration) positionMs.coerceIn(0L, safeDuration) else 0L)
    }
    var draggingFraction by remember(trackKey) { mutableStateOf<Float?>(null) }

    LaunchedEffect(trackKey, isPlaying, safeDuration) {
        livePosMs = if (hasDuration) positionMs.coerceIn(0L, safeDuration) else 0L
        if (!isPlaying || !hasDuration) return@LaunchedEffect
        while (livePosMs < safeDuration) {
            delay(1_000L)
            if (draggingFraction == null) {
                livePosMs = (livePosMs + 1_000L).coerceAtMost(safeDuration)
            }
        }
    }

    val displayedMs = if (hasDuration) {
        draggingFraction?.let { (it * safeDuration).roundToLong().coerceIn(0L, safeDuration) } ?: livePosMs
    } else {
        0L
    }
    val targetFraction = if (hasDuration) {
        draggingFraction ?: (livePosMs.toFloat() / safeDuration.toFloat()).coerceIn(0f, 1f)
    } else {
        0f
    }
    val animatedFraction by animateFloatAsState(
        targetValue = targetFraction,
        animationSpec = CieloMotion.snappySpring(),
        label = "cieloProgressFraction",
    )
    val waveAmplitude by animateFloatAsState(
        targetValue = if (isPlaying && hasDuration && draggingFraction == null) 1f else 0f,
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
    val interactive = canSeek && onSeekTo != null && hasDuration

    Column(verticalArrangement = Arrangement.spacedBy(1.dp)) {
        Canvas(
            modifier = Modifier
                .fillMaxWidth()
                .height(34.dp)
                .semantics { contentDescription = "Playback progress" }
                .cieloExcludeHorizontalSwipe("media_scrubber", enabled = interactive)
                .then(
                    if (interactive) {
                        Modifier
                            .pointerInput(trackKey, safeDuration) {
                                detectTapGestures { offset ->
                                    val w = size.width.toFloat().coerceAtLeast(1f)
                                    val frac = (offset.x / w).coerceIn(0f, 1f)
                                    val seekMs = (frac * safeDuration).roundToLong().coerceIn(0L, safeDuration)
                                    livePosMs = seekMs
                                    onSeekTo(seekMs)
                                }
                            }
                            .pointerInput(trackKey, safeDuration) {
                                detectHorizontalDragGestures(
                                    onDragStart = { startOffset ->
                                        val w = size.width.toFloat().coerceAtLeast(1f)
                                        draggingFraction = (startOffset.x / w).coerceIn(0f, 1f)
                                    },
                                    onHorizontalDrag = { change, _ ->
                                        change.consume()
                                        val w = size.width.toFloat().coerceAtLeast(1f)
                                        draggingFraction = (change.position.x / w).coerceIn(0f, 1f)
                                    },
                                    onDragEnd = {
                                        val frac = draggingFraction
                                        draggingFraction = null
                                        if (frac != null) {
                                            val seekMs = (frac * safeDuration).roundToLong().coerceIn(0L, safeDuration)
                                            livePosMs = seekMs
                                            onSeekTo(seekMs)
                                        }
                                    },
                                    onDragCancel = { draggingFraction = null },
                                )
                            }
                    } else {
                        Modifier
                    },
                ),
        ) {
            val midY = size.height / 2f
            val strokePx = 4.5.dp.toPx()
            val thumbRadius = (if (draggingFraction != null) 9f else 6.5f).dp.toPx()
            val padX = thumbRadius + 1.dp.toPx()
            val usableW = (size.width - padX * 2f).coerceAtLeast(1f)
            val progressX = padX + usableW * (if (hasDuration) animatedFraction.coerceIn(0.02f, 1f) else 0f)

            // Remaining inactive track
            drawLine(
                color = inactiveColor,
                start = Offset(progressX, midY),
                end = Offset(size.width - padX, midY),
                strokeWidth = strokePx,
                cap = StrokeCap.Round,
            )

            if (hasDuration) {
                // Active elapsed segment: animated M3E sine wave when playing, clean line when paused/scrubbing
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
        }
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
        ) {
            Text(
                text = if (hasDuration) formatMediaDuration(displayedMs) else "0:00",
                color = if (draggingFraction != null) accentColor else tokens.textMuted,
                style = TextStyle(
                    fontSize = if (draggingFraction != null) CieloType.LabelCompact else CieloType.Meta,
                    fontWeight = if (draggingFraction != null) FontWeight.Bold else FontWeight.SemiBold,
                    fontFeatureSettings = "tnum",
                ),
            )
            val rightTimeLabel = when {
                !hasDuration -> "--:--"
                isPodcast || draggingFraction != null ->
                    "-${formatMediaDuration((safeDuration - displayedMs).coerceAtLeast(0L))}"
                else -> formatMediaDuration(safeDuration)
            }
            Text(
                text = rightTimeLabel,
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
    denseStrip: Boolean = false,
    onClick: () -> Unit,
) {
    val cornerRadius by animateDpAsState(
        targetValue = when {
            denseStrip && isPlaying -> 16.dp
            denseStrip -> 24.dp
            isPlaying -> 22.dp
            else -> 37.dp
        },
        animationSpec = CieloMotion.expressiveSpring(),
        label = "playPauseCornerMorph",
    )
    val width by animateDpAsState(
        targetValue = when {
            denseStrip && isPlaying -> 58.dp
            denseStrip -> 48.dp
            compact && isPlaying -> 72.dp
            compact -> 60.dp
            isPlaying -> 104.dp
            else -> 76.dp
        },
        animationSpec = CieloMotion.expressiveSpring(),
        label = "playPauseWidthMorph",
    )
    val height = when {
        denseStrip -> 46.dp
        compact -> CieloTouch.CompactTarget
        else -> CieloTouch.PrimaryTarget
    }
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
            modifier = Modifier.size(if (denseStrip) 24.dp else if (compact) 28.dp else 38.dp),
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
    sizeOverride: androidx.compose.ui.unit.Dp? = null,
    onClick: () -> Unit,
) {
    val btnSize = sizeOverride ?: if (compact) CieloTouch.CompactTarget else CieloTouch.StandardTarget
    Box(
        modifier = Modifier
            .size(btnSize)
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
            modifier = Modifier.size(if (sizeOverride != null) 22.dp else if (compact) 26.dp else 32.dp),
        )
    }
}

/**
 * CarPlay / Android Auto-grade circular skip-15 podcast control with a crisp directional arc arrow
 * encircling bold tabular numerals (`15`) for instant glanceability while driving.
 */
@Composable
private fun CieloSkipDeltaButton(
    forward: Boolean,
    seconds: Int,
    contentDescription: String,
    tokens: CieloTokens,
    compact: Boolean,
    sizeOverride: androidx.compose.ui.unit.Dp? = null,
    onClick: () -> Unit,
) {
    val fg = tokens.textPrimary
    val btnSize = sizeOverride ?: if (compact) CieloTouch.CompactTarget else CieloTouch.StandardTarget
    Box(
        modifier = Modifier
            .size(btnSize)
            .semantics { this.contentDescription = contentDescription }
            .clip(CircleShape)
            .background(tokens.tonalContainer.copy(alpha = 0.96f))
            .border(
                1.2.dp,
                tokens.glassRim.copy(alpha = if (tokens.isDark) 0.24f else 0.72f),
                CircleShape,
            )
            .cieloTactileClickable(onClick = onClick),
        contentAlignment = Alignment.Center,
    ) {
        Canvas(
            modifier = Modifier.size(if (compact) 36.dp else 42.dp),
        ) {
            val stroke = (if (compact) 2.2f else 2.6f).dp.toPx()
            val cx = size.width / 2f
            val cy = size.height / 2f + 1.5.dp.toPx()
            val radius = (size.minDimension - stroke * 3.6f) / 2f
            val topLeft = Offset(cx - radius, cy - radius)
            val arcSize = androidx.compose.ui.geometry.Size(radius * 2f, radius * 2f)

            // Forward (+15): starts at 2:00 (-30 deg), sweeps +300 deg CW arriving at 12:00 heading RIGHT.
            // Rewind  (-15): starts at 10:00 (-150 deg), sweeps -300 deg CCW arriving at 12:00 heading LEFT.
            val startDeg = if (forward) -30f else -150f
            val sweepDeg = if (forward) 300f else -300f
            drawArc(
                color = fg,
                startAngle = startDeg,
                sweepAngle = sweepDeg,
                useCenter = false,
                topLeft = topLeft,
                size = arcSize,
                style = Stroke(width = stroke, cap = StrokeCap.Round),
            )
            // Crisp horizontal chevron arrowhead at 12 o'clock tangent to the arc end
            val tipX = cx
            val tipY = cy - radius
            val headLen = (if (compact) 5.0f else 6.0f).dp.toPx()
            val dir = if (forward) 1f else -1f
            val arrowPath = Path().apply {
                moveTo(tipX - dir * headLen * 0.78f, tipY - headLen * 0.68f)
                lineTo(tipX + dir * headLen * 0.22f, tipY)
                lineTo(tipX - dir * headLen * 0.78f, tipY + headLen * 0.68f)
            }
            drawPath(
                path = arrowPath,
                color = fg,
                style = Stroke(width = stroke, cap = StrokeCap.Round, join = StrokeJoin.Round),
            )
        }
        Text(
            text = "$seconds",
            color = fg,
            style = TextStyle(
                fontSize = if (compact) 12.sp else 14.sp,
                fontWeight = FontWeight.ExtraBold,
                fontFeatureSettings = "tnum",
                letterSpacing = (-0.5).sp,
            ),
            maxLines = 1,
            modifier = Modifier.padding(top = 2.dp),
        )
    }
}

/**
 * Balanced, zero-scroll, full-width secondary action dock for [CieloMediaCard].
 * Adapts automatically between Music mode (`Like`, `Album`, `Queue`, `Shuffle`, `Repeat`) and
 * Podcast mode (`Like`, `Speed`, `Episodes`, `Queue`) without horizontal scrolling, ensuring zero
 * conflict with full-surface swipe-right dismissal and zero awkward orphan chips.
 */
@Composable
private fun CieloMediaActionDock(
    nowPlaying: PlaybackSnapshot,
    jumpTarget: CarMediaHub.SpotifyJumpTarget?,
    tokens: CieloTokens,
    primaryColor: Color,
    compact: Boolean,
    onToggleLike: () -> Unit,
    onCyclePodcastSpeed: () -> Unit,
    onOpenJumpTarget: (() -> Unit)?,
    onOpenQueue: (() -> Unit)?,
    onOpenMediaWindow: () -> Unit,
    onToggleShuffle: () -> Unit,
    onToggleRepeat: () -> Unit,
) {
    val dockHeight = if (compact) 44.dp else 48.dp
    val gap = if (compact) 6.dp else 8.dp
    val showLike = nowPlaying.isSpotify || nowPlaying.canSave
    val showJump = onOpenJumpTarget != null && (jumpTarget != null || nowPlaying.isSpotify)
    val showQueue = onOpenQueue != null && nowPlaying.isSpotify
    val showShuffle = !nowPlaying.isPodcast && nowPlaying.canToggleShuffle
    val showRepeat = !nowPlaying.isPodcast && nowPlaying.canToggleRepeat
    val liked = nowPlaying.isSaved == true

    // Count how many peers sit alongside Like so a lone Like expands into a balanced pill
    val companionCount = listOf(
        nowPlaying.isPodcast,
        showJump,
        showQueue,
        showShuffle,
        showRepeat,
    ).count { it }
    val showLoneLikePair = showLike && companionCount == 0
    val showFallbackLibrary = !showLoneLikePair && !nowPlaying.isPodcast && !showJump && !showQueue

    val jumpLabel = when {
        nowPlaying.isPodcast -> "Episodes"
        jumpTarget != null -> jumpTarget.label
        else -> "Album"
    }
    val likeLabel = if (liked) "Liked" else "Like"
    val speedLabel = CarMediaHub.formatPlaybackSpeed(nowPlaying.playbackSpeed)
    val speedWeighted = nowPlaying.isPodcast && !showJump && !showQueue
    val speedFixedWidth = if (compact) 60.dp else 68.dp

    val fixedCount = (if (showLike && !showLoneLikePair) 1 else 0) +
        (if (nowPlaying.isPodcast && !speedWeighted) 1 else 0) +
        (if (showShuffle) 1 else 0) +
        (if (showRepeat) 1 else 0)
    val fixedWidthDp =
        (if (showLike && !showLoneLikePair) dockHeight else 0.dp) +
            (if (nowPlaying.isPodcast && !speedWeighted) speedFixedWidth else 0.dp) +
            (if (showShuffle) dockHeight else 0.dp) +
            (if (showRepeat) dockHeight else 0.dp)

    val weightedCount = (if (showLoneLikePair) 2 else 0) +
        (if (speedWeighted) 1 else 0) +
        (if (showJump) 1 else 0) +
        (if (showQueue) 1 else 0) +
        (if (showFallbackLibrary) 1 else 0)
    val totalItems = fixedCount + weightedCount
    val totalWeight = (if (showLoneLikePair) 2.0f else 0f) +
        (if (speedWeighted) 1.0f else 0f) +
        (if (showJump) 1.05f else 0f) +
        (if (showQueue) 0.92f else 0f) +
        (if (showFallbackLibrary) 1.0f else 0f)

    BoxWithConstraints(modifier = Modifier.fillMaxWidth()) {
        val totalGaps = gap * (totalItems - 1).coerceAtLeast(0)
        val remainingWeightedDp = (maxWidth - fixedWidthDp - totalGaps).coerceAtLeast(0.dp)
        val safeTotalWeight = totalWeight.coerceAtLeast(1f)

        val loneLikeFits = if (showLoneLikePair) {
            val slot = remainingWeightedDp * (1.0f / safeTotalWeight) - 44.dp
            rememberCieloTextFits(likeLabel, CieloType.LabelCompact, availableWidthDp = slot) &&
                rememberCieloTextFits("Library", CieloType.LabelCompact, availableWidthDp = slot)
        } else true
        val jumpFits = if (showJump) {
            val slot = remainingWeightedDp * (1.05f / safeTotalWeight) - 44.dp
            rememberCieloTextFits(jumpLabel, CieloType.LabelCompact, availableWidthDp = slot)
        } else true
        val queueFits = if (showQueue) {
            val slot = remainingWeightedDp * (0.92f / safeTotalWeight) - 44.dp
            rememberCieloTextFits("Queue", CieloType.LabelCompact, availableWidthDp = slot)
        } else true
        val fallbackLibFits = if (showFallbackLibrary) {
            val slot = remainingWeightedDp * (1.0f / safeTotalWeight) - 44.dp
            rememberCieloTextFits("Library", CieloType.LabelCompact, availableWidthDp = slot)
        } else true
        val speedFullFits = if (speedWeighted) {
            val slot = remainingWeightedDp * (1.0f / safeTotalWeight) - 20.dp
            rememberCieloTextFits("Speed $speedLabel", CieloType.LabelCompact, availableWidthDp = slot)
        } else false

        val dockIconOnly = !(loneLikeFits && jumpFits && queueFits && fallbackLibFits)

        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.spacedBy(gap),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            if (showLike) {
                if (showLoneLikePair) {
                    CieloDockActionButton(
                        icon = if (liked) CarIcons.Favorite else CarIcons.FavoriteBorder,
                        label = likeLabel,
                        active = liked,
                        activeColor = tokens.playingGreen,
                        tokens = tokens,
                        height = dockHeight,
                        iconOnly = dockIconOnly,
                        onClick = onToggleLike,
                        modifier = Modifier.weight(1f),
                    )
                    CieloDockActionButton(
                        icon = CarIcons.QueueMusic,
                        label = "Library",
                        active = false,
                        activeColor = primaryColor,
                        tokens = tokens,
                        height = dockHeight,
                        iconOnly = dockIconOnly,
                        onClick = onOpenMediaWindow,
                        modifier = Modifier.weight(1f),
                    )
                } else {
                    CieloDockIconButton(
                        icon = if (liked) CarIcons.Favorite else CarIcons.FavoriteBorder,
                        contentDescription = if (liked) "Remove from library" else "Save to library",
                        active = liked,
                        activeColor = tokens.playingGreen,
                        tokens = tokens,
                        size = dockHeight,
                        onClick = onToggleLike,
                    )
                }
            }

            if (nowPlaying.isPodcast) {
                val speedActive = abs(nowPlaying.playbackSpeed - 1.0f) > 0.08f
                CieloDockActionButton(
                    icon = null,
                    label = if (speedWeighted && speedFullFits) "Speed $speedLabel" else speedLabel,
                    active = speedActive,
                    activeColor = primaryColor,
                    tokens = tokens,
                    height = dockHeight,
                    tabularNumerals = true,
                    onClick = onCyclePodcastSpeed,
                    modifier = if (speedWeighted) {
                        Modifier.weight(1f)
                    } else {
                        Modifier.width(speedFixedWidth)
                    },
                )
            }

            if (showJump) {
                val jumpIcon = if (nowPlaying.isPodcast) CarIcons.Podcasts else CarIcons.Album
                CieloDockActionButton(
                    icon = jumpIcon,
                    label = jumpLabel,
                    active = false,
                    activeColor = primaryColor,
                    tokens = tokens,
                    height = dockHeight,
                    iconOnly = dockIconOnly,
                    onClick = onOpenJumpTarget,
                    modifier = Modifier.weight(1.05f),
                )
            }

            if (showQueue) {
                CieloDockActionButton(
                    icon = CarIcons.QueueMusic,
                    label = "Queue",
                    active = false,
                    activeColor = primaryColor,
                    tokens = tokens,
                    height = dockHeight,
                    iconOnly = dockIconOnly,
                    onClick = onOpenQueue,
                    modifier = Modifier.weight(0.92f),
                )
            }

            if (showFallbackLibrary) {
                CieloDockActionButton(
                    icon = CarIcons.QueueMusic,
                    label = "Library",
                    active = false,
                    activeColor = primaryColor,
                    tokens = tokens,
                    height = dockHeight,
                    iconOnly = dockIconOnly,
                    onClick = onOpenMediaWindow,
                    modifier = Modifier.weight(1f),
                )
            }

            if (showShuffle) {
                CieloDockIconButton(
                    icon = CarIcons.Shuffle,
                    contentDescription = if (nowPlaying.isShuffling) "Shuffle on" else "Shuffle off",
                    active = nowPlaying.isShuffling,
                    activeColor = primaryColor,
                    tokens = tokens,
                    size = dockHeight,
                    showActiveDot = true,
                    onClick = onToggleShuffle,
                )
            }

            if (showRepeat) {
                CieloDockIconButton(
                    icon = if (nowPlaying.repeatMode == CarMediaHub.RepeatMode.ONE) {
                        CarIcons.RepeatOne
                    } else {
                        CarIcons.Repeat
                    },
                    contentDescription = "Repeat ${nowPlaying.repeatMode.name}",
                    active = nowPlaying.repeatMode != CarMediaHub.RepeatMode.OFF,
                    activeColor = primaryColor,
                    tokens = tokens,
                    size = dockHeight,
                    showActiveDot = true,
                    onClick = onToggleRepeat,
                )
            }
        }
    }
}

@Composable
private fun CieloDockActionButton(
    icon: ImageVector?,
    label: String,
    active: Boolean,
    activeColor: Color,
    tokens: CieloTokens,
    height: androidx.compose.ui.unit.Dp,
    tabularNumerals: Boolean = false,
    iconTintOverride: Color? = null,
    iconOnly: Boolean = false,
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
) {
    val bg = if (active) {
        activeColor.copy(alpha = if (tokens.isDark) 0.24f else 0.18f)
    } else {
        tokens.tonalContainer.copy(alpha = 0.90f)
    }
    val borderColor = if (active) {
        activeColor.copy(alpha = 0.72f)
    } else {
        tokens.glassRim.copy(alpha = if (tokens.isDark) 0.18f else 0.55f)
    }
    val fg = when {
        active && !tokens.isDark && activeColor == tokens.playingGreen -> Color(0xFF047857)
        active -> activeColor
        else -> tokens.textPrimary
    }
    BoxWithConstraints(
        modifier = modifier
            .height(height)
            .clip(CircleShape)
            .background(bg)
            .border(1.dp, borderColor, CircleShape)
            .semantics { contentDescription = label }
            .cieloTactileClickable(onClick = onClick),
        contentAlignment = Alignment.Center,
    ) {
        val textFits = if (icon != null && !iconOnly) {
            rememberCieloTextFits(
                text = label,
                fontSize = CieloType.LabelCompact,
                availableWidthDp = (maxWidth - 44.dp).coerceAtLeast(0.dp),
            )
        } else {
            icon == null
        }

        if (icon != null && (iconOnly || !textFits)) {
            Icon(
                imageVector = icon,
                contentDescription = null,
                tint = if (active) fg else (iconTintOverride ?: fg),
                modifier = Modifier.size(23.dp),
            )
        } else {
            Row(
                modifier = Modifier.padding(horizontal = 10.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(5.dp, Alignment.CenterHorizontally),
            ) {
                if (icon != null) {
                    Icon(
                        imageVector = icon,
                        contentDescription = null,
                        tint = if (active) fg else (iconTintOverride ?: fg),
                        modifier = Modifier.size(19.dp),
                    )
                }
                Text(
                    text = label,
                    color = fg,
                    style = TextStyle(
                        fontSize = CieloType.LabelCompact,
                        fontWeight = FontWeight.Bold,
                        fontFeatureSettings = if (tabularNumerals) "tnum" else null,
                    ),
                    maxLines = 1,
                    softWrap = false,
                    overflow = TextOverflow.Ellipsis,
                )
            }
        }
    }
}

@Composable
private fun CieloDockIconButton(
    icon: ImageVector,
    contentDescription: String,
    active: Boolean,
    activeColor: Color,
    tokens: CieloTokens,
    size: androidx.compose.ui.unit.Dp,
    showActiveDot: Boolean = false,
    onClick: () -> Unit,
) {
    val bg = if (active) {
        activeColor.copy(alpha = if (tokens.isDark) 0.24f else 0.18f)
    } else {
        tokens.tonalContainer.copy(alpha = 0.90f)
    }
    val borderColor = if (active) {
        activeColor.copy(alpha = 0.72f)
    } else {
        tokens.glassRim.copy(alpha = if (tokens.isDark) 0.18f else 0.55f)
    }
    val fg = when {
        active && !tokens.isDark && activeColor == tokens.playingGreen -> Color(0xFF047857)
        active -> activeColor
        else -> tokens.textSecondary
    }
    Box(
        modifier = Modifier
            .size(size)
            .clip(CircleShape)
            .background(bg)
            .border(1.dp, borderColor, CircleShape)
            .cieloTactileClickable(onClick = onClick),
        contentAlignment = Alignment.Center,
    ) {
        Icon(
            imageVector = icon,
            contentDescription = contentDescription,
            tint = fg,
            modifier = Modifier.size(21.dp),
        )
        if (showActiveDot && active) {
            Box(
                modifier = Modifier
                    .align(Alignment.BottomCenter)
                    .padding(bottom = 5.dp)
                    .size(4.5.dp)
                    .clip(CircleShape)
                    .background(fg),
            )
        }
    }
}

private fun isBrowseItemCurrentlyPlaying(
    item: BrowseItem,
    nowPlaying: PlaybackSnapshot?,
): Boolean {
    if (nowPlaying == null || item.isBrowsable || !item.isPlayable) return false
    val trackUri = nowPlaying.trackUri
    if (!trackUri.isNullOrBlank() && item.mediaId.contains(trackUri)) {
        return true
    }
    if (item.title.equals(nowPlaying.title, ignoreCase = true)) {
        return nowPlaying.artist.isBlank() || item.subtitle.contains(nowPlaying.artist, ignoreCase = true)
    }
    return false
}

private fun resolveBrowseItemFallbackIcon(item: BrowseItem): ImageVector {
    val id = item.mediaId.lowercase(Locale.US)
    val sub = item.subtitle.lowercase(Locale.US)
    return when {
        id == "web:queue" || id.contains(":playlist:") || sub.startsWith("playlist") -> CarIcons.QueueMusic
        id == "web:shows" || id.contains(":show:") || id.contains(":episode:") ||
            sub.startsWith("podcast") || sub.startsWith("episode") -> CarIcons.Podcasts
        id == "web:albums" || id.contains(":album:") || sub.startsWith("album") -> CarIcons.Album
        item.isBrowsable && !item.isPlayable -> CarIcons.Folder
        else -> CarIcons.MusicNote
    }
}

@Composable
private fun CieloSpotifyVoiceSearchBanner(
    phase: CieloSpotifyVoicePhase,
    micLevel: Float,
    tokens: CieloTokens,
    primaryColor: Color,
    onFinish: () -> Unit,
    onCancel: () -> Unit,
) {
    val isListening = phase is CieloSpotifyVoicePhase.Listening
    val accent = when (phase) {
        is CieloSpotifyVoicePhase.Listening -> Color(0xFFEF4444)
        is CieloSpotifyVoicePhase.Error -> Color(0xFFF59E0B)
        else -> primaryColor
    }
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(CieloShape.TileRadius))
            .background(accent.copy(alpha = 0.16f))
            .border(1.25.dp, accent.copy(alpha = 0.55f), RoundedCornerShape(CieloShape.TileRadius))
            .padding(horizontal = 14.dp, vertical = 10.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(10.dp),
    ) {
        Box(
            modifier = Modifier
                .size(40.dp)
                .clip(CircleShape)
                .background(accent.copy(alpha = (0.24f + micLevel.coerceIn(0f, 1f) * 0.45f))),
            contentAlignment = Alignment.Center,
        ) {
            Icon(
                imageVector = CarIcons.Mic,
                contentDescription = null,
                tint = Color.White,
                modifier = Modifier.size(22.dp),
            )
        }

        Column(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(2.dp)) {
            val headline = when (phase) {
                is CieloSpotifyVoicePhase.Listening ->
                    phase.liveText.ifBlank { "Say a song, artist, or podcast…" }
                is CieloSpotifyVoicePhase.Searching -> "Searching Spotify for \"${phase.query}\"…"
                is CieloSpotifyVoicePhase.Error -> phase.message
                CieloSpotifyVoicePhase.Idle -> ""
            }
            val sub = when (phase) {
                is CieloSpotifyVoicePhase.Listening -> "Listening (${phase.sourceLabel})"
                is CieloSpotifyVoicePhase.Searching -> "Loading results…"
                is CieloSpotifyVoicePhase.Error -> "Tap X to dismiss"
                CieloSpotifyVoicePhase.Idle -> ""
            }
            Text(
                text = headline,
                color = tokens.textPrimary,
                fontSize = CieloType.Action,
                fontWeight = FontWeight.Bold,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis,
            )
            Text(
                text = sub,
                color = tokens.textSecondary,
                fontSize = CieloType.Meta,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis,
            )
        }

        if (isListening) {
            Box(
                modifier = Modifier
                    .defaultMinSize(minHeight = 42.dp)
                    .clip(CircleShape)
                    .background(primaryColor)
                    .cieloTactileClickable(onClick = onFinish)
                    .padding(horizontal = 14.dp, vertical = 8.dp),
                contentAlignment = Alignment.Center,
            ) {
                Text(
                    text = "Search",
                    color = tokens.onPrimary,
                    fontSize = CieloType.LabelCompact,
                    fontWeight = FontWeight.Bold,
                )
            }
        }

        Box(
            modifier = Modifier
                .size(42.dp)
                .clip(CircleShape)
                .background(tokens.tonalContainer)
                .cieloTactileClickable(onClick = onCancel),
            contentAlignment = Alignment.Center,
        ) {
            Icon(
                imageVector = CarIcons.Close,
                contentDescription = "Cancel voice search",
                tint = tokens.textPrimary,
                modifier = Modifier.size(20.dp),
            )
        }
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
    shortLabel: String? = null,
    iconOnly: Boolean = false,
) {
    val bg = if (filled) accentColor else tokens.tonalContainer
    val fg = if (filled) tokens.onPrimary else tokens.textPrimary
    val minHeight = if (compact) CieloTouch.CompactTarget else CieloTouch.StandardTarget
    val hPad = if (compact) 14.dp else 16.dp
    val iconSize = if (compact) 22.dp else 25.dp
    val fontSize = if (compact) CieloType.ActionCompact else CieloType.Action

    BoxWithConstraints(
        modifier = modifier
            .defaultMinSize(minWidth = minHeight, minHeight = minHeight)
            .clip(CircleShape)
            .background(bg)
            .semantics { contentDescription = label }
            .cieloTactileClickable(onClick = onClick),
        contentAlignment = Alignment.Center,
    ) {
        val textBudget = (maxWidth - hPad * 2 - iconSize - 8.dp).coerceAtLeast(0.dp)
        val fullFits = !iconOnly && rememberCieloTextFits(
            text = label,
            fontSize = fontSize,
            availableWidthDp = textBudget,
        )
        val shortFits = !iconOnly && !fullFits && !shortLabel.isNullOrBlank() && rememberCieloTextFits(
            text = shortLabel,
            fontSize = fontSize,
            availableWidthDp = textBudget,
        )
        val resolvedLabel = when {
            fullFits -> label
            shortFits -> shortLabel
            else -> null
        }

        if (resolvedLabel == null) {
            Icon(
                imageVector = icon,
                contentDescription = null,
                tint = fg,
                modifier = Modifier.size(if (compact) 25.dp else 28.dp),
            )
        } else {
            Row(
                modifier = Modifier.padding(horizontal = hPad, vertical = 12.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(8.dp, Alignment.CenterHorizontally),
            ) {
                Icon(
                    imageVector = icon,
                    contentDescription = null,
                    tint = fg,
                    modifier = Modifier.size(iconSize),
                )
                Text(
                    text = resolvedLabel,
                    color = fg,
                    fontSize = fontSize,
                    fontWeight = FontWeight.Bold,
                    maxLines = 1,
                    softWrap = false,
                    overflow = TextOverflow.Ellipsis,
                )
            }
        }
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
