package com.carclock.auto.launcher

import android.accessibilityservice.AccessibilityService
import android.accessibilityservice.GestureDescription
import android.content.Intent
import android.graphics.Path
import android.graphics.Point
import android.os.Build
import android.view.MotionEvent
import android.view.WindowManager
import android.view.accessibility.AccessibilityEvent
import com.carclock.auto.AppLog
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlin.math.hypot

/**
 * Optional user-enabled [AccessibilityService] that forwards car touchscreen taps, swipes,
 * and Back key presses to apps mirrored onto the car screen via `MediaProjection`.
 *
 * Collects no UI events; only dispatches gestures explicitly forwarded by the active AAP session.
 */
class CarTouchAccessibilityService : AccessibilityService() {

    private val strokePoints = ArrayList<MirrorTouchMapper.Point>(32)
    private var strokeDownTime = 0L
    private var multiFingerTriggered = false

    override fun onServiceConnected() {
        super.onServiceConnected()
        instance = this
        _enabled.value = true
        AppLog.i("Car Touch Accessibility service connected")
    }

    override fun onAccessibilityEvent(event: AccessibilityEvent?) {
        // Intentionally unused: this service only dispatches car touch gestures.
    }

    override fun onInterrupt() = Unit

    override fun onUnbind(intent: Intent?): Boolean {
        if (instance === this) instance = null
        _enabled.value = false
        AppLog.i("Car Touch Accessibility service disconnected")
        return super.onUnbind(intent)
    }

    override fun onDestroy() {
        if (instance === this) instance = null
        _enabled.value = false
        super.onDestroy()
    }

    private fun handleTouch(
        actionMasked: Int,
        carX: Float,
        carY: Float,
        carW: Int,
        carH: Int,
        eventTime: Long,
        onTwoFingerExit: () -> Unit,
    ) {
        when (actionMasked) {
            MotionEvent.ACTION_POINTER_DOWN -> {
                strokePoints.clear()
                if (!multiFingerTriggered) {
                    multiFingerTriggered = true
                    onTwoFingerExit()
                }
            }

            MotionEvent.ACTION_DOWN -> {
                multiFingerTriggered = false
                strokePoints.clear()
                strokeDownTime = eventTime
                val (pw, ph) = currentPhoneDisplaySize()
                MirrorTouchMapper.mapCarToPhone(carX, carY, carW, carH, pw, ph)?.let {
                    strokePoints.add(it)
                }
            }

            MotionEvent.ACTION_MOVE -> {
                if (multiFingerTriggered || strokePoints.isEmpty()) return
                val (pw, ph) = currentPhoneDisplaySize()
                val mapped = MirrorTouchMapper.mapCarToPhone(carX, carY, carW, carH, pw, ph) ?: return
                val last = strokePoints.last()
                if (hypot(mapped.x - last.x, mapped.y - last.y) >= 4f && strokePoints.size < 64) {
                    strokePoints.add(mapped)
                }
            }

            MotionEvent.ACTION_UP, MotionEvent.ACTION_CANCEL -> {
                if (multiFingerTriggered || actionMasked == MotionEvent.ACTION_CANCEL) {
                    strokePoints.clear()
                    multiFingerTriggered = false
                    return
                }
                val (pw, ph) = currentPhoneDisplaySize()
                MirrorTouchMapper.mapCarToPhone(carX, carY, carW, carH, pw, ph)?.let { endPt ->
                    if (strokePoints.isEmpty()) {
                        strokePoints.add(endPt)
                    } else {
                        val last = strokePoints.last()
                        if (hypot(endPt.x - last.x, endPt.y - last.y) >= 2f) {
                            strokePoints.add(endPt)
                        }
                    }
                }
                if (strokePoints.isNotEmpty()) {
                    val durationMs = (eventTime - strokeDownTime).coerceIn(35L, 1_200L)
                    dispatchStroke(strokePoints, durationMs)
                }
                strokePoints.clear()
            }
        }
    }

    private fun dispatchStroke(points: List<MirrorTouchMapper.Point>, durationMs: Long) {
        val path = Path().apply {
            val first = points.first()
            moveTo(first.x, first.y)
            for (i in 1 until points.size) {
                lineTo(points[i].x, points[i].y)
            }
        }
        val stroke = GestureDescription.StrokeDescription(path, 0L, durationMs)
        val gesture = GestureDescription.Builder().addStroke(stroke).build()
        dispatchGesture(gesture, null, null)
    }

    private fun currentPhoneDisplaySize(): Pair<Int, Int> {
        val wm = getSystemService(WindowManager::class.java)
        return if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
            val bounds = wm.currentWindowMetrics.bounds
            bounds.width() to bounds.height()
        } else {
            val pt = Point()
            @Suppress("DEPRECATION")
            wm.defaultDisplay.getRealSize(pt)
            pt.x to pt.y
        }
    }

    companion object {
        @Volatile
        private var instance: CarTouchAccessibilityService? = null

        private val _enabled = MutableStateFlow(false)
        val enabled: StateFlow<Boolean> = _enabled.asStateFlow()

        /**
         * Forwards a car touchscreen [MotionEvent] to the phone display while mirroring.
         * Even if the Accessibility service is disabled, a 2-finger tap still invokes [onTwoFingerExit].
         */
        fun dispatchCarTouch(
            event: MotionEvent,
            carW: Int,
            carH: Int,
            onTwoFingerExit: () -> Unit,
        ) {
            val action = event.actionMasked
            val svc = instance
            if (svc == null) {
                if (action == MotionEvent.ACTION_POINTER_DOWN) onTwoFingerExit()
                return
            }
            svc.handleTouch(
                actionMasked = action,
                carX = event.x,
                carY = event.y,
                carW = carW,
                carH = carH,
                eventTime = event.eventTime,
                onTwoFingerExit = onTwoFingerExit,
            )
        }

        fun performBack(): Boolean =
            instance?.performGlobalAction(GLOBAL_ACTION_BACK) == true
    }
}
