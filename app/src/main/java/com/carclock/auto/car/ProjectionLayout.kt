package com.carclock.auto.car

import aap_protobuf.service.media.shared.message.InsetsOuterClass.Insets
import aap_protobuf.service.media.sink.message.VideoConfigurationOuterClass.VideoConfiguration

/**
 * Visible area, margins, and content insets inside a projected video frame.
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
            val insets = when {
                ui == null -> null
                ui.hasContentInsets() -> ui.contentInsets
                ui.hasStableContentInsets() -> ui.stableContentInsets
                else -> null
            }
            return of(
                width = width,
                height = height,
                widthMargin = config.widthMargin,
                heightMargin = config.heightMargin,
                margins = ui?.takeIf { it.hasMargins() }?.margins,
                insets = insets,
            )
        }

        fun of(
            width: Int,
            height: Int,
            widthMargin: Int,
            heightMargin: Int,
            margins: Insets?,
            insets: Insets?,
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
            val (il, ir) = clampPair(width - ml - mr, insets?.left ?: 0, insets?.right ?: 0)
            val (itop, ibot) = clampPair(height - mt - mb, insets?.top ?: 0, insets?.bottom ?: 0)
            return ProjectionLayout(width, height, ml, mt, mr, mb, il, itop, ir, ibot)
        }

        private fun clampPair(total: Int, a: Int, b: Int): Pair<Int, Int> {
            val first = a.coerceIn(0, (total - 1).coerceAtLeast(0))
            return first to b.coerceIn(0, (total - 1 - first).coerceAtLeast(0))
        }
    }
}
