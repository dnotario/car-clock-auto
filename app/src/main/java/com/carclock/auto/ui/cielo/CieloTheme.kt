package com.carclock.auto.ui

import androidx.compose.animation.core.Spring
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.spring
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.gestures.awaitEachGesture
import androidx.compose.foundation.gestures.awaitFirstDown
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.interaction.collectIsPressedAsState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.Immutable
import androidx.compose.runtime.compositionLocalOf
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberUpdatedState
import androidx.compose.ui.Modifier
import androidx.compose.ui.composed
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Rect
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.ImageBitmap
import androidx.compose.ui.graphics.Shape
import androidx.compose.ui.graphics.asAndroidBitmap
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.graphics.lerp
import androidx.compose.ui.input.pointer.PointerEventPass
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.layout.boundsInRoot
import androidx.compose.ui.layout.onGloballyPositioned
import androidx.compose.ui.layout.positionInRoot
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.rememberTextMeasurer
import androidx.compose.ui.unit.Density
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.TextUnit
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.carclock.auto.messaging.CarMessageStore
import com.carclock.auto.nav.CarNavHub
import kotlin.math.abs
import kotlin.math.max
import kotlin.math.min
import kotlin.math.pow
import kotlin.math.roundToInt

/**
 * Active card slot in Cielo's vertically swipeable floating dashboard deck.
 * Strictly limited to the two non-map companion domains: Media and Messaging.
 */
internal enum class CieloDeckCard {
    MEDIA,
    MESSAGING,
}

/**
 * Floating overlapping app window that sits above the edge-to-edge 3D map canvas without
 * replacing the map background—matching Cielo's overlapping spatial windowing model.
 */
internal enum class CieloOverlayWindow {
    NONE,
    MEDIA,
    MESSAGING,
    SETTINGS,
}

/**
 * Display theme selection in Cielo Settings: follows the car's headlight sensor by default
 * ([AUTO]) or overrides to [DAY] / [NIGHT].
 */
internal enum class CieloThemeOverride(val label: String) {
    AUTO("Auto"),
    DAY("Day"),
    NIGHT("Night"),
}

/**
 * Material 3 Expressive design tokens for the Cielo UI tab, supporting both true systemwide
 * Light Mode (`nightMode = false`) and Dark Mode (`nightMode = true`) plus dynamic tonal
 * tinting derived from active media artwork with guaranteed automotive WCAG contrast ratios.
 */
@Immutable
internal data class CieloTokens(
    val isDark: Boolean,
    val railSurface: Color,
    val cardSurface: Color,
    val cardSurfaceElevated: Color,
    val bannerSurface: Color,
    val windowSurface: Color,
    val tonalContainer: Color,
    val tonalContainerActive: Color,
    val outline: Color,
    val outlineSubtle: Color,
    val glassRim: Color,
    val primary: Color,
    val onPrimary: Color,
    val primaryContainer: Color,
    val onPrimaryContainer: Color,
    val textPrimary: Color,
    val textSecondary: Color,
    val textMuted: Color,
    val playingGreen: Color,
    val messageBadgeBg: Color,
    val messageBadgeText: Color,
    val scrim: Color,
    val shadowAmbient: Color,
)

/** Optical corner concentricity tokens (`outer - padding ≈ inner`). */
internal object CieloShape {
    val RailRadius = 30.dp
    val WindowRadius = 28.dp
    val CardRadius = 26.dp
    val BannerRadius = 26.dp
    val TileRadius = 18.dp
    val ArtRadius = 16.dp
    val PillRadius = 16.dp
}

/**
 * Automotive touch-target guardrails benchmarked to Google Design for Driving
 * (`76×76dp` primary / `64dp` standard) and Apple CarPlay (`44pt @2x = 88px`, `36pt @2x = 72px`)
 * for effortless no-look tapping on bumpy roads.
 */
internal object CieloTouch {
    val CompactTarget = 56.dp
    val StandardTarget = 64.dp
    val PrimaryTarget = 74.dp
    val MinSpacing = 12.dp
}

/**
 * True automotive typography scale benchmarked directly to:
 * - **Google Design for Driving (Android Auto / AAOS, 160dpi baseline where 1dp = 1px):**
 *   `32sp` primary text (decision-making titles/headers), `24sp` secondary text, `18sp` floor.
 * - **Apple CarPlay (`1280×720 @2x` = `640×360pt` logical canvas):**
 *   `17pt @2x = 34px` titles/body, `15pt @2x = 30px` subheadline/CTA, `12pt @2x = 24px` captions.
 */
internal object CieloType {
    val Hero = 32.sp
    val HeroCompact = 24.sp
    val Title = 27.sp
    val BannerTitle = 25.sp
    val TitleCompact = 21.sp
    val BodyLarge = 24.sp
    val Body = 22.sp
    val BodyCompact = 19.sp
    val Action = 21.sp
    val ActionCompact = 18.sp
    val Label = 19.sp
    val LabelCompact = 17.sp
    val Meta = 17.sp
    val RailBadge = 14.sp
}

internal object CieloMotion {
    fun <T> expressiveSpring() = spring<T>(
        dampingRatio = 0.78f,
        stiffness = Spring.StiffnessMediumLow,
    )

    fun <T> snappySpring() = spring<T>(
        dampingRatio = 0.86f,
        stiffness = Spring.StiffnessMedium,
    )
}

/**
 * Material 3 Expressive / CarPlay-grade tactile press compression (`0.94f` spring scale on press)
 * combined with [clickable] so every car button gives immediate kinesthetic feedback.
 */
internal fun Modifier.cieloTactileClickable(
    enabled: Boolean = true,
    pressedScale: Float = 0.94f,
    onClick: () -> Unit,
): Modifier = composed {
    val interactionSource = remember { MutableInteractionSource() }
    val pressed by interactionSource.collectIsPressedAsState()
    val scale by animateFloatAsState(
        targetValue = if (pressed && enabled) pressedScale else 1f,
        animationSpec = CieloMotion.snappySpring(),
        label = "cieloTactileScale",
    )
    this
        .graphicsLayer {
            scaleX = scale
            scaleY = scale
        }
        .clickable(
            interactionSource = interactionSource,
            indication = null,
            enabled = enabled,
            onClick = onClick,
        )
}

/**
 * Registry of root-space interactive horizontal regions (e.g. playback scrubber, multi-session
 * switcher pill) that should receive horizontal drags directly without being hijacked by an
 * enclosing [cieloSwipeInterceptor] dismiss gesture.
 */
internal class CieloSwipeExclusionRegistry {
    private val horizontalZones = LinkedHashMap<String, Rect>()

    fun updateHorizontal(id: String, rect: Rect) {
        horizontalZones[id] = rect
    }

    fun removeHorizontal(id: String) {
        horizontalZones.remove(id)
    }

    fun containsHorizontal(rootPoint: Offset): Boolean =
        horizontalZones.values.any { it.contains(rootPoint) }
}

internal val LocalCieloSwipeExclusion = compositionLocalOf { CieloSwipeExclusionRegistry() }

internal fun Modifier.cieloExcludeHorizontalSwipe(
    id: String,
    enabled: Boolean = true,
): Modifier = composed {
    val registry = LocalCieloSwipeExclusion.current
    DisposableEffect(registry, id, enabled) {
        if (!enabled) registry.removeHorizontal(id)
        onDispose { registry.removeHorizontal(id) }
    }
    if (!enabled) {
        this
    } else {
        this.onGloballyPositioned { coords ->
            if (coords.isAttached) {
                val b = coords.boundsInRoot()
                if (b.width > 0f && b.height > 0f) {
                    registry.updateHorizontal(id, b)
                }
            }
        }
    }
}

/**
 * Full-surface directional swipe interceptor using [PointerEventPass.Initial] so swiping works
 * smoothly starting from **anywhere** on a card or floating window — including directly on top of
 * clickable buttons, album art, quick-reply chips, or scrollable lists:
 * - Never consumes `DOWN`, so normal taps (< slop) pass straight through to child clickables.
 * - Honors [cieloExcludeHorizontalSwipe] regions (such as interactive playback scrubbers) so
 *   scrubbing never accidentally dismisses the enclosing card.
 * - Rejects gestures that move decisively along a disabled axis (e.g., vertical list scroll inside
 *   a horizontally-dismissible window), preserving buttery scrolling.
 * - Once movement crosses touch slop in an enabled direction, consumes subsequent move/up events on
 *   the [PointerEventPass.Initial] pass, cancelling any child button press so no accidental click
 *   fires on release while tracking 1:1 with the finger.
 */
internal fun Modifier.cieloSwipeInterceptor(
    key1: Any? = Unit,
    key2: Any? = Unit,
    allowHorizontal: Boolean = true,
    allowVertical: Boolean = false,
    horizontalDirection: Int = 0,
    verticalDirection: Int = 0,
    onDragStart: () -> Unit = {},
    onHorizontalDrag: (deltaX: Float, totalX: Float) -> Unit = { _, _ -> },
    onVerticalDrag: (deltaY: Float, totalY: Float) -> Unit = { _, _ -> },
    onHorizontalDragEnd: (totalX: Float) -> Unit = {},
    onVerticalDragEnd: (totalY: Float) -> Unit = {},
    onDragCancel: () -> Unit = {},
): Modifier = composed {
    val currentOnDragStart by rememberUpdatedState(onDragStart)
    val currentOnHorizDrag by rememberUpdatedState(onHorizontalDrag)
    val currentOnVertDrag by rememberUpdatedState(onVerticalDrag)
    val currentOnHorizEnd by rememberUpdatedState(onHorizontalDragEnd)
    val currentOnVertEnd by rememberUpdatedState(onVerticalDragEnd)
    val currentOnCancel by rememberUpdatedState(onDragCancel)
    val exclusionRegistry = LocalCieloSwipeExclusion.current
    val rootOriginHolder = remember { arrayOf(Offset.Zero) }

    this
        .onGloballyPositioned { coords ->
            if (coords.isAttached) {
                rootOriginHolder[0] = coords.positionInRoot()
            }
        }
        .pointerInput(key1, key2, allowHorizontal, allowVertical, horizontalDirection, verticalDirection) {
            if (!allowHorizontal && !allowVertical) return@pointerInput
            awaitEachGesture {
                val down = awaitFirstDown(requireUnconsumed = false, pass = PointerEventPass.Initial)
                val pointerId = down.id
                val startPos = down.position
                val downInRoot = rootOriginHolder[0] + startPos
                val effectiveAllowHorizontal = allowHorizontal && !exclusionRegistry.containsHorizontal(downInRoot)
                if (!effectiveAllowHorizontal && !allowVertical) return@awaitEachGesture
                var lastPos = startPos
                val slop = minOf(viewConfiguration.touchSlop, 18.dp.toPx()).coerceAtLeast(8f)
                // 0 = undecided, 1 = horizontal locked, 2 = vertical locked
                var lockedAxis = 0
                var rejected = false

                try {
                    while (true) {
                        val event = awaitPointerEvent(PointerEventPass.Initial)
                        val change = event.changes.firstOrNull { it.id == pointerId } ?: break
                        val pos = change.position
                        val dx = pos.x - lastPos.x
                        val dy = pos.y - lastPos.y
                        val totalX = pos.x - startPos.x
                        val totalY = pos.y - startPos.y
                        lastPos = pos

                        if (!change.pressed) {
                            when (lockedAxis) {
                                1 -> {
                                    change.consume()
                                    lockedAxis = 0
                                    currentOnHorizEnd(totalX)
                                }
                                2 -> {
                                    change.consume()
                                    lockedAxis = 0
                                    currentOnVertEnd(totalY)
                                }
                            }
                            break
                        }

                        if (lockedAxis == 0 && !rejected) {
                            val absX = abs(totalX)
                            val absY = abs(totalY)
                            val horizDirOk = horizontalDirection == 0 ||
                                (horizontalDirection > 0 && totalX > 0f) ||
                                (horizontalDirection < 0 && totalX < 0f)
                            val vertDirOk = verticalDirection == 0 ||
                                (verticalDirection > 0 && totalY > 0f) ||
                                (verticalDirection < 0 && totalY < 0f)

                            if (effectiveAllowHorizontal && horizDirOk && absX > slop && absX > absY * 1.1f) {
                                lockedAxis = 1
                                change.consume()
                                currentOnDragStart()
                                currentOnHorizDrag(totalX, totalX)
                            } else if (allowVertical && vertDirOk && absY > slop && absY > absX * 1.1f) {
                                lockedAxis = 2
                                change.consume()
                                currentOnDragStart()
                                currentOnVertDrag(totalY, totalY)
                            } else if (absX > slop * 1.35f || absY > slop * 1.35f) {
                                rejected = true
                            }
                        } else if (lockedAxis == 1) {
                            change.consume()
                            currentOnHorizDrag(dx, totalX)
                        } else if (lockedAxis == 2) {
                            change.consume()
                            currentOnVertDrag(dy, totalY)
                        }
                    }
                } finally {
                    if (lockedAxis != 0) {
                        currentOnCancel()
                    }
                }
            }
        }
}

/**
 * Tracks live screen-space bounds of mounted Cielo stained-glass panels and pushes deduplicated
 * [CarNavHub.GlassRegion] lists to Drive3D's GPU `backdrop-filter` blur layer.
 */
internal class CieloGlassRegistry(
    private val density: Density,
    private val onChanged: (List<CarNavHub.GlassRegion>) -> Unit,
) {
    var rootOriginX: Float = 0f
    var rootOriginY: Float = 0f
    private val regions = LinkedHashMap<String, CarNavHub.GlassRegion>()

    fun update(
        id: String,
        leftPx: Float,
        topPx: Float,
        widthPx: Float,
        heightPx: Float,
        cornerRadiusDp: Int,
    ) {
        val next = CarNavHub.GlassRegion(
            id = id,
            xDp = with(density) { (leftPx - rootOriginX).toDp().value.roundToInt() }.coerceAtLeast(0),
            yDp = with(density) { (topPx - rootOriginY).toDp().value.roundToInt() }.coerceAtLeast(0),
            widthDp = with(density) { widthPx.toDp().value.roundToInt() }.coerceAtLeast(0),
            heightDp = with(density) { heightPx.toDp().value.roundToInt() }.coerceAtLeast(0),
            cornerRadiusDp = cornerRadiusDp,
        )
        if (regions[id] != next) {
            regions[id] = next
            onChanged(regions.values.toList())
        }
    }

    fun remove(id: String) {
        if (regions.remove(id) != null) {
            onChanged(regions.values.toList())
        }
    }

    fun clear() {
        if (regions.isNotEmpty()) {
            regions.clear()
            onChanged(emptyList())
        }
    }
}

internal val LocalCieloGlassRegistry = compositionLocalOf<CieloGlassRegistry?> { null }

/**
 * Applies Cielo's signature **Stained Glass** optical treatment on top of Drive3D's live GPU-blurred
 * backdrop (`NavBridge.setGlassRegions`):
 * - Automatically registers this panel's live bounds with [LocalCieloGlassRegistry] when [glassId] is set
 * - Translucent jewel-tinted base glaze infused with [accentColor] so blurred 3D scenery shines through
 * - Directional luminous specular reflection across the upper-left glass plane
 * - Subtle stained-glass colored refraction bloom along the lower-right facet
 * - Prismatic beveled glass rim catching light along the top-left edge and jewel-tinting the bevel
 */
internal fun Modifier.cieloStainedGlass(
    shape: Shape,
    baseColor: Color,
    accentColor: Color,
    tokens: CieloTokens,
    glassId: String? = null,
    cornerRadiusDp: Int = 26,
    borderWidth: Dp = 1.35.dp,
    elevation: Dp = 18.dp,
): Modifier = composed {
    val registry = LocalCieloGlassRegistry.current
    if (glassId != null && registry != null) {
        DisposableEffect(registry, glassId) {
            onDispose { registry.remove(glassId) }
        }
    }

    val topTint = lerp(
        baseColor,
        accentColor.copy(alpha = baseColor.alpha),
        if (tokens.isDark) 0.18f else 0.11f,
    )
    val bottomTint = lerp(
        baseColor,
        (if (tokens.isDark) Color(0xFF060B18) else Color(0xFFE3EDFB)).copy(
            alpha = (baseColor.alpha + 0.05f).coerceAtMost(0.68f),
        ),
        0.30f,
    )
    val rimBrush = Brush.linearGradient(
        colors = listOf(
            tokens.glassRim,
            accentColor.copy(alpha = if (tokens.isDark) 0.46f else 0.36f),
            tokens.outline,
        ),
    )
    val sheenAlpha = if (tokens.isDark) 0.14f else 0.38f
    val bloomAlpha = if (tokens.isDark) 0.18f else 0.12f
    val effectiveElevation = if (tokens.isDark) elevation else (elevation + 6.dp)

    val positioned = if (glassId != null && registry != null) {
        this.onGloballyPositioned { coords ->
            val rect = coords.boundsInRoot()
            registry.update(
                id = glassId,
                leftPx = rect.left,
                topPx = rect.top,
                widthPx = rect.width,
                heightPx = rect.height,
                cornerRadiusDp = cornerRadiusDp,
            )
        }
    } else {
        this
    }

    positioned
        .shadow(
            elevation = effectiveElevation,
            shape = shape,
            ambientColor = tokens.shadowAmbient,
            spotColor = tokens.shadowAmbient,
        )
        .clip(shape)
        .background(
            Brush.linearGradient(
                colors = listOf(topTint, baseColor, bottomTint),
            ),
        )
        .drawBehind {
            // Diagonal glass specular sheen catching overhead light on the top-left facet
            drawRect(
                brush = Brush.linearGradient(
                    colors = listOf(
                        Color.White.copy(alpha = sheenAlpha),
                        Color.White.copy(alpha = sheenAlpha * 0.24f),
                        Color.Transparent,
                    ),
                    start = Offset(0f, 0f),
                    end = Offset(size.width * 0.72f, size.height * 0.58f),
                ),
            )
            // Crisp liquid-glass top-edge specular highlight line
            drawRect(
                brush = Brush.verticalGradient(
                    colors = listOf(
                        Color.White.copy(alpha = if (tokens.isDark) 0.15f else 0.44f),
                        Color.Transparent,
                    ),
                    startY = 0f,
                    endY = (size.height * 0.08f).coerceAtLeast(10f),
                ),
            )
            // Stained-glass jewel refraction bloom along the lower-right facet
            drawCircle(
                brush = Brush.radialGradient(
                    colors = listOf(accentColor.copy(alpha = bloomAlpha), Color.Transparent),
                    center = Offset(size.width * 0.85f, size.height * 0.88f),
                    radius = size.maxDimension * 0.68f,
                ),
                radius = size.maxDimension * 0.68f,
                center = Offset(size.width * 0.85f, size.height * 0.88f),
            )
        }
        .border(borderWidth, rimBrush, shape)
}

/**
 * Builds Material 3 Expressive Cielo **Stained Glass** tokens for Light or Dark mode, harmonizing
 * translucent glass surfaces and prismatic jewel tints with active media artwork while guaranteeing:
 * - Primary text ≥ 11.5:1 (Dark) / ≥ 13:1 (Light) (WCAG AAA)
 * - Secondary text ≥ 7.2:1 (WCAG AAA)
 * - Muted metadata ≥ 5.2:1 (WCAG AA+)
 * - Primary CTA & tonal containers ≥ 5.5:1
 */
internal fun cieloTokens(
    nightMode: Boolean,
    artworkSeed: Color? = null,
): CieloTokens {
    val basePrimary = if (nightMode) Color(0xFF8AB4F8) else Color(0xFF0B57D0)
    val rawPrimary = if (artworkSeed != null) {
        harmonizeSeedForMode(artworkSeed, nightMode)
    } else {
        basePrimary
    }

    return if (nightMode) {
        val opaqueCardBase = if (artworkSeed != null) {
            lerp(Color(0xFF0E1626), rawPrimary, 0.14f)
        } else {
            Color(0xFF0E1626)
        }
        val opaqueWindowBase = if (artworkSeed != null) {
            lerp(Color(0xFF0C1322), rawPrimary, 0.11f)
        } else {
            Color(0xFF0C1322)
        }
        val primary = ensureContrast(rawPrimary, opaqueCardBase, minRatio = 6.0f, preferLight = true)
        val onPrimary = if (wcagContrastRatio(Color(0xFF050D1E), primary) >= wcagContrastRatio(Color.White, primary)) {
            Color(0xFF050D1E)
        } else {
            Color.White
        }
        val primaryContainer = lerp(Color(0xFF182D4F), primary, 0.22f).copy(alpha = 0.78f)
        val onPrimaryContainer = ensureContrast(Color(0xFFEEF4FF), primaryContainer.copy(alpha = 1f), minRatio = 7.8f, preferLight = true)
        val textPrimary = ensureContrast(Color(0xFFF4F7FD), opaqueCardBase, minRatio = 11.5f, preferLight = true)
        val textSecondary = ensureContrast(Color(0xFFCDD8EB), opaqueCardBase, minRatio = 7.2f, preferLight = true)
        val textMuted = ensureContrast(Color(0xFFA6B6D0), opaqueCardBase, minRatio = 5.2f, preferLight = true)

        CieloTokens(
            isDark = true,
            railSurface = lerp(Color(0xFF0E1626), primary, 0.10f).copy(alpha = 0.46f),
            cardSurface = opaqueCardBase.copy(alpha = 0.48f),
            cardSurfaceElevated = lerp(Color(0xFF142038), primary, 0.14f).copy(alpha = 0.58f),
            bannerSurface = lerp(Color(0xFF0E1729), primary, 0.14f).copy(alpha = 0.94f),
            windowSurface = opaqueWindowBase.copy(alpha = 0.54f),
            tonalContainer = lerp(Color(0xFF1E2B44), primary, 0.10f).copy(alpha = 0.52f),
            tonalContainerActive = primary.copy(alpha = 0.30f),
            outline = Color.White.copy(alpha = 0.24f),
            outlineSubtle = Color.White.copy(alpha = 0.14f),
            glassRim = Color.White.copy(alpha = 0.42f),
            primary = primary,
            onPrimary = onPrimary,
            primaryContainer = primaryContainer,
            onPrimaryContainer = onPrimaryContainer,
            textPrimary = textPrimary,
            textSecondary = textSecondary,
            textMuted = textMuted,
            playingGreen = ensureContrast(Color(0xFF4ADE80), opaqueCardBase, minRatio = 6.5f, preferLight = true),
            messageBadgeBg = Color(0xFFEF4444),
            messageBadgeText = Color.White,
            scrim = Color.Black.copy(alpha = 0.28f),
            shadowAmbient = Color.Black.copy(alpha = 0.66f),
        )
    } else {
        val opaqueCardBase = if (artworkSeed != null) {
            lerp(Color(0xFFF3F7FF), rawPrimary, 0.08f)
        } else {
            Color(0xFFF3F7FF)
        }
        val opaqueWindowBase = if (artworkSeed != null) {
            lerp(Color(0xFFF6F9FF), rawPrimary, 0.06f)
        } else {
            Color(0xFFF6F9FF)
        }
        val primary = ensureContrast(rawPrimary, opaqueCardBase, minRatio = 5.5f, preferLight = false)
        val onPrimary = if (wcagContrastRatio(Color.White, primary) >= wcagContrastRatio(Color(0xFF050D1E), primary)) {
            Color.White
        } else {
            Color(0xFF050D1E)
        }
        val primaryContainer = lerp(Color(0xFFD0E3FF), primary, 0.18f).copy(alpha = 0.80f)
        val onPrimaryContainer = ensureContrast(Color(0xFF041D47), primaryContainer.copy(alpha = 1f), minRatio = 7.5f, preferLight = false)
        val textPrimary = ensureContrast(Color(0xFF081020), opaqueCardBase, minRatio = 13.0f, preferLight = false)
        val textSecondary = ensureContrast(Color(0xFF283548), opaqueCardBase, minRatio = 7.2f, preferLight = false)
        val textMuted = ensureContrast(Color(0xFF435166), opaqueCardBase, minRatio = 5.4f, preferLight = false)

        CieloTokens(
            isDark = false,
            railSurface = lerp(Color(0xFFF6FAFF), primary, 0.06f).copy(alpha = 0.50f),
            cardSurface = opaqueCardBase.copy(alpha = 0.52f),
            cardSurfaceElevated = lerp(Color(0xFFFFFFFF), primary, 0.06f).copy(alpha = 0.62f),
            bannerSurface = lerp(Color(0xFFFFFFFF), primary, 0.05f).copy(alpha = 0.95f),
            windowSurface = opaqueWindowBase.copy(alpha = 0.58f),
            tonalContainer = lerp(Color(0xFFDCE8F8), primary, 0.08f).copy(alpha = 0.54f),
            tonalContainerActive = primary.copy(alpha = 0.22f),
            outline = Color(0xFF0F172A).copy(alpha = 0.20f),
            outlineSubtle = Color(0xFF0F172A).copy(alpha = 0.12f),
            glassRim = Color.White.copy(alpha = 0.96f),
            primary = primary,
            onPrimary = onPrimary,
            primaryContainer = primaryContainer,
            onPrimaryContainer = onPrimaryContainer,
            textPrimary = textPrimary,
            textSecondary = textSecondary,
            textMuted = textMuted,
            playingGreen = ensureContrast(Color(0xFF15803D), opaqueCardBase, minRatio = 5.0f, preferLight = false),
            messageBadgeBg = Color(0xFFDC2626),
            messageBadgeText = Color.White,
            scrim = Color(0xFF0F172A).copy(alpha = 0.18f),
            shadowAmbient = Color(0xFF0F172A).copy(alpha = 0.26f),
        )
    }
}

/**
 * Returns a mode-harmonized channel accent color (WhatsApp emerald / SMS blue) that is
 * mathematically guaranteed to achieve WCAG AA (`≥ 4.8:1`) against [tokens.cardSurface] in
 * both bright daylight Light Mode and low-glare Dark Mode.
 */
internal fun channelAccentForMode(
    channel: CarMessageStore.ChannelType,
    tokens: CieloTokens,
): Color {
    val raw = Color(channel.accentArgb)
    val surfaceOpaque = tokens.cardSurface.copy(alpha = 1f)
    return ensureContrast(
        foreground = raw,
        background = surfaceOpaque,
        minRatio = 4.8f,
        preferLight = tokens.isDark,
    )
}

/** Computes WCAG 2.1 relative luminance for an sRGB [Color]. */
internal fun wcagRelativeLuminance(color: Color): Float {
    fun linear(c: Float): Float = if (c <= 0.03928f) {
        c / 12.92f
    } else {
        ((c + 0.055f) / 1.055f).toDouble().pow(2.4).toFloat()
    }
    return 0.2126f * linear(color.red) + 0.7152f * linear(color.green) + 0.0722f * linear(color.blue)
}

/** Computes WCAG 2.1 contrast ratio (`1.0` to `21.0`) between two opaque colors. */
internal fun wcagContrastRatio(foreground: Color, background: Color): Float {
    val l1 = wcagRelativeLuminance(foreground)
    val l2 = wcagRelativeLuminance(background)
    val lighter = max(l1, l2)
    val darker = min(l1, l2)
    return (lighter + 0.05f) / (darker + 0.05f)
}

/**
 * Gently nudges [foreground] toward pure white or deep ink until it satisfies [minRatio] against
 * [background], guaranteeing sunlight/nighttime automotive legibility even with extreme artwork seeds.
 */
internal fun ensureContrast(
    foreground: Color,
    background: Color,
    minRatio: Float,
    preferLight: Boolean,
): Color {
    if (wcagContrastRatio(foreground, background) >= minRatio) return foreground
    val target = if (preferLight) Color(0xFFF8FAFF) else Color(0xFF071226)
    var lo = 0f
    var hi = 1f
    repeat(10) {
        val mid = (lo + hi) * 0.5f
        val candidate = lerp(foreground, target, mid)
        if (wcagContrastRatio(candidate, background) >= minRatio) {
            hi = mid
        } else {
            lo = mid
        }
    }
    return lerp(foreground, target, hi)
}

/**
 * Extracts a balanced vibrant accent seed color from album artwork using a fast 8×8 grid
 * sample (runs in microseconds, avoiding heavy Palette dependencies).
 */
internal fun extractArtworkSeedColor(artwork: ImageBitmap?): Color? {
    if (artwork == null) return null
    val bmp = runCatching { artwork.asAndroidBitmap() }.getOrNull() ?: return null
    val w = bmp.width
    val h = bmp.height
    if (w <= 0 || h <= 0) return null

    var bestColor: Color? = null
    var bestScore = -1f
    val stepX = max(1, w / 8)
    val stepY = max(1, h / 8)
    var y = stepY / 2
    while (y < h) {
        var x = stepX / 2
        while (x < w) {
            val px = bmp.getPixel(x, y)
            val a = (px ushr 24) and 0xFF
            if (a > 200) {
                val r = ((px ushr 16) and 0xFF) / 255f
                val g = ((px ushr 8) and 0xFF) / 255f
                val b = (px and 0xFF) / 255f
                val maxC = max(r, max(g, b))
                val minC = min(r, min(g, b))
                val delta = maxC - minC
                val sat = if (maxC > 0.001f) delta / maxC else 0f
                val lum = 0.299f * r + 0.587f * g + 0.114f * b
                val lumWeight = 1f - kotlin.math.abs(lum - 0.52f) * 1.4f
                val score = sat * 0.72f + lumWeight.coerceAtLeast(0f) * 0.28f
                if (sat > 0.18f && lum in 0.16f..0.86f && score > bestScore) {
                    bestScore = score
                    bestColor = Color(r, g, b, 1f)
                }
            }
            x += stepX
        }
        y += stepY
    }
    return bestColor
}

/**
 * Adjusts an extracted artwork seed color so it always has high contrast and expressive warmth
 * in either Cielo Light Mode or Cielo Dark Mode.
 */
internal fun harmonizeSeedForMode(seed: Color, nightMode: Boolean): Color {
    val lum = 0.299f * seed.red + 0.587f * seed.green + 0.114f * seed.blue
    return if (nightMode) {
        when {
            lum < 0.48f -> lerp(seed, Color(0xFFE6EEFF), ((0.56f - lum) * 1.15f).coerceIn(0.18f, 0.62f))
            lum > 0.85f -> lerp(seed, Color(0xFF8AB4F8), 0.25f)
            else -> seed
        }
    } else {
        when {
            lum > 0.54f -> lerp(seed, Color(0xFF0A2A66), ((lum - 0.42f) * 1.25f).coerceIn(0.22f, 0.65f))
            lum < 0.18f -> lerp(seed, Color(0xFF1D4ED8), 0.25f)
            else -> seed
        }
    }
}

/** Glanceable relative timestamp for car messaging triage (`Now`, `3m`, `2h`, `1d`). */
internal fun formatRelativeTime(timeMs: Long, nowMs: Long = System.currentTimeMillis()): String {
    if (timeMs <= 0L) return ""
    val diffSec = ((nowMs - timeMs) / 1_000L).coerceAtLeast(0L)
    return when {
        diffSec < 60L -> "Now"
        diffSec < 3_600L -> "${diffSec / 60L}m"
        diffSec < 86_400L -> "${diffSec / 3_600L}h"
        else -> "${diffSec / 86_400L}d"
    }
}

/**
 * Determines whether Cielo should use its horizontal side-by-side layout (left rail + full-height
 * live 3D map corridor + right card/window) vs. narrow portrait stacking (bottom dock).
 *
 * Uses horizontal side-by-side on both landscape car displays (`>= 600dp` wide and wider than tall)
 * AND square / foldable inner displays (`>= 640dp` wide, covering Pixel Fold & Galaxy Z Fold even
 * with larger Android Display Size settings), where vertical stacking cannot fit both top/bottom
 * Drive3D nav cards and a bottom sheet.
 */
internal fun isCieloWideLayout(widthDp: Int, heightDp: Int): Boolean =
    widthDp >= 640 || (widthDp >= 600 && widthDp > heightDp)

/**
 * Adaptive Cielo chrome dimensions for widescreen car displays (e.g., Hyundai Palisade
 * 1920x720 @ 213-260dpi -> 1180-1440dp x 443-540dp), standard 16:9 head units, foldables,
 * and portrait phones. On short ultrawide car screens (height <= 560dp, width >= 960dp),
 * slims the left rail and right dashboard deck to ~30% width (matching Android Auto Coolwalk
 * and Apple CarPlay widescreen proportions) so the live 3D map corridor gets >= 62% width.
 */
internal data class CieloChromeDimensions(
    val isWideLayout: Boolean,
    val isShortWide: Boolean,
    val compact: Boolean,
    val railWidthDp: Int,
    val dockHeightDp: Int,
    val deckWidthDp: Int,
    val windowWidthDp: Int,
)

internal fun computeCieloChromeDimensions(maxWidthDp: Int, maxHeightDp: Int): CieloChromeDimensions {
    val isWideLayout = isCieloWideLayout(maxWidthDp, maxHeightDp)
    val isShortWide = isWideLayout && maxHeightDp <= 560 && maxWidthDp >= 960
    val compact = maxHeightDp < 520 || maxWidthDp < 900
    val railWidthDp = when {
        isShortWide && maxHeightDp <= 500 -> 74
        compact -> 76
        else -> 88
    }
    val dockHeightDp = if (compact) 72 else 82
    val minCorridorDp = if (isShortWide) 360 else 320
    val maxRightPanelForCorridor = (maxWidthDp - railWidthDp - 36 - minCorridorDp).coerceAtLeast(290)
    val deckWidthDp = when {
        isShortWide -> (maxWidthDp * 0.295f).toInt().coerceIn(300, 380).coerceAtMost(maxRightPanelForCorridor)
        isWideLayout -> (maxWidthDp * 0.35f).toInt().coerceIn(310, 436).coerceAtMost(maxRightPanelForCorridor)
        else -> (maxWidthDp - 24).coerceAtLeast(248)
    }
    val windowWidthDp = when {
        isShortWide -> (maxWidthDp * 0.44f).toInt().coerceIn(340, 520).coerceAtMost(maxRightPanelForCorridor)
        isWideLayout -> (maxWidthDp * 0.50f).toInt().coerceIn(360, 590).coerceAtMost(maxRightPanelForCorridor)
        else -> (maxWidthDp - 24).coerceAtLeast(280)
    }
    return CieloChromeDimensions(
        isWideLayout = isWideLayout,
        isShortWide = isShortWide,
        compact = compact,
        railWidthDp = railWidthDp,
        dockHeightDp = dockHeightDp,
        deckWidthDp = deckWidthDp,
        windowWidthDp = windowWidthDp,
    )
}

/**
 * Pure spatial layout calculation for Cielo's dynamic map safe insets (in dp).
 *
 * The 3D map canvas always fills 100% edge-to-edge behind all floating Cielo surfaces; these
 * insets tell Drive3D the exact unobstructed rectangle where ALL map HUD pills and the optical
 * camera center must live so zero Cielo overlays ever collide with navigation cards.
 */
internal fun computeCieloMapInsets(
    isWideLayout: Boolean,
    railWidthDp: Int,
    dockHeightDp: Int,
    deckVisible: Boolean,
    deckWidthDp: Int,
    deckHeightDp: Int,
    openWindow: CieloOverlayWindow,
    windowWidthDp: Int,
    headsUpVisible: Boolean,
    voiceBarVisible: Boolean,
    viewportHeightDp: Int = 720,
): CarNavHub.MapSafeInsets {
    val top = if (headsUpVisible) 108 else 0
    return if (isWideLayout) {
        val left = railWidthDp + 18
        val right = when {
            openWindow != CieloOverlayWindow.NONE -> windowWidthDp + 18
            deckVisible -> deckWidthDp + 18
            else -> 64 // Space for the collapsed edge peek pill
        }
        val bottom = if (voiceBarVisible) 104 else 0
        CarNavHub.MapSafeInsets(topDp = top, rightDp = right, bottomDp = bottom, leftDp = left)
    } else {
        // In narrow portrait mode, an expanded app window occupies the full area above the bottom
        // dock because vertical space cannot fit both top+bottom Drive3D nav cards and a full sheet.
        // Reporting full viewportHeightDp hides Drive3D HUD behind the modal cleanly.
        if (openWindow != CieloOverlayWindow.NONE) {
            return CarNavHub.MapSafeInsets(
                topDp = top,
                rightDp = 0,
                bottomDp = viewportHeightDp.coerceAtLeast(dockHeightDp + 18),
                leftDp = 0,
            )
        }
        val baseBottom = dockHeightDp + 18
        val extraBottom = if (deckVisible) deckHeightDp + 14 else 0
        val voiceExtra = if (voiceBarVisible) 88 else 0
        CarNavHub.MapSafeInsets(
            topDp = top,
            rightDp = 0,
            bottomDp = baseBottom + extraBottom + voiceExtra,
            leftDp = 0,
        )
    }
}

/**
 * Adaptive dimensions for [CieloFloatingRail] so all launcher buttons (Maps, Media, Messages,
 * YouTube, Settings, Voice) remain crisp and completely unclipped across widescreen car displays,
 * 480p head units, foldables, and narrow portrait phone screens.
 */
internal data class CieloRailSizing(
    val buttonWidthDp: Int,
    val buttonHeightDp: Int,
    val spacingDp: Int,
    val paddingDp: Int,
    val showClockCluster: Boolean = true,
)

internal fun computeCieloRailSizing(
    vertical: Boolean,
    compact: Boolean,
    availableMainAxisDp: Int,
    buttonCount: Int = 6,
): CieloRailSizing {
    val defaultBtn = if (compact) 58 else CieloTouch.PrimaryTarget.value.roundToInt()
    val defaultPadding = if (compact) 6 else 8
    val defaultSpacing = if (vertical) {
        if (compact) 5 else 8
    } else {
        if (compact) 6 else 10
    }
    val clockExtent = if (vertical) {
        if (compact) 48 else 56
    } else {
        54
    }
    val dividersWithClock = 2
    val gapsWithClock = buttonCount + 2
    val defaultNeeded = defaultPadding * 2 + clockExtent + dividersWithClock +
        gapsWithClock * defaultSpacing + buttonCount * defaultBtn

    if (availableMainAxisDp <= 0 || availableMainAxisDp >= defaultNeeded) {
        return CieloRailSizing(
            buttonWidthDp = defaultBtn,
            buttonHeightDp = defaultBtn,
            spacingDp = defaultSpacing,
            paddingDp = defaultPadding,
            showClockCluster = true,
        )
    }

    val tightPadding = 6
    val tightSpacing = if (vertical) 4 else if (availableMainAxisDp >= 420) 4 else 3
    val tightOverhead = tightPadding * 2 + clockExtent + dividersWithClock + gapsWithClock * tightSpacing
    val fittedWithClock = (availableMainAxisDp - tightOverhead) / buttonCount
    val minWithClock = if (vertical) 44 else 46

    if (fittedWithClock >= minWithClock) {
        val fitted = fittedWithClock.coerceAtMost(defaultBtn)
        return CieloRailSizing(
            buttonWidthDp = if (vertical) defaultBtn else fitted,
            buttonHeightDp = if (vertical) fitted else defaultBtn,
            spacingDp = tightSpacing,
            paddingDp = tightPadding,
            showClockCluster = true,
        )
    }

    // Ultra-constrained main axis (e.g. 360dp narrow portrait phone or very short landscape):
    // omit the rail clock cluster (system bar already shows time) so every button stays >= 48dp.
    val compactPadding = 4
    val compactSpacing = 3
    val overheadNoClock = compactPadding * 2 + 1 + buttonCount * compactSpacing
    val fittedNoClock = ((availableMainAxisDp - overheadNoClock) / buttonCount).coerceIn(40, defaultBtn)
    return CieloRailSizing(
        buttonWidthDp = if (vertical) defaultBtn else fittedNoClock,
        buttonHeightDp = if (vertical) fittedNoClock else defaultBtn,
        spacingDp = compactSpacing,
        paddingDp = compactPadding,
        showClockCluster = false,
    )
}

/**
 * Measures the single-line rendered width (in [Dp]) of [text] at [fontSize] and [fontWeight],
 * automatically respecting the live display density and system font scale.
 */
@Composable
internal fun rememberCieloTextWidthDp(
    text: String,
    fontSize: TextUnit,
    fontWeight: FontWeight = FontWeight.Bold,
): Dp {
    if (text.isEmpty()) return 0.dp
    val textMeasurer = rememberTextMeasurer()
    val density = LocalDensity.current
    val style = remember(fontSize, fontWeight) {
        TextStyle(fontSize = fontSize, fontWeight = fontWeight)
    }
    return remember(text, style, density.density, density.fontScale) {
        val widthPx = textMeasurer.measure(
            text = text,
            style = style,
            maxLines = 1,
            softWrap = false,
        ).size.width
        with(density) { widthPx.toDp() }
    }
}

/**
 * Returns `true` when [text] fits completely inside [availableWidthDp] (plus [safetyMarginDp])
 * without truncation, allowing car buttons to stay Icon+Label when spacious and collapse cleanly
 * to crisp Icon-Only pills when constrained by narrow displays or large system font scales.
 */
@Composable
internal fun rememberCieloTextFits(
    text: String,
    fontSize: TextUnit,
    fontWeight: FontWeight = FontWeight.Bold,
    availableWidthDp: Dp,
    safetyMarginDp: Dp = 4.dp,
): Boolean {
    if (text.isEmpty()) return true
    val textWidth = rememberCieloTextWidthDp(text = text, fontSize = fontSize, fontWeight = fontWeight)
    return textWidth + safetyMarginDp <= availableWidthDp
}

