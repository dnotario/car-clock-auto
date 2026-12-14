package com.carclock.auto.audio

import android.media.projection.MediaProjection
import android.os.Handler
import android.os.Looper
import com.carclock.auto.AppLog

/**
 * Holds a user-authorized [MediaProjection] exclusively for Android 10+
 * `AudioPlaybackCaptureConfiguration` car speaker audio streaming.
 */
class AudioProjectionHolder {

    private val main = Handler(Looper.getMainLooper())
    private var projection: MediaProjection? = null
    private var callback: MediaProjection.Callback? = null
    private var onRevokedListener: (() -> Unit)? = null

    val isAuthorized: Boolean
        @Synchronized get() = projection != null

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
                synchronized(this@AudioProjectionHolder) {
                    if (projection !== mp) return
                    listener = onRevokedListener
                    releaseInternal(stopProjection = false)
                }
                main.post { listener?.invoke() }
            }
        }
        callback = cb
        mp.registerCallback(cb, main)
        AppLog.i("Media capture authorized for car speaker audio streaming")
    }

    /** Stops and releases the held [MediaProjection]. */
    @Synchronized
    fun release() {
        releaseInternal(stopProjection = true)
    }

    private fun releaseInternal(stopProjection: Boolean) {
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
