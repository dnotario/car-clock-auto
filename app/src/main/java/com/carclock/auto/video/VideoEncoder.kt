package com.carclock.auto.video

import android.media.MediaCodec
import android.media.MediaCodecInfo
import android.media.MediaCodecList
import android.media.MediaFormat
import android.os.Build
import android.os.Bundle
import android.os.Handler
import android.os.HandlerThread
import android.os.Process
import android.os.SystemClock
import android.view.Surface
import com.carclock.auto.AppLog

/**
 * Hardware H.264 encoder fed by a Surface (backed by our VirtualDisplay).
 *
 * Outputs Annex-B H.264 access units in pooled arrays with [headroom] free leading bytes so
 * `:aap`'s [net.prototux.aare.aap.channels.VideoChannel] can prepend the AAP media header in place.
 */
class VideoEncoder(
    val width: Int,
    val height: Int,
    val fps: Int,
    val bitrate: Int = defaultBitrate(width, height, fps),
    private val headroom: Int = 10,
    private val sink: Sink,
) {
    interface Sink {
        fun onCodecConfig(data: ByteArray, offset: Int, length: Int)
        fun onFrame(data: ByteArray, offset: Int, length: Int, ptsUs: Long, keyFrame: Boolean)
        fun onError(e: Exception)
    }

    private var codec: MediaCodec? = null
    private var thread: HandlerThread? = null
    lateinit var inputSurface: Surface
        private set

    private val pool = ArrayDeque<ByteArray>()

    fun start() {
        val t = HandlerThread("carclock-video-enc", Process.THREAD_PRIORITY_URGENT_DISPLAY).also { it.start() }
        thread = t

        fun buildFormat(dropped: Set<String>) = MediaFormat.createVideoFormat(MIME, width, height).apply {
            fun setInt(key: String, value: Int) {
                if (key !in dropped) setInteger(key, value)
            }
            setInteger(MediaFormat.KEY_COLOR_FORMAT, MediaCodecInfo.CodecCapabilities.COLOR_FormatSurface)
            setInteger(MediaFormat.KEY_BIT_RATE, bitrate)
            setInteger(MediaFormat.KEY_FRAME_RATE, fps)
            setInteger(MediaFormat.KEY_I_FRAME_INTERVAL, 2)
            setInt(MediaFormat.KEY_PROFILE, MediaCodecInfo.CodecProfileLevel.AVCProfileBaseline)
            setInt(MediaFormat.KEY_LEVEL, h264LevelFor(width, height, fps))
            setInt(MediaFormat.KEY_BITRATE_MODE, MediaCodecInfo.EncoderCapabilities.BITRATE_MODE_VBR)
            if (MediaFormat.KEY_REPEAT_PREVIOUS_FRAME_AFTER !in dropped) {
                setLong(MediaFormat.KEY_REPEAT_PREVIOUS_FRAME_AFTER, 1_000_000L / 5)
            }
            setInt(MediaFormat.KEY_PRIORITY, 0)
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) setInt(MediaFormat.KEY_LATENCY, 1)
            setInt(MediaFormat.KEY_MAX_B_FRAMES, 0)
            setInt(MediaFormat.KEY_PREPEND_HEADER_TO_SYNC_FRAMES, 1)
        }

        var c: MediaCodec? = null
        var surface: Surface? = null
        try {
            var format = buildFormat(emptySet())
            val name = MediaCodecList(MediaCodecList.REGULAR_CODECS).findEncoderForFormat(format)
            c = if (name != null) MediaCodec.createByCodecName(name) else MediaCodec.createEncoderByType(MIME)

            val fallbacks = listOf(
                emptyList(),
                listOf(MediaFormat.KEY_PREPEND_HEADER_TO_SYNC_FRAMES),
                listOf(MediaFormat.KEY_LATENCY, MediaFormat.KEY_PRIORITY, MediaFormat.KEY_MAX_B_FRAMES),
                listOf(MediaFormat.KEY_PROFILE, MediaFormat.KEY_LEVEL, MediaFormat.KEY_BITRATE_MODE),
                listOf(MediaFormat.KEY_REPEAT_PREVIOUS_FRAME_AFTER),
            )
            var configured = false
            var lastError: Exception? = null
            val dropped = HashSet<String>()
            for (drop in fallbacks) {
                dropped += drop
                format = buildFormat(dropped)
                try {
                    c.setCallback(Callback(), Handler(t.looper))
                    c.configure(format, null, null, MediaCodec.CONFIGURE_FLAG_ENCODE)
                    configured = true
                    break
                } catch (e: Exception) {
                    lastError = e
                    AppLog.w("Video encoder ${c.name} rejected format, trying fallback: ${e.message}")
                    runCatching { c.reset() }
                }
            }
            if (!configured) {
                throw IllegalStateException("No usable H.264 encoder config for ${width}x$height@$fps", lastError)
            }
            surface = c.createInputSurface()
            c.start()
            inputSurface = surface
            codec = c
            AppLog.i("Video encoder started: ${c.name} ${width}x$height@$fps (${bitrate / 1000} kb/s)")
        } catch (e: Throwable) {
            surface?.let { runCatching { it.release() } }
            c?.let { runCatching { it.release() } }
            t.quitSafely()
            thread = null
            throw e
        }
    }

    fun requestKeyFrame() {
        runCatching {
            codec?.setParameters(Bundle().apply { putInt(MediaCodec.PARAMETER_KEY_REQUEST_SYNC_FRAME, 0) })
        }
    }

    fun setSuspended(suspended: Boolean) {
        runCatching {
            codec?.setParameters(Bundle().apply { putInt(MediaCodec.PARAMETER_KEY_SUSPEND, if (suspended) 1 else 0) })
        }
        if (!suspended) requestKeyFrame()
    }

    fun recycle(buffer: ByteArray) {
        synchronized(pool) {
            if (pool.size < 8) pool.addLast(buffer)
        }
    }

    private fun obtain(size: Int): ByteArray {
        synchronized(pool) {
            val it = pool.iterator()
            while (it.hasNext()) {
                val b = it.next()
                if (b.size >= size) {
                    it.remove()
                    return b
                }
            }
        }
        return ByteArray(((size + 16383) / 16384) * 16384)
    }

    fun stop() {
        val c = codec ?: return
        codec = null
        runCatching { c.stop() }
        runCatching { c.release() }
        runCatching { inputSurface.release() }
        thread?.quitSafely()
        thread = null
    }

    private inner class Callback : MediaCodec.Callback() {
        override fun onInputBufferAvailable(codec: MediaCodec, index: Int) = Unit

        override fun onOutputBufferAvailable(codec: MediaCodec, index: Int, info: MediaCodec.BufferInfo) {
            try {
                val buf = codec.getOutputBuffer(index)
                if (buf != null && info.size > 0) {
                    buf.position(info.offset).limit(info.offset + info.size)
                    if (info.flags and MediaCodec.BUFFER_FLAG_CODEC_CONFIG != 0) {
                        val cfg = ByteArray(info.size)
                        buf.get(cfg)
                        sink.onCodecConfig(cfg, 0, cfg.size)
                    } else {
                        val out = obtain(headroom + info.size)
                        buf.get(out, headroom, info.size)
                        val ptsUs = info.presentationTimeUs + bootClockOffsetUs()
                        val keyFrame = info.flags and MediaCodec.BUFFER_FLAG_KEY_FRAME != 0
                        sink.onFrame(out, headroom, info.size, ptsUs, keyFrame)
                    }
                }
                codec.releaseOutputBuffer(index, false)
            } catch (_: IllegalStateException) {
                // Encoder stopped while callback was in flight.
            }
        }

        override fun onError(codec: MediaCodec, e: MediaCodec.CodecException) {
            AppLog.e("Video encoder error", e)
            sink.onError(e)
        }

        override fun onOutputFormatChanged(codec: MediaCodec, format: MediaFormat) {
            AppLog.d("Video encoder output format: $format")
        }
    }

    companion object {
        private const val MIME = MediaFormat.MIMETYPE_VIDEO_AVC

        private fun bootClockOffsetUs(): Long =
            SystemClock.elapsedRealtimeNanos() / 1_000 - System.nanoTime() / 1_000

        fun defaultBitrate(w: Int, h: Int, fps: Int): Int {
            val short = minOf(w, h)
            val max = when {
                short <= 480 -> 4_000_000
                short <= 720 -> 6_000_000
                else -> 8_000_000
            }
            return (w * h * fps * 0.12).toInt().coerceIn(2_000_000, max)
        }

        private fun h264LevelFor(w: Int, h: Int, fps: Int): Int {
            val frameMbs = ((w + 15) / 16) * ((h + 15) / 16)
            val mbps = frameMbs * fps
            return when {
                frameMbs > 8_704 -> MediaCodecInfo.CodecProfileLevel.AVCLevel51
                mbps <= 108_000 -> MediaCodecInfo.CodecProfileLevel.AVCLevel31
                mbps <= 216_000 -> MediaCodecInfo.CodecProfileLevel.AVCLevel32
                mbps <= 245_760 -> MediaCodecInfo.CodecProfileLevel.AVCLevel4
                else -> MediaCodecInfo.CodecProfileLevel.AVCLevel42
            }
        }
    }
}
