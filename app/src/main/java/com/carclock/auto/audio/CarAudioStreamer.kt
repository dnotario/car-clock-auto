package com.carclock.auto.audio

import android.annotation.SuppressLint
import android.media.AudioAttributes
import android.media.AudioFormat
import android.media.AudioPlaybackCaptureConfiguration
import android.media.AudioRecord
import android.media.projection.MediaProjection
import android.os.Build
import android.os.Process
import android.os.SystemClock
import com.carclock.auto.AppLog
import net.prototux.aare.aap.channels.AudioChannel
import kotlin.math.abs
import kotlin.math.ceil

/** Source of 16-bit signed little-endian PCM frames captured from the phone. */
interface PcmSource {
    fun start(): Boolean
    fun read(buf: ByteArray, offset: Int, length: Int): Int
    fun release()
    val failureReason: String? get() = null
}

/** Destination AAP audio sink abstraction (backed by [AudioChannel] in production, fakes in tests). */
interface CarAudioSink {
    val sampleRate: Int
    val channelCount: Int
    val started: Boolean
    val hasRoom: Boolean
    fun startPlayback()
    fun stopPlayback()
    fun sendPcm(buf: ByteArray, offset: Int, length: Int, timestampUs: Long): Boolean
}

/** Adapts `:aap`'s [AudioChannel] to [CarAudioSink]. */
class AudioChannelSink(
    private val channel: AudioChannel,
    override val sampleRate: Int,
    override val channelCount: Int,
) : CarAudioSink {
    override val started: Boolean get() = channel.started
    override val hasRoom: Boolean get() = channel.hasRoom
    override fun startPlayback() = channel.startPlayback()
    override fun stopPlayback() = channel.stopPlayback()
    override fun sendPcm(buf: ByteArray, offset: Int, length: Int, timestampUs: Long): Boolean =
        channel.sendPcm(buf, offset, length, timestampUs)
}

/**
 * Android 10+ (API 29+) playback capture source backed by [AudioPlaybackCaptureConfiguration].
 * Captures media, podcast, speech, and embedded WebView audio from apps that permit playback capture.
 */
class PlaybackCapturePcmSource(
    private val projection: MediaProjection,
    private val sampleRate: Int,
    private val channelCount: Int,
) : PcmSource {

    private var record: AudioRecord? = null
    override var failureReason: String? = null
        private set

    @SuppressLint("MissingPermission")
    override fun start(): Boolean {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.Q) {
            failureReason = "Requires Android 10+"
            return false
        }
        val captureConfigBuilder = AudioPlaybackCaptureConfiguration.Builder(projection)
        for (usage in ALLOWED_CAPTURE_USAGES) {
            captureConfigBuilder.addMatchingUsage(usage)
        }
        val captureConfig = captureConfigBuilder.build()

        val channelMask = if (channelCount == 2) {
            AudioFormat.CHANNEL_IN_STEREO
        } else {
            AudioFormat.CHANNEL_IN_MONO
        }
        val format = AudioFormat.Builder()
            .setEncoding(AudioFormat.ENCODING_PCM_16BIT)
            .setSampleRate(sampleRate)
            .setChannelMask(channelMask)
            .build()

        val minBuf = AudioRecord.getMinBufferSize(sampleRate, channelMask, AudioFormat.ENCODING_PCM_16BIT)
        val bufferSize = maxOf(CarAudioStreamer.chunkBytes(sampleRate, channelCount) * 4, minBuf)

        record = runCatching {
            AudioRecord.Builder()
                .setAudioFormat(format)
                .setAudioPlaybackCaptureConfig(captureConfig)
                .setBufferSizeInBytes(bufferSize)
                .build()
                .also { it.startRecording() }
        }.onFailure { e ->
            failureReason = e.message ?: e.javaClass.simpleName
            AppLog.w("Playback capture failed to start: $failureReason", e)
        }.getOrNull()

        return record != null
    }

    override fun read(buf: ByteArray, offset: Int, length: Int): Int =
        record?.read(buf, offset, length) ?: -1

    override fun release() {
        record?.let {
            runCatching { it.stop() }
            runCatching { it.release() }
        }
        record = null
    }

    companion object {
        /**
         * Strictly the three usages permitted by Android 10–16's third-party `AudioPlaybackCapture`
         * policy (adding privacy-restricted usages like `USAGE_ASSISTANT` or `USAGE_ASSISTANCE_*`
         * violates Android's capture contract and can fail `AudioRecord` registration).
         */
        val ALLOWED_CAPTURE_USAGES: IntArray = intArrayOf(
            AudioAttributes.USAGE_MEDIA,
            AudioAttributes.USAGE_GAME,
            AudioAttributes.USAGE_UNKNOWN,
        )
    }
}

/**
 * Streams captured 16-bit PCM audio from a [PcmSource] over an AAP [CarAudioSink]:
 *
 * - Waits quietly during silence so the car head unit keeps its own native audio source active.
 * - On sound onset (or explicit [nudgeFocus] when the user taps Play/Next/Prev), requests AAP
 *   `AUDIO_FOCUS_GAIN`, buffers up to [MAX_QUEUED_MS] while waiting for the car's focus grant,
 *   primes [PRIME_MS] to absorb capture jitter, and sends Android Auto's standard PCM chunk size
 *   with the 10-byte framing headroom required by [AudioChannel.sendPcm].
 * - Reports live capture activity via [onAudibleChanged] ONLY once non-silent PCM is confirmed
 *   actively streaming to the car (`sink.started && focus.mediaGranted`) so [PhoneAudioMuter]
 *   never silences the phone before the car actually takes audio output.
 * - Closes the AAP stream and releases audio focus after [silenceMs] of silence, or closes cleanly
 *   when the car revokes audio focus mid-stream.
 */
class CarAudioStreamer(
    private val source: PcmSource,
    private val sink: CarAudioSink,
    private val focus: CarAudioFocus,
    private val silenceMs: Long = DEFAULT_SILENCE_MS,
    private val onStatus: (String) -> Unit = {},
    private val onAudibleChanged: (Boolean) -> Unit = {},
    private val onEndedUnexpectedly: (String) -> Unit = {},
    private val clockMs: () -> Long = SystemClock::elapsedRealtime,
    private val clockNanos: () -> Long = SystemClock::elapsedRealtimeNanos,
    private val setThreadPriority: () -> Unit = {
        runCatching { Process.setThreadPriority(Process.THREAD_PRIORITY_URGENT_AUDIO) }
    },
) {
    @Volatile
    private var running = false
    @Volatile
    private var playing = false
    @Volatile
    private var stoppedAtMs = 0L
    @Volatile
    private var underflowUntilMs = 0L
    @Volatile
    var lastAudibleAtMs: Long = 0L
        private set
    @Volatile
    var isAudible: Boolean = false
        private set
    @Volatile
    var chunksSent: Long = 0L
        private set

    private var worker: Thread? = null

    private val chunkSize = chunkBytes(sink.sampleRate, sink.channelCount)
    private val chunkMs = 1000.0 * chunkSize / (2.0 * sink.channelCount) / sink.sampleRate
    private val maxQueuedChunks = chunksFor(MAX_QUEUED_MS)
    private val primeChunks = chunksFor(PRIME_MS)
    private val liveBacklogChunks = chunksFor(LIVE_BACKLOG_MS)
    private val underflowBacklogChunks = chunksFor(UNDERFLOW_BACKLOG_MS)

    private fun chunksFor(ms: Int): Int = maxOf(1, ceil(ms / chunkMs).toInt())

    fun start() {
        if (running) return
        running = true
        worker = Thread(::runLoop, "carclock-audio-out").apply {
            isDaemon = true
            start()
        }
    }

    /**
     * Proactively asks the head unit for media audio focus (e.g. when the user taps Play/Next/Prev
     * or starts a track in the Media tab), ensuring a prior focus loss never leaves playback wedged.
     */
    fun nudgeFocus(forceRearm: Boolean = true) {
        if (!running) return
        if (!focus.mediaGranted) {
            focus.requestMedia(playing = true, forceRearm = forceRearm)
        }
    }

    /** Called on the AAP reader thread if the head unit reports an audio underflow. */
    fun onUnderflow() {
        val now = clockMs()
        if (!playing || now - stoppedAtMs < IGNORE_UNDERFLOW_AFTER_STOP_MS) return
        underflowUntilMs = now + UNDERFLOW_HOLD_MS
    }

    fun stop() {
        running = false
        worker?.join(600)
        worker = null
    }

    private fun runLoop() {
        setThreadPriority()
        if (!source.start()) {
            val wanted = running
            running = false
            source.release()
            if (wanted) {
                val reason = source.failureReason ?: "Audio capture refused"
                onStatus("Audio unavailable: $reason")
                onEndedUnexpectedly(reason)
            }
            return
        }

        val formatLabel = "${sink.sampleRate / 1000} kHz ${if (sink.channelCount == 2) "stereo" else "mono"}"
        onStatus("Ready ($formatLabel — waiting for audio)")

        val buf = ByteArray(PCM_HEADROOM_BYTES + chunkSize)
        val queued = ArrayDeque<Pair<ByteArray, Long>>()
        var streamStartUs = clockNanos() / 1_000L
        val framesPerChunk = chunkSize / (2 * sink.channelCount)

        var framesSent = 0L
        var lastSoundMs = 0L
        var priming = true
        var died = false
        var lastReportedStatus = ""
        var reportedAudible = false

        fun reportStatus(status: String) {
            if (status != lastReportedStatus) {
                lastReportedStatus = status
                onStatus(status)
            }
        }

        fun setAudible(nowAudible: Boolean) {
            isAudible = nowAudible
            if (nowAudible != reportedAudible) {
                reportedAudible = nowAudible
                onAudibleChanged(nowAudible)
            }
        }

        fun enqueue(tsUs: Long) {
            queued.addLast(buf.copyOf() to tsUs)
            while (queued.size > maxQueuedChunks) queued.removeFirst()
        }

        fun sendChunk(chunk: ByteArray, tsUs: Long) {
            if (sink.sendPcm(chunk, PCM_HEADROOM_BYTES, chunkSize, tsUs)) {
                chunksSent++
            }
        }

        try {
            while (running) {
                var got = 0
                while (got < chunkSize && running) {
                    val n = source.read(buf, PCM_HEADROOM_BYTES + got, chunkSize - got)
                    if (n < 0) {
                        died = running
                        running = false
                        break
                    }
                    if (n == 0) {
                        Thread.sleep(2)
                        continue
                    }
                    got += n
                }
                if (got < chunkSize) continue

                val now = clockMs()
                val silent = isSilentPcm16(buf, PCM_HEADROOM_BYTES, chunkSize)
                if (!silent) {
                    lastSoundMs = now
                    lastAudibleAtMs = now
                    if (sink.started && focus.mediaGranted) {
                        setAudible(true)
                    }
                } else if (reportedAudible && now - lastSoundMs > AUDIBLE_DROP_MS) {
                    setAudible(false)
                }

                val tsUs = streamStartUs + framesSent * 1_000_000L / sink.sampleRate
                framesSent += framesPerChunk

                if (!playing && !silent) {
                    streamStartUs = clockNanos() / 1_000L
                    framesSent = 0L
                    focus.requestMedia(playing = true)
                    playing = true
                    reportStatus("Requesting car audio focus…")
                } else if (playing && now - lastSoundMs > silenceMs) {
                    if (sink.started) sink.stopPlayback()
                    focus.requestMedia(false)
                    playing = false
                    stoppedAtMs = now
                    queued.clear()
                    setAudible(false)
                    reportStatus("Ready ($formatLabel — waiting for audio)")
                }

                if (!playing) continue

                if (!sink.started) {
                    if (!focus.mediaGranted) {
                        enqueue(tsUs)
                        continue
                    }
                    sink.startPlayback()
                    if (!sink.started) {
                        enqueue(tsUs)
                        continue
                    }
                    // Rebase timestamps cleanly for the newly started AAP audio session
                    streamStartUs = clockNanos() / 1_000L
                    framesSent = 0L
                    while (queued.size > liveBacklogChunks) queued.removeFirst()
                    priming = true
                    if (!silent) setAudible(true)
                    reportStatus("Streaming to car speakers ($formatLabel)")
                } else if (!focus.mediaGranted) {
                    sink.stopPlayback()
                    stoppedAtMs = now
                    queued.clear()
                    setAudible(false)
                    reportStatus("Paused (car holds audio focus)")
                    continue
                }

                val freshTsUs = streamStartUs + framesSent * 1_000_000L / sink.sampleRate
                if (priming) {
                    enqueue(freshTsUs)
                    if (queued.size < primeChunks) continue
                    priming = false
                    while (queued.isNotEmpty() && sink.hasRoom) {
                        val (chunk, ts) = queued.removeFirst()
                        sendChunk(chunk, ts)
                    }
                    continue
                }

                if (queued.isEmpty() && sink.hasRoom) {
                    sendChunk(buf.copyOf(), freshTsUs)
                    continue
                }

                enqueue(freshTsUs)
                while (queued.isNotEmpty() && sink.hasRoom) {
                    val (chunk, ts) = queued.removeFirst()
                    sendChunk(chunk, ts)
                }

                val maxBacklog = if (now < underflowUntilMs) underflowBacklogChunks else liveBacklogChunks
                while (queued.size > maxBacklog) {
                    val (chunk, ts) = queued.removeFirst()
                    sendChunk(chunk, ts)
                }
            }
        } catch (e: Exception) {
            AppLog.w("Car audio streamer stopped: ${e.message}", e)
        } finally {
            if (playing) {
                runCatching { if (sink.started) sink.stopPlayback() }
                focus.requestMedia(false)
                stoppedAtMs = clockMs()
            }
            playing = false
            setAudible(false)
            queued.clear()
            source.release()
            if (died) {
                onStatus("Audio capture stopped")
                onEndedUnexpectedly("capture stream ended")
            }
        }
    }

    companion object {
        const val PCM_HEADROOM_BYTES = 10
        const val DEFAULT_SILENCE_MS = 3_000L
        private const val AUDIBLE_DROP_MS = 900L
        private const val MAX_QUEUED_MS = 1_000
        private const val LIVE_BACKLOG_MS = 240
        private const val UNDERFLOW_BACKLOG_MS = 500
        private const val UNDERFLOW_HOLD_MS = 30_000L
        private const val PRIME_MS = 160
        private const val IGNORE_UNDERFLOW_AFTER_STOP_MS = 1_000L
        private const val SILENCE_THRESHOLD = 8

        /**
         * Official Android Auto PCM frame size: 2048 frames at 44.1/48 kHz (8192 bytes stereo),
         * 1024 frames otherwise.
         */
        fun chunkBytes(sampleRate: Int, channelCount: Int): Int =
            (if (sampleRate == 44_100 || sampleRate == 48_000) 2048 else 1024) * channelCount * 2

        /** Returns true if a 16-bit signed LE PCM buffer contains only digital silence / noise floor. */
        fun isSilentPcm16(buf: ByteArray, offset: Int, length: Int): Boolean {
            var i = offset
            val end = offset + length - 1
            while (i < end) {
                val sample = ((buf[i].toInt() and 0xFF) or (buf[i + 1].toInt() shl 8)).toShort().toInt()
                if (abs(sample) > SILENCE_THRESHOLD) return false
                i += 8 // inspect every 4th 16-bit sample
            }
            return true
        }
    }
}
