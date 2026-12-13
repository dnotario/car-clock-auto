package com.carclock.auto.launcher

/**
 * Inverse-maps touch coordinates from a letterboxed/pillarboxed `MediaProjection` car surface
 * `(carW, carH)` back to the phone's real display coordinates `(phoneW, phoneH)`.
 *
 * Android's `VIRTUAL_DISPLAY_FLAG_AUTO_MIRROR` uniform-scales the source display to center-fit
 * within the target virtual display, leaving black bars on the left/right or top/bottom when
 * aspect ratios differ.
 */
object MirrorTouchMapper {

    data class Point(val x: Float, val y: Float)

    /**
     * Maps `(carX, carY)` on the car video surface `(carW, carH)` to `(phoneX, phoneY)` on the
     * phone display `(phoneW, phoneH)`. Returns `null` if the touch lands outside the active
     * mirrored region (i.e. inside the black pillarbox/letterbox bars) or dimensions are invalid.
     */
    fun mapCarToPhone(
        carX: Float,
        carY: Float,
        carW: Int,
        carH: Int,
        phoneW: Int,
        phoneH: Int,
    ): Point? {
        if (carW <= 0 || carH <= 0 || phoneW <= 0 || phoneH <= 0) return null

        val scale = minOf(carW.toFloat() / phoneW.toFloat(), carH.toFloat() / phoneH.toFloat())
        val scaledW = phoneW * scale
        val scaledH = phoneH * scale
        val offsetX = (carW - scaledW) / 2f
        val offsetY = (carH - scaledH) / 2f

        if (carX < offsetX || carX > offsetX + scaledW || carY < offsetY || carY > offsetY + scaledH) {
            return null
        }

        val px = ((carX - offsetX) / scale).coerceIn(0f, (phoneW - 1).toFloat())
        val py = ((carY - offsetY) / scale).coerceIn(0f, (phoneH - 1).toFloat())
        return Point(px, py)
    }
}
