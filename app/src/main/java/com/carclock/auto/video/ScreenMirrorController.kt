package com.carclock.auto.video

import android.hardware.display.DisplayManager
import android.hardware.display.VirtualDisplay
import android.media.projection.MediaProjection
import android.os.Handler
import android.os.Looper
import android.view.Surface
import com.carclock.auto.AppLog

/**
 * Manages a user-authorized [MediaProjection] and its reusable mirror [VirtualDisplay] so
 * [com.carclock.auto.car.CarClockSession] can switch the H.264 encoder input surface cleanly
 * between the Compose Clock/Launcher UI and live phone-screen mirroring.
 *
 * Reusing a single mirror [VirtualDisplay] (toggling `surface` between `null` and the encoder's
 * input surface) satisfies Android 14+'s single-use `MediaProjection` constraints and keeps
 * mode transitions near-instant.
 */
class ScreenMirrorController {

    private val main = Handler(Looper.getMainLooper())
    private var projection: MediaProjection? = null
    private var callback: MediaProjection.Callback? = null
    private var mirrorDisplay: VirtualDisplay? = null
    private var mirrorWidth = 0
    private var mirrorHeight = 0
    private var mirrorDpi = 0
    private var onRevokedListener: (() -> Unit)? = null

    @Volatile
    private var mirroring = false

    val isAuthorized: Boolean
        get() = projection != null

    val isMirroring: Boolean
        get() = mirroring

    /** Returns the active [MediaProjection] if authorized (shared with [com.carclock.auto.audio.CarAudioStreamer]). */
    @Synchronized
    fun currentProjection(): MediaProjection? = projection

    /** Installs a newly authorized [MediaProjection], replacing any prior instance. */
    @Synchronized
    fun setProjection(mp: MediaProjection, onRevoked: () -> Unit) {
        releaseInternal(stopProjection = true)
        projection = mp
        onRevokedListener = onRevoked
        val cb = object : MediaProjection.Callback() {
            override fun onStop() {
                AppLog.i("MediaProjection stopped by system or user")
                val listener: (() -> Unit)?
                synchronized(this@ScreenMirrorController) {
                    if (projection !== mp) return
                    listener = onRevokedListener
                    releaseInternal(stopProjection = false)
                }
                main.post { listener?.invoke() }
            }
        }
        callback = cb
        // Android 14+ requires registering a callback before createVirtualDisplay().
        mp.registerCallback(cb, main)
        AppLog.i("Screen capture authorized for car-screen app mirroring")
    }

    /**
     * Attaches the screen-mirror [VirtualDisplay] to [surface].
     * Caller must detach any other producer (such as [ProjectionDisplay]) from [surface] first.
     */
    @Synchronized
    fun attachSurface(surface: Surface, width: Int, height: Int, dpi: Int): Boolean {
        val mp = projection ?: return false
        return try {
            val existing = mirrorDisplay
            if (existing != null) {
                if (mirrorWidth != width || mirrorHeight != height || mirrorDpi != dpi) {
                    existing.resize(width, height, dpi)
                    mirrorWidth = width
                    mirrorHeight = height
                    mirrorDpi = dpi
                }
                existing.surface = surface
            } else {
                mirrorDisplay = mp.createVirtualDisplay(
                    "CarClockMirror",
                    width,
                    height,
                    dpi,
                    DisplayManager.VIRTUAL_DISPLAY_FLAG_AUTO_MIRROR,
                    surface,
                    null,
                    main,
                )
                mirrorWidth = width
                mirrorHeight = height
                mirrorDpi = dpi
            }
            mirroring = true
            true
        } catch (e: Exception) {
            AppLog.e("Failed to start screen mirroring", e)
            mirroring = false
            false
        }
    }

    /** Detaches the mirror [VirtualDisplay] from the encoder surface without revoking [MediaProjection]. */
    @Synchronized
    fun detachSurface() {
        mirroring = false
        runCatching { mirrorDisplay?.surface = null }
    }

    /** Stops and releases the [MediaProjection] and its [VirtualDisplay]. */
    @Synchronized
    fun release() {
        releaseInternal(stopProjection = true)
    }

    private fun releaseInternal(stopProjection: Boolean) {
        mirroring = false
        runCatching { mirrorDisplay?.surface = null }
        runCatching { mirrorDisplay?.release() }
        mirrorDisplay = null
        mirrorWidth = 0
        mirrorHeight = 0
        mirrorDpi = 0

        val mp = projection
        val cb = callback
        projection = null
        callback = null
        onRevokedListener = null

        if (mp != null && cb != null) {
            runCatching { mp.unregisterCallback(cb) }
        }
        if (stopProjection && mp != null) {
            runCatching { mp.stop() }
        }
    }
}
