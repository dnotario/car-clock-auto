package com.carclock.auto.car

import aap_protobuf.service.media.shared.message.InsetsOuterClass.Insets
import aap_protobuf.service.media.shared.message.UiConfigOuterClass.UiRect
import aap_protobuf.service.media.sink.message.VideoConfigurationOuterClass.VideoConfiguration

/**
 * Visible area, margins, and content/cutout insets inside a projected video frame.
 */
data class ProjectionLayout(
    val width: Int,
    val height: Int,
    val marginLeft: Int,
    val marginTop: Int,
    val marginRight: Int,
    val marginBottom: Int,
    val insetLeft: Int = 0,
    val insetTop: Int = 0,
    val insetRight: Int = 0,
    val insetBottom: Int = 0,
) {
    val visibleWidth get() = width - marginLeft - marginRight
    val visibleHeight get() = height - marginTop - marginBottom
    val padLeft get() = marginLeft + insetLeft
    val padTop get() = marginTop + insetTop
    val padRight get() = marginRight + insetRight
    val padBottom get() = marginBottom + insetBottom

    companion object {
        fun of(config: VideoConfiguration, width: Int, height: Int): ProjectionLayout {
            val ui = config.uiConfig.takeIf { config.hasUiConfig() }
            val contentInsets = ui?.takeIf { it.hasContentInsets() }?.contentInsets
            val stableInsets = ui?.takeIf { it.hasStableContentInsets() }?.stableContentInsets
            val obstructions = buildList {
                ui?.cutoutsList?.forEach { cutout ->
                    if (cutout.hasBounds()) add(cutout.bounds)
                }
                if (ui?.hasBlendedUiConfig() == true) {
                    ui.blendedUiConfig.nativeUiElementsList.forEach { elem ->
                        if (elem.elementType != 0 && elem.hasPosition()) add(elem.position)
                    }
                }
            }
            return of(
                width = width,
                height = height,
                widthMargin = config.widthMargin,
                heightMargin = config.heightMargin,
                margins = ui?.takeIf { it.hasMargins() }?.margins,
                insets = contentInsets,
                stableInsets = stableInsets,
                obstructionRects = obstructions,
            )
        }

        fun of(
            width: Int,
            height: Int,
            widthMargin: Int,
            heightMargin: Int,
            margins: Insets?,
            insets: Insets?,
            stableInsets: Insets? = null,
            obstructionRects: List<UiRect> = emptyList(),
        ): ProjectionLayout {
            val (ml, mr) = if (margins != null) {
                clampPair(width, margins.left, margins.right)
            } else {
                widthMargin.coerceIn(0, (width - 1).coerceAtLeast(0)).let { it / 2 to it - it / 2 }
            }
            val (mt, mb) = if (margins != null) {
                clampPair(height, margins.top, margins.bottom)
            } else {
                heightMargin.coerceIn(0, (height - 1).coerceAtLeast(0)).let { it / 2 to it - it / 2 }
            }
            val visW = (width - ml - mr).coerceAtLeast(0)
            val visH = (height - mt - mb).coerceAtLeast(0)

            var cutLeft = 0
            var cutTop = 0
            var cutRight = 0
            var cutBottom = 0
            if (visW > 0 && visH > 0) {
                for (rect in obstructionRects) {
                    val cx1 = (rect.left - ml).coerceIn(0, visW)
                    val cy1 = (rect.top - mt).coerceIn(0, visH)
                    val cx2 = (rect.right - ml).coerceIn(0, visW)
                    val cy2 = (rect.bottom - mt).coerceIn(0, visH)
                    if (cx2 <= cx1 || cy2 <= cy1) continue

                    // Pick the smallest single-edge safe inset that clears this cutout/element,
                    // ignoring invalid rects that would consume >= half the visible dimension.
                    val candidates = listOf(
                        0 to cx2,            // left
                        1 to cy2,            // top
                        2 to (visW - cx1),   // right
                        3 to (visH - cy1),   // bottom
                    ).filter { (edge, amount) ->
                        val limit = if (edge == 0 || edge == 2) visW / 2 else visH / 2
                        amount in 1 until limit
                    }
                    val best = candidates.minByOrNull { it.second } ?: continue
                    when (best.first) {
                        0 -> cutLeft = maxOf(cutLeft, best.second)
                        1 -> cutTop = maxOf(cutTop, best.second)
                        2 -> cutRight = maxOf(cutRight, best.second)
                        3 -> cutBottom = maxOf(cutBottom, best.second)
                    }
                }
            }

            val rawLeft = maxOf(insets?.left ?: 0, stableInsets?.left ?: 0, cutLeft)
            val rawRight = maxOf(insets?.right ?: 0, stableInsets?.right ?: 0, cutRight)
            val rawTop = maxOf(insets?.top ?: 0, stableInsets?.top ?: 0, cutTop)
            val rawBottom = maxOf(insets?.bottom ?: 0, stableInsets?.bottom ?: 0, cutBottom)

            val (il, ir) = clampPair(visW, rawLeft, rawRight)
            val (itop, ibot) = clampPair(visH, rawTop, rawBottom)
            return ProjectionLayout(width, height, ml, mt, mr, mb, il, itop, ir, ibot)
        }

        private fun clampPair(total: Int, a: Int, b: Int): Pair<Int, Int> {
            val first = a.coerceIn(0, (total - 1).coerceAtLeast(0))
            return first to b.coerceIn(0, (total - 1 - first).coerceAtLeast(0))
        }
    }
}
