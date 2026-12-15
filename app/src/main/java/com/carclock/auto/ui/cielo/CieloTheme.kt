package com.carclock.auto.ui

import androidx.compose.animation.core.Spring
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.spring
import androidx.compose.foundation.clickable
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.interaction.collectIsPressedAsState
import androidx.compose.runtime.Immutable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.Modifier
import androidx.compose.ui.composed
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.ImageBitmap
import androidx.compose.ui.graphics.asAndroidBitmap
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.graphics.lerp
import androidx.compose.ui.unit.dp
import com.carclock.auto.nav.CarNavHub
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
    val RailRadius = 28.dp
    val WindowRadius = 28.dp
    val CardRadius = 24.dp
    val BannerRadius = 24.dp
    val TileRadius = 18.dp
    val ArtRadius = 16.dp
    val PillRadius = 14.dp
}

/** Automotive touch-target guardrails aligned with CarPlay (44pt+) and Android Auto (48dp+). */
internal object CieloTouch {
    val CompactTarget = 44.dp
    val StandardTarget = 48.dp
    val PrimaryTarget = 52.dp
    val MinSpacing = 8.dp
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
 * Builds Material 3 Expressive Cielo tokens for Light or Dark mode, optionally harmonizing
 * surface/accent tints with the current media artwork's extracted seed color while guaranteeing
 * WCAG AAA (≥ 7:1) primary text and WCAG AA (≥ 4.5:1) secondary & button contrast.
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
            lerp(Color(0xFF131822), rawPrimary, 0.09f)
        } else {
            Color(0xFF131822)
        }
        val opaqueWindowBase = if (artworkSeed != null) {
            lerp(Color(0xFF10151F), rawPrimary, 0.05f)
        } else {
            Color(0xFF10151F)
        }
        val primary = ensureContrast(rawPrimary, opaqueCardBase, minRatio = 5.5f, preferLight = true)
        val onPrimary = if (wcagContrastRatio(Color(0xFF050D1E), primary) >= wcagContrastRatio(Color.White, primary)) {
            Color(0xFF050D1E)
        } else {
            Color.White
        }
        val primaryContainer = lerp(Color(0xFF172B4A), primary, 0.18f)
        val onPrimaryContainer = ensureContrast(Color(0xFFEAF2FF), primaryContainer, minRatio = 7.5f, preferLight = true)
        val textPrimary = ensureContrast(Color(0xFFF3F6FC), opaqueCardBase, minRatio = 10.0f, preferLight = true)
        val textSecondary = ensureContrast(Color(0xFFB4C0D4), opaqueCardBase, minRatio = 5.2f, preferLight = true)

        CieloTokens(
            isDark = true,
            railSurface = Color(0xFF131822).copy(alpha = 0.93f),
            cardSurface = opaqueCardBase.copy(alpha = 0.92f),
            cardSurfaceElevated = lerp(Color(0xFF1C2433), primary, 0.08f).copy(alpha = 0.95f),
            windowSurface = opaqueWindowBase.copy(alpha = 0.95f),
            tonalContainer = Color(0xFF232C3D),
            tonalContainerActive = primary.copy(alpha = 0.24f),
            outline = Color.White.copy(alpha = 0.14f),
            outlineSubtle = Color.White.copy(alpha = 0.08f),
            glassRim = Color.White.copy(alpha = 0.16f),
            primary = primary,
            onPrimary = onPrimary,
            primaryContainer = primaryContainer,
            onPrimaryContainer = onPrimaryContainer,
            textPrimary = textPrimary,
            textSecondary = textSecondary,
            textMuted = ensureContrast(Color(0xFF8B99B0), opaqueCardBase, minRatio = 4.5f, preferLight = true),
            playingGreen = Color(0xFF4ADE80),
            messageBadgeBg = Color(0xFFEF4444),
            messageBadgeText = Color.White,
            scrim = Color.Black.copy(alpha = 0.34f),
            shadowAmbient = Color.Black.copy(alpha = 0.60f),
        )
    } else {
        val opaqueCardBase = if (artworkSeed != null) {
            lerp(Color(0xFFF7F9FD), rawPrimary, 0.05f)
        } else {
            Color(0xFFF7F9FD)
        }
        val opaqueWindowBase = if (artworkSeed != null) {
            lerp(Color(0xFFFAFBFD), rawPrimary, 0.03f)
        } else {
            Color(0xFFFAFBFD)
        }
        val primary = ensureContrast(rawPrimary, opaqueCardBase, minRatio = 5.0f, preferLight = false)
        val onPrimary = if (wcagContrastRatio(Color.White, primary) >= wcagContrastRatio(Color(0xFF050D1E), primary)) {
            Color.White
        } else {
            Color(0xFF050D1E)
        }
        val primaryContainer = lerp(Color(0xFFD6E5FE), primary, 0.16f)
        val onPrimaryContainer = ensureContrast(Color(0xFF041E49), primaryContainer, minRatio = 7.2f, preferLight = false)
        val textPrimary = ensureContrast(Color(0xFF0F172A), opaqueCardBase, minRatio = 10.0f, preferLight = false)
        val textSecondary = ensureContrast(Color(0xFF3E4A5E), opaqueCardBase, minRatio = 5.2f, preferLight = false)

        CieloTokens(
            isDark = false,
            railSurface = Color(0xFFFAFCFF).copy(alpha = 0.95f),
            cardSurface = opaqueCardBase.copy(alpha = 0.94f),
            cardSurfaceElevated = lerp(Color(0xFFFFFFFF), primary, 0.04f).copy(alpha = 0.97f),
            windowSurface = opaqueWindowBase.copy(alpha = 0.96f),
            tonalContainer = Color(0xFFE7EEF8),
            tonalContainerActive = primary.copy(alpha = 0.16f),
            outline = Color(0xFF0F172A).copy(alpha = 0.13f),
            outlineSubtle = Color(0xFF0F172A).copy(alpha = 0.07f),
            glassRim = Color.White.copy(alpha = 0.90f),
            primary = primary,
            onPrimary = onPrimary,
            primaryContainer = primaryContainer,
            onPrimaryContainer = onPrimaryContainer,
            textPrimary = textPrimary,
            textSecondary = textSecondary,
            textMuted = ensureContrast(Color(0xFF525F74), opaqueCardBase, minRatio = 4.5f, preferLight = false),
            playingGreen = Color(0xFF15803D),
            messageBadgeBg = Color(0xFFDC2626),
            messageBadgeText = Color.White,
            scrim = Color(0xFF0F172A).copy(alpha = 0.20f),
            shadowAmbient = Color(0xFF0F172A).copy(alpha = 0.22f),
        )
    }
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
 * Pure spatial layout calculation for Cielo's dynamic map safe insets (in dp).
 *
 * The 3D map canvas always fills 100% edge-to-edge behind all floating Cielo surfaces; these
 * insets tell Drive3D both where to place its floating HUD pills AND how much optical camera
 * view-offset to apply so the 3D vehicle & route stay centered in the visible corridor.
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
): CarNavHub.MapSafeInsets {
    val top = if (headsUpVisible) 82 else 0
    return if (isWideLayout) {
        val left = railWidthDp + 16
        val right = when {
            openWindow != CieloOverlayWindow.NONE -> windowWidthDp + 18
            deckVisible -> deckWidthDp + 18
            else -> 48 // Space for the collapsed edge peek pill
        }
        val bottom = if (voiceBarVisible) 78 else 0
        CarNavHub.MapSafeInsets(topDp = top, rightDp = right, bottomDp = bottom, leftDp = left)
    } else {
        val baseBottom = dockHeightDp + 18
        val extraBottom = when {
            openWindow != CieloOverlayWindow.NONE -> (deckHeightDp * 1.7f).roundToInt()
            deckVisible -> deckHeightDp + 10
            else -> 0
        }
        val voiceExtra = if (voiceBarVisible) 58 else 0
        CarNavHub.MapSafeInsets(
            topDp = top,
            rightDp = 0,
            bottomDp = baseBottom + extraBottom + voiceExtra,
            leftDp = 0,
        )
    }
}
