package com.carclock.auto.car

import aap_protobuf.service.ServiceOuterClass.Service
import aap_protobuf.service.control.message.AudioFocusNotificationOuterClass.AudioFocusNotification
import aap_protobuf.service.control.message.AudioFocusStateTypeOuterClass.AudioFocusStateType
import aap_protobuf.service.control.message.ServiceDiscoveryResponseOuterClass.ServiceDiscoveryResponse
import aap_protobuf.service.inputsource.message.InputReportOuterClass.InputReport
import aap_protobuf.service.media.shared.message.AudioConfigurationOuterClass.AudioConfiguration
import aap_protobuf.service.media.shared.message.MediaCodecTypeOuterClass.MediaCodecType
import aap_protobuf.service.media.shared.message.UiConfigOuterClass.UiConfig
import aap_protobuf.service.media.sink.message.AudioStreamTypeOuterClass.AudioStreamType
import aap_protobuf.service.media.sink.message.VideoCodecResolutionTypeOuterClass.VideoCodecResolutionType
import aap_protobuf.service.media.sink.message.VideoConfigurationOuterClass.VideoConfiguration
import aap_protobuf.service.media.sink.message.VideoFrameRateTypeOuterClass.VideoFrameRateType
import aap_protobuf.service.mediaplayback.message.MediaPlaybackMetadataOuterClass.MediaPlaybackMetadata
import aap_protobuf.service.mediaplayback.message.MediaPlaybackStatusOuterClass.MediaPlaybackStatus
import aap_protobuf.service.sensorsource.message.SensorBatchOuterClass.SensorBatch
import android.Manifest
import android.content.Context
import android.content.pm.PackageManager
import android.media.AudioAttributes
import android.media.AudioFormat
import android.media.AudioTrack
import android.os.Build
import android.os.Handler
import android.os.Looper
import android.os.SystemClock
import android.view.KeyEvent
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.runtime.mutableStateOf
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalDensity
import androidx.core.content.ContextCompat
import com.carclock.auto.AppLog
import com.carclock.auto.audio.AudioChannelSink
import com.carclock.auto.audio.AudioProjectionHolder
import com.carclock.auto.audio.CarAudioFocus
import com.carclock.auto.audio.CarAudioOutputMode
import com.carclock.auto.audio.CarAudioRoutingPrefs
import com.carclock.auto.audio.CarAudioStreamer
import com.carclock.auto.audio.CarBluetoothMediaManager
import com.carclock.auto.audio.PhoneAudioMuter
import com.carclock.auto.audio.PlaybackCapturePcmSource
import com.carclock.auto.audio.SubmixSocketPcmSource
import com.carclock.auto.audio.adb.WirelessAdbAudioManager
import com.carclock.auto.media.CarMediaHub
import com.carclock.auto.nav.CarGpsFix
import com.carclock.auto.nav.CarNavHub
import com.carclock.auto.service.ProjectionService
import com.carclock.auto.speech.CarMicBridge
import com.carclock.auto.speech.CarVoiceAssistant
import com.carclock.auto.speech.WavEncoder
import com.carclock.auto.ui.ClockCarScreen
import com.carclock.auto.video.ProjectionDisplay
import com.carclock.auto.video.VideoEncoder
import net.prototux.aare.aap.AapSession
import net.prototux.aare.aap.PhoneDescription
import net.prototux.aare.aap.PhoneIdentity
import net.prototux.aare.aap.ServiceChannel
import net.prototux.aare.aap.SessionOptions
import net.prototux.aare.aap.Transport
import net.prototux.aare.aap.channels.AudioChannel
import net.prototux.aare.aap.channels.BluetoothChannel
import net.prototux.aare.aap.channels.InputChannel
import net.prototux.aare.aap.channels.MediaPlaybackChannel
import net.prototux.aare.aap.channels.MicrophoneChannel
import net.prototux.aare.aap.channels.SensorChannel
import net.prototux.aare.aap.channels.VideoChannel
import java.util.Locale
import kotlin.math.PI
import kotlin.math.roundToInt
import kotlin.math.sin

/**
 * One Android Auto Projection (AAP) session wired to the full-screen Cielo spatial car UI
 * (Drive3D 3D Maps, Media Hub, SMS/WhatsApp Gemini Nano Messaging, and Cielo Settings).
 *
 * Manages:
 * - Video projection (`VideoChannel` + `ProjectionDisplay` + `VideoEncoder`),
 * - Media audio streaming (`AudioChannel` + `CarAudioStreamer` + `CarAudioFocus` + capture-safe `PhoneAudioMuter`),
 * - Capture-gated Car Bluetooth A2DP switching (only stops BT A2DP while USB audio capture is
 *   actually active and unblocked; automatically restores Car BT for DRM/AAudio apps like Spotify),
 * - Head-unit playback status/metadata (`MediaPlaybackChannel`) synced with `CarMediaHub`,
 * - Head-unit GPS (`SENSOR_LOCATION`) + driving status / night mode / speed / gear telemetry,
 * - Car microphone bridging (`MicrophoneChannel` → `CarMicBridge`),
 * - Touchscreen, Back, rotary/D-pad, and steering-wheel media keys across all input services.
 */
class CarClockSession(
    private val context: Context,
    private val transport: Transport,
    identity: PhoneIdentity,
    private val audioProjection: AudioProjectionHolder,
    private val listener: Listener,
) : AapSession.Callbacks {

    interface Listener {
        fun onStatus(status: String)
        fun onUiStateChanged(state: CarUiState)
        fun onAudioStatusChanged(status: String) {}
        fun onEnded(reason: String, error: Throwable?)
    }

    private val main = Handler(Looper.getMainLooper())
    private val uiState = mutableStateOf(CarUiState())
    private val projectionLayout = mutableStateOf<ProjectionLayout?>(null)

    private val aap = AapSession(
        transport = transport,
        identity = identity,
        phone = PhoneDescription(
            deviceName = deviceName(),
            label = "CarClock Auto",
        ),
        callbacks = this,
        log = AppLog,
        options = SessionOptions(
            sendPings = false,
            pins = null,
            clockNanos = SystemClock::elapsedRealtimeNanos,
        ),
    )

    private val audioFocus = CarAudioFocus(
        sendRequest = { type, priority -> aap.requestAudioFocus(type, priority) },
        scheduler = object : CarAudioFocus.Scheduler {
            override fun postDelayed(delayMs: Long, task: Runnable) {
                main.postDelayed(task, delayMs)
            }

            override fun cancel(task: Runnable) {
                main.removeCallbacks(task)
            }
        },
        clockMs = SystemClock::elapsedRealtime,
        onLog = AppLog::i,
    )
    private val phoneMuter = PhoneAudioMuter(
        context = context,
        isMediaActivelyPlaying = { CarMediaHub.nowPlaying.value?.isPlaying == true },
    )
    private val carBluetoothMedia = CarBluetoothMediaManager(
        context = context,
        onA2dpRouteChanged = {
            main.post {
                if (!closed) phoneMuter.refreshPolicy()
            }
        },
    )

    private var video: VideoChannel? = null
    private var videoConfig: VideoConfiguration? = null
    private var mediaAudio: AudioChannel? = null
    private var mediaAudioConfig: AudioConfiguration? = null
    private var playbackChannel: MediaPlaybackChannel? = null
    private var bluetoothChannel: BluetoothChannel? = null
    @Volatile private var carBtAddress: String? = null
    private var microphone: MicrophoneChannel? = null
    private var micProvider: CarMicBridge.CarMicProvider? = null
    @Volatile private var micOpenedCb: ((Boolean) -> Unit)? = null
    @Volatile private var micDataCb: ((ByteArray, Int, Int) -> Unit)? = null
    @Volatile private var lastMicResponseStatus: Int? = null
    @Volatile private var voiceSessionNotified = false
    @Volatile private var micTestRunning = false
    private var audioStreamer: CarAudioStreamer? = null
    private var activeCaptureMode: CarAudioOutputMode? = null
    private var pausedByCar = false
    private var lastSyncedMetaKey: String? = null
    private var lastSyncedPlayState: Boolean? = null
    @Volatile private var firstTouchLogged = false
    @Volatile private var loggedCarGps = false
    @Volatile private var testToneRunning = false
    @Volatile private var offeredVideo: List<VideoConfiguration> = emptyList()
    @Volatile private var touchSize: Pair<Int, Int>? = null
    @Volatile private var encoder: VideoEncoder? = null
    @Volatile private var display: ProjectionDisplay? = null
    @Volatile private var touch: TouchMapper? = null
    @Volatile private var closed = false
    @Volatile private var lastFrameAtMs = 0L

    private val redrawWatchdog = object : Runnable {
        override fun run() {
            if (closed || display == null) return
            if (video?.focused == true && SystemClock.elapsedRealtime() - lastFrameAtMs >= 1_000L) {
                display?.invalidate()
            }
            main.postDelayed(this, 1_000L)
        }
    }

    /**
     * Checks whether an active media player reports `isPlaying == true` while `AudioPlaybackCapture`
     * receives only digital silence (meaning the app opted out via manifest `allowAudioPlaybackCapture="false"`
     * or uses offloaded/AAudio DRM playback like Spotify). Restores phone volume and car Bluetooth A2DP
     * and releases AAP audio focus so audio can route to car Bluetooth instead of phone speakers.
     */
    private val silentMediaCheck = Runnable {
        if (closed) return@Runnable
        if (activeCaptureMode != CarAudioOutputMode.USB_AAP) return@Runnable
        val np = CarMediaHub.nowPlaying.value
        val streamer = audioStreamer
        if (np != null && np.isPlaying && streamer != null) {
            val now = SystemClock.elapsedRealtime()
            val silentLongEnough = !streamer.isAudible &&
                (streamer.lastAudibleAtMs == 0L || now - streamer.lastAudibleAtMs >= SILENT_MEDIA_CHECK_MS)
            if (silentLongEnough) {
                phoneMuter.setCaptureBlockedBySilentMedia(true)
                if (audioFocus.mediaGranted) {
                    audioFocus.requestMedia(false)
                }
                carBluetoothMedia.restoreForBlockedCapture(
                    "${np.appLabel} blocks USB capture — restored car BT media",
                )
                listener.onAudioStatusChanged("${np.appLabel} blocks USB capture — use All Apps (USB) or Bluetooth")
            }
        }
    }

    fun start() {
        CarMediaHub.onUserPlaybackRequested = { onUserMediaPlaybackRequested() }
        CarMediaHub.onNowPlayingUpdated = { snapshot ->
            main.post {
                if (!closed) onMediaNowPlayingChanged(snapshot)
            }
        }
        listener.onStatus("Connecting via ${transport.name}…")
        aap.start()
    }

    fun stop() {
        aap.stop()
    }

    fun onAudioCaptureAuthorizationChanged(authorized: Boolean) {
        main.post {
            if (closed) return@post
            if (!authorized) {
                stopAudioStreamer()
            }
            syncAudioCapture()
        }
    }

    /** Re-evaluates audio capture after the user grants `RECORD_AUDIO` mid-session. */
    fun onAudioPermissionChanged() {
        main.post {
            if (closed) return@post
            syncAudioCapture()
        }
    }

    /** Re-evaluates phone speaker muting after the user toggles the preference in the companion app or Settings. */
    fun onPhoneMutePolicyChanged() {
        main.post {
            if (!closed) phoneMuter.refreshPolicy()
        }
    }

    /** Re-evaluates car Bluetooth A2DP media suppression after preference or permission changes. */
    fun onBluetoothMediaPolicyChanged() {
        main.post {
            if (closed) return@post
            if (CarAudioRoutingPrefs.getOutputMode(context) == CarAudioOutputMode.BLUETOOTH) {
                carBluetoothMedia.onBluetoothModeActive(carBtAddress, uiState.value.headUnitName)
                return@post
            }
            if (audioStreamer != null) {
                carBluetoothMedia.refreshPolicy()
            } else {
                carBluetoothMedia.restoreForBlockedCapture("Car BT media kept active (USB capture off)")
            }
        }
    }

    /** Applies live switches between USB AAP audio streaming and Bluetooth A2DP car audio. */
    fun onAudioOutputModeChanged() {
        main.post {
            if (closed) return@post
            syncAudioCapture()
        }
    }

    /**
     * Plays a brief stereo harmonic chime either over the car's Bluetooth A2DP route (when
     * [CarAudioOutputMode.BLUETOOTH] is active) or directly over the AAP `AudioChannel`
     * (completely bypassing `AudioPlaybackCapture`) so the driver can confirm car speaker output.
     */
    fun playTestTone() {
        if (closed || testToneRunning) return
        if (CarAudioRoutingPrefs.getOutputMode(context) == CarAudioOutputMode.BLUETOOTH) {
            playBluetoothTestTone()
            return
        }
        val ch = mediaAudio
        val cfg = mediaAudioConfig
        if (ch == null || cfg == null || !ch.opened || !ch.ready) {
            listener.onAudioStatusChanged("Car audio channel not ready for test tone")
            return
        }
        testToneRunning = true
        val sampleRate = if (cfg.samplingRate > 0) cfg.samplingRate else 48_000
        val channels = if (cfg.numberOfChannels in 1..2) cfg.numberOfChannels else 2
        val chunkSize = CarAudioStreamer.chunkBytes(sampleRate, channels)
        val framesPerChunk = chunkSize / (2 * channels)
        val totalChunks = maxOf(12, ((sampleRate * 0.65) / framesPerChunk).toInt())

        Thread({
            try {
                AppLog.i("Playing direct AAP car speaker test chime (${sampleRate} Hz, ${channels}ch)")
                main.post {
                    if (!closed) listener.onAudioStatusChanged("Testing car speakers (chime)…")
                }
                audioFocus.requestMedia(playing = true, forceRearm = !audioFocus.mediaGranted)
                val deadline = SystemClock.elapsedRealtime() + 2_000L
                while (!closed && !audioFocus.mediaGranted && SystemClock.elapsedRealtime() < deadline) {
                    Thread.sleep(25L)
                }
                if (closed) return@Thread
                if (!audioFocus.mediaGranted) {
                    AppLog.w("Car speaker test chime: head unit did not grant audio focus (${audioFocus.lastState})")
                    main.post {
                        if (!closed) listener.onAudioStatusChanged("Car refused audio focus (${audioFocus.lastState.name.removePrefix("AUDIO_FOCUS_STATE_")})")
                    }
                    return@Thread
                }
                val alreadyStarted = ch.started
                if (!alreadyStarted) {
                    ch.startPlayback()
                }
                val startUs = SystemClock.elapsedRealtimeNanos() / 1_000L
                var frameCursor = 0L
                var sentCount = 0
                val totalFrames = totalChunks.toLong() * framesPerChunk
                for (c in 0 until totalChunks) {
                    if (closed) break
                    val buf = ByteArray(CarAudioStreamer.PCM_HEADROOM_BYTES + chunkSize)
                    var pos = CarAudioStreamer.PCM_HEADROOM_BYTES
                    val freq = if (c < totalChunks / 2) 523.25 else 659.25 // C5 -> E5 chime
                    for (f in 0 until framesPerChunk) {
                        val globalF = frameCursor + f
                        val env = minOf(1.0, globalF / (sampleRate * 0.02), (totalFrames - globalF) / (sampleRate * 0.05))
                            .coerceAtLeast(0.0)
                        val sample = (sin(2.0 * PI * freq * globalF / sampleRate) * 14_000.0 * env).toInt().toShort()
                        val lo = (sample.toInt() and 0xFF).toByte()
                        val hi = ((sample.toInt() ushr 8) and 0xFF).toByte()
                        for (chIdx in 0 until channels) {
                            buf[pos++] = lo
                            buf[pos++] = hi
                        }
                    }
                    val tsUs = startUs + frameCursor * 1_000_000L / sampleRate
                    frameCursor += framesPerChunk
                    if (ch.sendPcm(buf, CarAudioStreamer.PCM_HEADROOM_BYTES, chunkSize, tsUs)) {
                        sentCount++
                    }
                    Thread.sleep(maxOf(10L, (framesPerChunk * 1000L / sampleRate) - 2L))
                }
                if (!alreadyStarted && audioStreamer == null) {
                    Thread.sleep(150L)
                    ch.stopPlayback()
                    audioFocus.requestMedia(false)
                }
                AppLog.i("Car speaker test chime finished (sent $sentCount/$totalChunks chunks, acks=${ch.streamAcks})")
                main.post {
                    if (!closed) {
                        val msg = if (sentCount > 0) {
                            "Test chime sent to car ($sentCount chunks, ${ch.streamAcks} acks)"
                        } else {
                            "Car audio window full — chime dropped"
                        }
                        listener.onAudioStatusChanged(msg)
                    }
                }
            } catch (e: Exception) {
                AppLog.w("Car speaker test chime failed: ${e.message}", e)
            } finally {
                testToneRunning = false
            }
        }, "carclock-audio-test").apply {
            isDaemon = true
            start()
        }
    }

    /**
     * Plays a brief harmonic C5 → E5 chime through standard Android `USAGE_MEDIA` (`AudioTrack`)
     * so it routes directly over the phone's active Bluetooth A2DP connection to the car speakers
     * without touching AAP USB audio focus.
     */
    private fun playBluetoothTestTone() {
        testToneRunning = true
        Thread({
            var track: AudioTrack? = null
            try {
                AppLog.i("Playing Bluetooth A2DP test chime via Android USAGE_MEDIA")
                main.post {
                    if (!closed) listener.onAudioStatusChanged("Testing Bluetooth audio (chime)…")
                }
                val sampleRate = 48_000
                val totalFrames = (sampleRate * 0.65).toInt()
                val pcm = ShortArray(totalFrames * 2)
                for (f in 0 until totalFrames) {
                    val freq = if (f < totalFrames / 2) 523.25 else 659.25
                    val env = minOf(1.0, f / (sampleRate * 0.02), (totalFrames - f) / (sampleRate * 0.05))
                        .coerceAtLeast(0.0)
                    val sample = (sin(2.0 * PI * freq * f / sampleRate) * 14_000.0 * env).toInt().toShort()
                    pcm[f * 2] = sample
                    pcm[f * 2 + 1] = sample
                }
                val attrs = AudioAttributes.Builder()
                    .setUsage(AudioAttributes.USAGE_MEDIA)
                    .setContentType(AudioAttributes.CONTENT_TYPE_MUSIC)
                    .build()
                val fmt = AudioFormat.Builder()
                    .setEncoding(AudioFormat.ENCODING_PCM_16BIT)
                    .setSampleRate(sampleRate)
                    .setChannelMask(AudioFormat.CHANNEL_OUT_STEREO)
                    .build()
                val minBuf = AudioTrack.getMinBufferSize(
                    sampleRate,
                    AudioFormat.CHANNEL_OUT_STEREO,
                    AudioFormat.ENCODING_PCM_16BIT,
                )
                val bufBytes = maxOf(minBuf, pcm.size * 2)
                track = AudioTrack.Builder()
                    .setAudioAttributes(attrs)
                    .setAudioFormat(fmt)
                    .setBufferSizeInBytes(bufBytes)
                    .setTransferMode(AudioTrack.MODE_STATIC)
                    .build()
                track.write(pcm, 0, pcm.size)
                track.play()
                Thread.sleep(700L)
                main.post {
                    if (!closed) {
                        listener.onAudioStatusChanged("Bluetooth test chime played (Car A2DP)")
                    }
                }
            } catch (e: Exception) {
                AppLog.w("Bluetooth test chime failed: ${e.message}", e)
                main.post {
                    if (!closed) listener.onAudioStatusChanged("Bluetooth audio active (Car A2DP)")
                }
            } finally {
                runCatching { track?.stop() }
                runCatching { track?.release() }
                testToneRunning = false
            }
        }, "carclock-bt-audio-test").apply {
            isDaemon = true
            start()
        }
    }

    /**
     * Runs a brief (~2.2 s) direct AAP car microphone diagnostic probe (bypassing ASR engines)
     * so the driver can verify whether the head unit opens its cabin mic and streams non-zero PCM.
     */
    fun testCarMic() {
        if (closed || micTestRunning) return
        val provider = micProvider
        if (provider == null) {
            val msg = if (microphone == null) {
                "Head unit did not advertise a car mic channel"
            } else {
                "Car mic channel still initializing…"
            }
            AppLog.w("Car mic test: $msg")
            CarMicBridge.updateDiagnostics(msg, healthy = false)
            return
        }
        micTestRunning = true
        val chLabel = if (provider.channelCount == 2) "stereo" else "mono"
        CarMicBridge.updateDiagnostics(
            "Testing car mic (${provider.sampleRate} Hz $chLabel)… speak now",
            healthy = true,
            testing = true,
        )
        Thread({
            var openedFlag: Boolean? = null
            var packets = 0
            var totalBytes = 0L
            var nonZeroPackets = 0
            var peakRms = 0f
            try {
                AppLog.i("Starting direct AAP car mic test (${provider.sampleRate} Hz, ${provider.channelCount}ch, ${provider.bitsPerSample}-bit)")
                provider.openMic(
                    onOpened = { ok -> openedFlag = ok },
                    onData = { data, offset, length ->
                        if (length <= 0) return@openMic
                        packets++
                        totalBytes += length
                        val mono = WavEncoder.downmixToMonoPcm16(data, offset, length, provider.channelCount)
                        if (WavEncoder.hasNonZeroSamples(mono)) {
                            nonZeroPackets++
                            val rms = WavEncoder.computeNormalizedLevel(mono)
                            if (rms > peakRms) peakRms = rms
                        }
                    },
                )
                val deadline = SystemClock.elapsedRealtime() + 2_200L
                while (!closed && SystemClock.elapsedRealtime() < deadline) {
                    if (openedFlag == false) break
                    Thread.sleep(50L)
                }
            } catch (e: Exception) {
                AppLog.w("Car mic test failed: ${e.message}", e)
            } finally {
                runCatching { provider.closeMic() }
                micTestRunning = false
            }

            val status = provider.lastResponseStatus
            val summary: String
            val healthy: Boolean
            when {
                openedFlag == false -> {
                    summary = "Car mic refused by head unit (status=${status ?: "err"})"
                    healthy = false
                }
                packets == 0 -> {
                    summary = if (openedFlag == true) {
                        "Car mic opened (status=${status ?: 0}) but sent 0 audio packets"
                    } else {
                        "No MICROPHONE_RESPONSE or audio packets from head unit"
                    }
                    healthy = false
                }
                nonZeroPackets == 0 -> {
                    summary = "Car mic sent digital silence ($packets pkts, ${totalBytes / 1024} KB, all zeros)"
                    healthy = false
                }
                else -> {
                    val peakPct = (peakRms * 100f).roundToInt().coerceIn(1, 100)
                    summary = "Car mic OK: $packets pkts (${totalBytes / 1024} KB, peak $peakPct%)"
                    healthy = true
                }
            }
            AppLog.i("Car mic test result: $summary")
            if (!closed) {
                CarMicBridge.updateDiagnostics(summary, healthy = healthy, testing = false)
            }
        }, "carclock-mic-test").apply {
            isDaemon = true
            start()
        }
    }

    fun exitToCar() {
        val ch = video ?: return
        if (aap.state == AapSession.State.RUNNING && ch.opened) {
            AppLog.i("Requesting native head-unit screen (Exit to Car)")
            ch.requestNativeFocus()
        }
    }

    private fun onUserMediaPlaybackRequested() {
        if (closed || aap.state != AapSession.State.RUNNING) return
        pausedByCar = false
        if (!CarAudioRoutingPrefs.shouldRunUsbAudioCapture(CarAudioRoutingPrefs.getOutputMode(context))) {
            return
        }
        val streamer = audioStreamer
        if (streamer != null) {
            streamer.nudgeFocus(forceRearm = !audioFocus.mediaGranted)
            main.removeCallbacks(silentMediaCheck)
            main.postDelayed(silentMediaCheck, SILENT_MEDIA_CHECK_MS)
        }
    }

    private fun onMediaNowPlayingChanged(snapshot: CarMediaHub.PlaybackSnapshot?) {
        val usbMode = CarAudioRoutingPrefs.shouldRunUsbAudioCapture(CarAudioRoutingPrefs.getOutputMode(context))
        if (usbMode && snapshot?.isPlaying == true && audioStreamer != null) {
            pausedByCar = false
            main.removeCallbacks(silentMediaCheck)
            main.postDelayed(silentMediaCheck, SILENT_MEDIA_CHECK_MS)
        } else {
            main.removeCallbacks(silentMediaCheck)
            phoneMuter.setCaptureBlockedBySilentMedia(false)
        }
        publishPlaybackStatus(snapshot)
    }

    private fun publishPlaybackStatus(snapshot: CarMediaHub.PlaybackSnapshot?) {
        val ch = playbackChannel ?: return
        if (!ch.opened || aap.state != AapSession.State.RUNNING) return
        if (snapshot == null) {
            if (lastSyncedPlayState != null) {
                lastSyncedPlayState = null
                lastSyncedMetaKey = null
                runCatching {
                    ch.status(
                        MediaPlaybackStatus.newBuilder()
                            .setState(MediaPlaybackStatus.State.STOPPED)
                            .setMediaSource("CarClock Auto")
                            .build(),
                    )
                }
            }
            return
        }

        val state = if (snapshot.isPlaying) {
            MediaPlaybackStatus.State.PLAYING
        } else {
            MediaPlaybackStatus.State.PAUSED
        }
        if (lastSyncedPlayState != snapshot.isPlaying) {
            lastSyncedPlayState = snapshot.isPlaying
            runCatching {
                ch.status(
                    MediaPlaybackStatus.newBuilder()
                        .setState(state)
                        .setMediaSource(snapshot.appLabel)
                        .setPlaybackSeconds((snapshot.positionMs / 1000L).toInt().coerceAtLeast(0))
                        .build(),
                )
            }
        }

        val metaKey = "${snapshot.packageName}|${snapshot.title}|${snapshot.artist}|${snapshot.album}"
        if (metaKey != lastSyncedMetaKey) {
            lastSyncedMetaKey = metaKey
            runCatching {
                val b = MediaPlaybackMetadata.newBuilder()
                    .setSong(snapshot.title)
                if (snapshot.artist.isNotBlank()) b.setArtist(snapshot.artist)
                if (snapshot.album.isNotBlank()) b.setAlbum(snapshot.album)
                if (snapshot.durationMs > 0L) b.setDurationSeconds((snapshot.durationMs / 1000L).toInt())
                ch.metadata(b.build())
            }
        }
    }

    // ---- AapSession.Callbacks (called on AAP reader thread) ----

    override fun onServiceDiscovery(
        session: AapSession,
        response: ServiceDiscoveryResponse,
    ): List<ServiceChannel> {
        val name = AapSession.describe(response).substringBefore(" [").ifBlank {
            response.displayName.ifBlank { "Head unit" }
        }
        AppLog.i("Discovered head unit: $name (${response.channelsCount} services)")
        updateUiState { it.copy(headUnitName = name) }
        main.post { listener.onStatus("Connected to $name") }

        val channels = ArrayList<ServiceChannel>()
        val inputServices = ArrayList<Service>()
        var mainDisplayId = 0

        for (service in response.channelsList) {
            when {
                service.hasMediaSinkService() &&
                    service.mediaSinkService.videoConfigsCount > 0 &&
                    service.mediaSinkService.displayType.number == 0 &&
                    video == null -> {
                    mainDisplayId = service.mediaSinkService.displayId
                    video = VideoChannel(
                        service = service,
                        listener = videoListener,
                        codec = MediaCodecType.MEDIA_CODEC_VIDEO_H264_BP,
                    ).also { channels += it }
                }

                service.hasInputSourceService() -> {
                    inputServices += service
                }

                service.hasSensorSourceService() -> {
                    channels += SensorChannel(service, sensorListener)
                }

                service.hasMediaSourceService() && microphone == null -> {
                    val mic = MicrophoneChannel(service, micListener)
                    microphone = mic
                    channels += mic
                    val cfg = service.mediaSourceService.audioConfig
                    val cfgDesc = if (cfg != null && cfg.samplingRate > 0) {
                        " (${cfg.samplingRate} Hz, ${cfg.numberOfChannels}ch, ${cfg.numberOfBits}-bit)"
                    } else {
                        " (default 16 kHz mono)"
                    }
                    AppLog.i("Opening car microphone channel #${service.id}$cfgDesc")
                }

                service.hasMediaPlaybackService() && playbackChannel == null -> {
                    val pb = MediaPlaybackChannel(service)
                    playbackChannel = pb
                    channels += pb
                    AppLog.i("Opening car media playback status channel #${service.id}")
                }

                service.hasBluetoothService() && bluetoothChannel == null -> {
                    val rawAddr = service.bluetoothService.carAddress
                    val addr = rawAddr.takeIf { it.isNotBlank() }?.let(BluetoothChannel::canonicalAddress)
                    if (addr != null) {
                        carBtAddress = addr
                    }
                    val btCh = BluetoothChannel(
                        service = service,
                        phoneAddress = null,
                        listener = object : BluetoothChannel.Listener {},
                    )
                    bluetoothChannel = btCh
                    channels += btCh
                    AppLog.i("Opening car Bluetooth channel #${service.id}" + (addr?.let { " (car BT $it)" } ?: ""))
                }
            }
        }

        fun hasRealTouch(s: Service): Boolean =
            s.inputSourceService.touchscreenList.any { (it.width > 0 || it.height > 0) && !it.isSecondary }

        val mainInput = inputServices.firstOrNull {
            it.inputSourceService.displayId == mainDisplayId && hasRealTouch(it)
        } ?: inputServices.firstOrNull(::hasRealTouch) ?: inputServices.firstOrNull()

        // Open the primary touchscreen input service AND any auxiliary key/rotary input services.
        for (s in inputServices) {
            val isMain = s === mainInput
            val hasKeys = s.inputSourceService.keycodesSupportedCount > 0
            if (!isMain && !hasKeys) continue
            val inputChannel = InputChannel(s, inputListener)
            if (isMain) {
                inputChannel.touchScreen?.let { touchSize = it.width to it.height }
            }
            channels += inputChannel
        }

        chooseMediaAudioService(response.channelsList)?.let { s ->
            mediaAudio = AudioChannel(s, audioListener).also { channels += it }
            AppLog.i("Opening car media audio channel #${s.id} (${s.mediaSinkService.availableType.name.removePrefix("MEDIA_CODEC_AUDIO_")})")
        } ?: main.post {
            if (!closed) listener.onAudioStatusChanged("Head unit has no media audio sink")
        }

        // Also open standard guidance & system PCM audio sinks if offered so OEM head units
        // expecting all standard AAP audio channels initialize their audio mixer properly.
        for (auxType in listOf(AudioStreamType.AUDIO_STREAM_GUIDANCE, AudioStreamType.AUDIO_STREAM_SYSTEM_AUDIO)) {
            val auxSvc = response.channelsList.firstOrNull { s ->
                s.hasMediaSinkService() &&
                    s.mediaSinkService.audioConfigsCount > 0 &&
                    s.mediaSinkService.audioType == auxType &&
                    (!s.mediaSinkService.hasAvailableType() ||
                        s.mediaSinkService.availableType == MediaCodecType.MEDIA_CODEC_AUDIO_PCM)
            }
            if (auxSvc != null) {
                channels += AudioChannel(auxSvc)
                AppLog.i("Opening car ${auxType.name.removePrefix("AUDIO_STREAM_").lowercase()} audio channel #${auxSvc.id}")
            }
        }

        return channels
    }

    override fun onRunning(session: AapSession) {
        val name = uiState.value.headUnitName.ifBlank { "head unit" }
        main.post {
            if (!closed) {
                listener.onStatus("Projecting to $name")
                val mode = CarAudioRoutingPrefs.getOutputMode(context)
                if (mode == CarAudioOutputMode.BLUETOOTH) {
                    carBluetoothMedia.onBluetoothModeActive(carBtAddress, name)
                    listener.onAudioStatusChanged("Bluetooth audio active (Car A2DP)")
                } else if (audioStreamer != null) {
                    carBluetoothMedia.onProjectionStarted(carBtAddress, name)
                }
                publishPlaybackStatus(CarMediaHub.nowPlaying.value)
            }
        }
    }

    override fun onAudioFocus(session: AapSession, notification: AudioFocusNotification) {
        audioFocus.onAudioFocus(notification)
        if (!CarAudioRoutingPrefs.shouldPauseMediaOnUnsolicitedAapFocusLoss(CarAudioRoutingPrefs.getOutputMode(context))) {
            return
        }
        val state = notification.focusState
        when {
            notification.unsolicited && (
                state == AudioFocusStateType.AUDIO_FOCUS_STATE_LOSS ||
                    state == AudioFocusStateType.AUDIO_FOCUS_STATE_LOSS_TRANSIENT ||
                    state == AudioFocusStateType.AUDIO_FOCUS_STATE_GAIN_TRANSIENT_GUIDANCE_ONLY
                ) -> {
                main.post {
                    if (closed) return@post
                    val wasPlaying = CarMediaHub.pauseForCarFocus()
                    pausedByCar = wasPlaying && (
                        state == AudioFocusStateType.AUDIO_FOCUS_STATE_LOSS_TRANSIENT ||
                            state == AudioFocusStateType.AUDIO_FOCUS_STATE_GAIN_TRANSIENT_GUIDANCE_ONLY
                        )
                }
            }

            state == AudioFocusStateType.AUDIO_FOCUS_STATE_GAIN ||
                state == AudioFocusStateType.AUDIO_FOCUS_STATE_GAIN_MEDIA_ONLY -> {
                main.post {
                    if (closed) return@post
                    if (pausedByCar) {
                        pausedByCar = false
                        CarMediaHub.resumeAfterCarFocus()
                    }
                }
            }
        }
    }

    override fun onClosed(session: AapSession, reason: String, error: Throwable?) {
        AppLog.i("AAP session closed: $reason" + (error?.message?.let { " ($it)" } ?: ""))
        main.post {
            teardown()
            listener.onEnded(reason, error)
        }
    }

    private val micListener = object : MicrophoneChannel.Listener {
        override fun onMicReady(config: AudioConfiguration?) {
            val channel = microphone ?: return
            val hz = config?.samplingRate?.takeIf { it > 0 } ?: WavEncoder.TARGET_SAMPLE_RATE
            val ch = config?.numberOfChannels?.takeIf { it in 1..2 } ?: 1
            val bits = config?.numberOfBits?.takeIf { it > 0 } ?: 16
            val bridge = object : CarMicBridge.CarMicProvider {
                override val sampleRate: Int = hz
                override val channelCount: Int = ch
                override val bitsPerSample: Int = bits
                override val lastResponseStatus: Int? get() = lastMicResponseStatus
                override fun openMic(onOpened: (Boolean) -> Unit, onData: (ByteArray, Int, Int) -> Unit) {
                    lastMicResponseStatus = null
                    micOpenedCb = onOpened
                    micDataCb = onData
                    // Notify the head unit that a voice session is starting and request transient
                    // AAP audio focus so OEM head units switch their cabin mic DSP into voice mode.
                    if (!voiceSessionNotified) {
                        voiceSessionNotified = true
                        runCatching { aap.voiceSession(true) }
                        audioFocus.requestVoiceSession(true)
                    }
                    AppLog.i("Opening car mic ($hz Hz, ${ch}ch, ${bits}-bit) + VOICE_SESSION_START")
                    channel.openMic()
                }
                override fun closeMic() {
                    micOpenedCb = null
                    micDataCb = null
                    runCatching { channel.closeMic() }
                    if (voiceSessionNotified) {
                        voiceSessionNotified = false
                        runCatching { aap.voiceSession(false) }
                        audioFocus.requestVoiceSession(false)
                    }
                }
            }
            micProvider = bridge
            CarMicBridge.attach(bridge)
            AppLog.i("Car mic attached ($hz Hz, ${ch}ch, ${bits}-bit)")
        }

        override fun onMicResponse(status: Int, sessionId: Int) {
            lastMicResponseStatus = status
            AppLog.i("Car mic response: status=$status, sessionId=$sessionId")
        }

        override fun onMicOpened(ok: Boolean) {
            micOpenedCb?.invoke(ok)
        }

        override fun onMicData(data: ByteArray, offset: Int, length: Int, timestampUs: Long) {
            micDataCb?.invoke(data, offset, length)
        }
    }

    // ---- Audio channel ----

    private val audioListener = object : AudioChannel.Listener {
        override fun onAudioReady(channel: AudioChannel, config: AudioConfiguration) {
            AppLog.i("Car media audio ready: ${config.samplingRate} Hz, ${config.numberOfChannels}ch PCM")
            main.post {
                if (closed) return@post
                mediaAudioConfig = config
                syncAudioCapture()
            }
        }

        override fun onUnderflow(channel: AudioChannel) {
            audioStreamer?.onUnderflow()
        }
    }

    private fun syncAudioCapture() {
        val mode = CarAudioRoutingPrefs.getOutputMode(context)
        if (!CarAudioRoutingPrefs.shouldRunUsbAudioCapture(mode)) {
            stopAudioStreamer(restoreBtStatus = false)
            if (audioFocus.mediaGranted) {
                audioFocus.requestMedia(false)
            }
            pausedByCar = false
            carBluetoothMedia.onBluetoothModeActive(carBtAddress, uiState.value.headUnitName)
            listener.onAudioStatusChanged("Bluetooth audio active (Car A2DP)")
            AppLog.i("Audio output mode: Bluetooth (Car A2DP) — USB capture & AAP media focus disabled")
            return
        }

        // If switching live between All-App USB (REMOTE_SUBMIX) and standard USB (AudioPlaybackCapture),
        // tear down the previous streamer first so we open the newly selected PCM source cleanly.
        if (audioStreamer != null && activeCaptureMode != mode) {
            stopAudioStreamer(restoreBtStatus = false)
        }

        val ch = mediaAudio ?: return
        val cfg = mediaAudioConfig ?: return
        if (audioStreamer != null) return

        val sampleRate = if (cfg.samplingRate > 0) cfg.samplingRate else 48_000
        val channelCount = if (cfg.numberOfChannels in 1..2) cfg.numberOfChannels else 2

        val source = if (CarAudioRoutingPrefs.usesSubmixShellCapture(mode)) {
            if (Build.VERSION.SDK_INT < Build.VERSION_CODES.R) {
                listener.onAudioStatusChanged("All-App USB Audio requires Android 11+")
                return
            }
            val token = WirelessAdbAudioManager.getOrCreateToken(context)
            SubmixSocketPcmSource(token = token, sampleRate = sampleRate, channelCount = channelCount)
        } else {
            if (Build.VERSION.SDK_INT < Build.VERSION_CODES.Q) {
                listener.onAudioStatusChanged("Car audio capture requires Android 10+")
                return
            }
            val hasRecordAudio = ContextCompat.checkSelfPermission(context, Manifest.permission.RECORD_AUDIO) ==
                PackageManager.PERMISSION_GRANTED
            if (!hasRecordAudio) {
                carBluetoothMedia.restoreForBlockedCapture("Car BT kept active (grant Car Audio permission)")
                listener.onAudioStatusChanged("Grant Car Audio permission in app")
                return
            }
            val projection = audioProjection.currentProjection()
            if (projection == null) {
                carBluetoothMedia.restoreForBlockedCapture("Car BT kept active (authorize Media Capture for USB audio)")
                listener.onAudioStatusChanged("Tap 'Enable Car Audio' notification on phone for USB audio")
                return
            }
            PlaybackCapturePcmSource(projection, sampleRate, channelCount)
        }

        val usePhoneMuter = CarAudioRoutingPrefs.shouldUsePhoneSpeakerMuter(mode)
        val isSubmix = CarAudioRoutingPrefs.usesSubmixShellCapture(mode)
        val sink = AudioChannelSink(ch, sampleRate, channelCount)
        val streamer = CarAudioStreamer(
            source = source,
            sink = sink,
            focus = audioFocus,
            onStatus = { status ->
                main.post {
                    if (!closed) {
                        val prefix = if (isSubmix) "All-App USB: " else ""
                        listener.onAudioStatusChanged(prefix + status)
                    }
                }
            },
            onAudibleChanged = { audible ->
                main.post {
                    if (!closed) {
                        if (usePhoneMuter) {
                            phoneMuter.setAudibleStreaming(audible)
                        }
                        if (audible) {
                            main.removeCallbacks(silentMediaCheck)
                        }
                    }
                }
            },
            onEndedUnexpectedly = { reason ->
                AppLog.w("Car audio capture ended unexpectedly ($mode): $reason")
                main.post {
                    audioStreamer = null
                    activeCaptureMode = null
                    phoneMuter.setMuted(false)
                    if (isSubmix) {
                        WirelessAdbAudioManager.refreshStatus(context)
                        listener.onAudioStatusChanged("All-App Audio helper not running — tap Start on phone")
                        carBluetoothMedia.restoreForBlockedCapture("All-App Audio helper offline — start on phone")
                    } else {
                        carBluetoothMedia.restoreForBlockedCapture("USB audio ended ($reason) — restored car BT")
                    }
                }
            },
        )
        audioStreamer = streamer
        activeCaptureMode = mode
        phoneMuter.setMuted(usePhoneMuter)
        // Suppress car Bluetooth A2DP while USB audio streaming is active so media doesn't route to BT.
        carBluetoothMedia.onProjectionStarted(carBtAddress, uiState.value.headUnitName)
        streamer.start()
        if (!isSubmix && CarMediaHub.nowPlaying.value?.isPlaying == true) {
            main.removeCallbacks(silentMediaCheck)
            main.postDelayed(silentMediaCheck, SILENT_MEDIA_CHECK_MS)
        }
        AppLog.i("Started car audio capture ($mode, ${sampleRate} Hz, ${channelCount}ch PCM)")
    }

    private fun stopAudioStreamer(restoreBtStatus: Boolean = true) {
        main.removeCallbacks(silentMediaCheck)
        audioStreamer?.stop()
        audioStreamer = null
        activeCaptureMode = null
        phoneMuter.setMuted(false)
        if (restoreBtStatus) {
            carBluetoothMedia.restoreForBlockedCapture("USB audio stopped — car BT restored")
        }
    }

    // ---- Video channel ----

    private val videoListener = object : VideoChannel.Listener {
        override fun chooseConfiguration(configs: List<VideoConfiguration>, preferred: List<Int>): Int {
            offeredVideo = configs
            return chooseVideoConfig(configs, preferred)
        }

        override fun onVideoStart(index: Int, config: VideoConfiguration) {
            main.post {
                if (closed) return@post
                try {
                    startProjection(config)
                } catch (e: Exception) {
                    AppLog.e("Failed to start video projection", e)
                    listener.onStatus("Video error: ${e.message}")
                    aap.stop()
                }
            }
        }

        override fun onVideoFocus(projected: Boolean) {
            AppLog.i("Video focus: ${if (projected) "projected" else "native"}")
            main.post {
                encoder?.setSuspended(!projected)
                if (projected) {
                    encoder?.requestKeyFrame()
                    display?.invalidate()
                }
            }
        }

        override fun onKeyFrameNeeded() {
            encoder?.requestKeyFrame()
            display?.invalidate()
        }

        override fun onUiConfig(config: UiConfig, applied: () -> Unit) {
            main.post {
                if (closed) return@post
                val current = videoConfig ?: return@post
                val updated = current.toBuilder().setUiConfig(config).build()
                videoConfig = updated
                val (w, h) = resolution(updated.codecResolution)
                val layout = ProjectionLayout.of(updated, w, h)
                applyLayout(layout)
                display?.invalidate()
                applied()
            }
        }
    }

    private fun startProjection(config: VideoConfiguration) {
        teardownVideo()
        videoConfig = config
        val (w, h) = resolution(config.codecResolution)
        val fps = if (config.frameRate == VideoFrameRateType.VIDEO_FPS_60) 60 else 30
        val dpi = if (config.density > 0) config.density else defaultDensity(minOf(w, h))
        val layout = ProjectionLayout.of(config, w, h)
        val info = "${w}x$h @ ${fps}fps (${dpi}dpi)"

        AppLog.i("Starting projection: $info")
        updateUiState { it.copy(videoInfo = info) }

        val ch = video ?: return
        lateinit var enc: VideoEncoder
        enc = VideoEncoder(
            width = w,
            height = h,
            fps = fps,
            sink = object : VideoEncoder.Sink {
                override fun onCodecConfig(data: ByteArray, offset: Int, length: Int) {
                    ch.sendCodecConfig(data, offset, length)
                }

                override fun onFrame(data: ByteArray, offset: Int, length: Int, ptsUs: Long, keyFrame: Boolean) {
                    lastFrameAtMs = SystemClock.elapsedRealtime()
                    ch.sendFrame(data, offset, length, ptsUs, keyFrame) { encoder?.recycle(it) }
                }

                override fun onError(e: Exception) {
                    AppLog.e("Encoder error, stopping session", e)
                    main.post {
                        if (!closed && encoder === enc) aap.stop()
                    }
                }
            },
        )
        enc.start()
        encoder = enc
        applyLayout(layout)

        val pd = ProjectionDisplay(context, w, h, dpi, enc.inputSurface) {
            val density = LocalDensity.current
            val l = projectionLayout.value ?: layout
            Box(Modifier.fillMaxSize().background(Color.Black)) {
                with(density) {
                    val carSafeInsets = CarNavHub.MapSafeInsets(
                        topDp = kotlin.math.ceil(l.insetTop.toDp().value).toInt(),
                        rightDp = kotlin.math.ceil(l.insetRight.toDp().value).toInt(),
                        bottomDp = kotlin.math.ceil(l.insetBottom.toDp().value).toInt(),
                        leftDp = kotlin.math.ceil(l.insetLeft.toDp().value).toInt(),
                    )
                    Box(
                        Modifier
                            .fillMaxSize()
                            .padding(
                                start = l.marginLeft.toDp(),
                                top = l.marginTop.toDp(),
                                end = l.marginRight.toDp(),
                                bottom = l.marginBottom.toDp(),
                            ),
                    ) {
                        ClockCarScreen(
                            state = uiState.value,
                            displaySafeInsets = carSafeInsets,
                            isCarProjection = true,
                            onExitToCar = ::exitToCar,
                            onTestCarAudio = ::playTestTone,
                            onTestCarMic = ::testCarMic,
                            onRequestAudioCapture = { ProjectionService.requestAudioCapturePrompt(context) },
                        )
                    }
                }
            }
        }
        display = pd
        pd.show()
        lastFrameAtMs = SystemClock.elapsedRealtime()
        main.removeCallbacks(redrawWatchdog)
        main.postDelayed(redrawWatchdog, 1_000L)
    }

    private fun applyLayout(layout: ProjectionLayout) {
        projectionLayout.value = layout
        firstTouchLogged = false
        val declared = touchSize
        val native = offeredVideo.map(::visibleSize).maxByOrNull { it.first.toLong() * it.second }
        touch = TouchMapper(
            touchWidth = declared?.first ?: 0,
            touchHeight = declared?.second ?: 0,
            layout = layout,
            nativeWidth = native?.first ?: layout.visibleWidth,
            nativeHeight = native?.second ?: layout.visibleHeight,
        )
        AppLog.i(
            "Touch layout: panel=${declared?.first ?: 0}x${declared?.second ?: 0}, " +
                "frame=${layout.width}x${layout.height}, vis=${layout.visibleWidth}x${layout.visibleHeight}, " +
                "margins=${layout.marginLeft},${layout.marginTop},${layout.marginRight},${layout.marginBottom}, " +
                "insets=${layout.insetLeft},${layout.insetTop},${layout.insetRight},${layout.insetBottom}",
        )
    }

    // ---- Input channel ----

    private val inputListener = object : InputChannel.Listener {
        override fun onInput(report: InputReport) {
            if (report.hasTouchEvent()) {
                val te = report.touchEvent
                val ev = touch?.map(te) ?: return
                if (!firstTouchLogged && te.pointerDataCount > 0) {
                    firstTouchLogged = true
                    val p0 = te.getPointerData(0)
                    AppLog.i("First car touch: raw=(${p0.x},${p0.y}) -> mapped=(${ev.x.roundToInt()},${ev.y.roundToInt()})")
                }
                display?.dispatchTouch(ev)
            }
            if (report.hasKeyEvent()) {
                for (k in report.keyEvent.keysList) {
                    if (!k.down && CarMediaHub.handleMediaKey(k.keycode)) {
                        continue
                    }
                    if (!k.down && CarVoiceAssistant.isVoiceTriggerKeyCode(k.keycode)) {
                        AppLog.i("Steering-wheel voice button pressed (keycode=${k.keycode})")
                        CarVoiceAssistant.requestExternalTrigger()
                        continue
                    }
                    if (!k.down && k.keycode == KeyEvent.KEYCODE_BACK) {
                        display?.back()
                        continue
                    }
                    if (k.keycode == KeyEvent.KEYCODE_HOME && k.longpress && !k.down) {
                        exitToCar()
                    } else {
                        val t = SystemClock.uptimeMillis()
                        val action = if (k.down) KeyEvent.ACTION_DOWN else KeyEvent.ACTION_UP
                        display?.dispatchKey(KeyEvent(t, t, action, k.keycode, 0, k.metastate))
                    }
                }
            }
        }
    }

    // ---- Sensor channel (Parked / Driving + Night Mode + Car GPS + Speed / Gear) ----

    private val sensorListener = object : SensorChannel.Listener {
        override fun onSensors(batch: SensorBatch) {
            val driving = batch.drivingStatusDataList.lastOrNull()?.let { it.status != 0 }
            val night = batch.nightModeDataList.lastOrNull()?.nightMode
            val speedKmh = batch.speedDataList.lastOrNull()?.let { (it.speedE3 / 1000.0 * 3.6).roundToInt() }
            val gear = batch.gearDataList.lastOrNull()?.gear?.name?.removePrefix("GEAR_")
            val parkingBrake = batch.parkingBrakeDataList.lastOrNull()?.parkingBrake

            batch.locationDataList.lastOrNull()?.let { loc ->
                val fix = CarGpsFix.fromAapLocation(loc)
                if (fix != null) {
                    if (!loggedCarGps) {
                        loggedCarGps = true
                        AppLog.i(
                            String.format(
                                Locale.US,
                                "Car head-unit GPS fix: %.5f, %.5f (±%.0fm)",
                                fix.lat,
                                fix.lon,
                                fix.accuracyM ?: 0f,
                            ),
                        )
                    }
                    CarNavHub.updateGpsFix(fix)
                }
            }

            if (driving != null || night != null || speedKmh != null || gear != null || parkingBrake != null) {
                updateUiState { prev ->
                    prev.copy(
                        drivingRestricted = driving ?: prev.drivingRestricted,
                        nightMode = night ?: prev.nightMode,
                        speedKmh = speedKmh ?: prev.speedKmh,
                        gear = gear ?: prev.gear,
                        parkingBrakeOn = parkingBrake ?: prev.parkingBrakeOn,
                    )
                }
            }
        }
    }

    private fun updateUiState(transform: (CarUiState) -> CarUiState) {
        main.post {
            if (closed) return@post
            val next = transform(uiState.value)
            if (next != uiState.value) {
                uiState.value = next
                listener.onUiStateChanged(next)
            }
        }
    }

    private fun teardownVideo() {
        main.removeCallbacks(redrawWatchdog)
        display?.release()
        display = null
        encoder?.stop()
        encoder = null
    }

    private fun teardown() {
        closed = true
        main.removeCallbacks(silentMediaCheck)
        CarMediaHub.onUserPlaybackRequested = null
        CarMediaHub.onNowPlayingUpdated = null
        CarMediaHub.onProjectionEnded(context)
        micProvider?.let(CarMicBridge::detach)
        micProvider = null
        micOpenedCb = null
        micDataCb = null
        lastMicResponseStatus = null
        voiceSessionNotified = false
        micTestRunning = false
        microphone = null
        playbackChannel = null
        bluetoothChannel = null
        carBtAddress = null
        lastSyncedMetaKey = null
        lastSyncedPlayState = null
        pausedByCar = false
        stopAudioStreamer()
        carBluetoothMedia.onProjectionStopped()
        audioFocus.close()
        mediaAudio = null
        mediaAudioConfig = null
        teardownVideo()
    }

    private fun deviceName(): String {
        val m = Build.MODEL
        return if (m.startsWith(Build.MANUFACTURER, ignoreCase = true)) {
            m
        } else {
            "${Build.MANUFACTURER.replaceFirstChar { it.uppercase() }} $m"
        }
    }

    companion object {
        private const val SILENT_MEDIA_CHECK_MS = 2_500L

        /**
         * Selects the head unit's media audio sink for PCM playback.
         * Prefers an `AUDIO_STREAM_MEDIA` sink advertising `MEDIA_CODEC_AUDIO_PCM` (since some head
         * units advertise both PCM and AAC sinks), falling back to any `AUDIO_STREAM_MEDIA` sink.
         */
        fun chooseMediaAudioService(services: List<Service>): Service? {
            val mediaSinks = services.filter { s ->
                s.hasMediaSinkService() &&
                    s.mediaSinkService.audioConfigsCount > 0 &&
                    s.mediaSinkService.audioType == AudioStreamType.AUDIO_STREAM_MEDIA
            }
            return mediaSinks.firstOrNull { s ->
                !s.mediaSinkService.hasAvailableType() ||
                    s.mediaSinkService.availableType == MediaCodecType.MEDIA_CODEC_AUDIO_PCM
            } ?: mediaSinks.firstOrNull()
        }

        fun resolution(r: VideoCodecResolutionType): Pair<Int, Int> = when (r) {
            VideoCodecResolutionType.VIDEO_800x480 -> 800 to 480
            VideoCodecResolutionType.VIDEO_1280x720 -> 1280 to 720
            VideoCodecResolutionType.VIDEO_1920x1080 -> 1920 to 1080
            VideoCodecResolutionType.VIDEO_2560x1440 -> 2560 to 1440
            VideoCodecResolutionType.VIDEO_3840x2160 -> 3840 to 2160
            VideoCodecResolutionType.VIDEO_720x1280 -> 720 to 1280
            VideoCodecResolutionType.VIDEO_1080x1920 -> 1080 to 1920
            VideoCodecResolutionType.VIDEO_1440x2560 -> 1440 to 2560
            VideoCodecResolutionType.VIDEO_2160x3840 -> 2160 to 3840
        }

        fun visibleSize(c: VideoConfiguration): Pair<Int, Int> {
            val (w, h) = resolution(c.codecResolution)
            return (w - c.widthMargin.coerceIn(0, w)).coerceAtLeast(1) to
                (h - c.heightMargin.coerceIn(0, h)).coerceAtLeast(1)
        }

        fun defaultDensity(shortSide: Int): Int = when {
            shortSide >= 1440 -> 320
            shortSide >= 1080 -> 240
            shortSide >= 720 -> 160
            else -> 140
        }

        /**
         * Picks the best H.264 configuration up to 1080p short-side, preferring the head unit's
         * listed preferred indices.
         */
        fun chooseVideoConfig(configs: List<VideoConfiguration>, preferred: List<Int>, maxShortSide: Int = 1080): Int {
            if (configs.isEmpty()) return 0
            fun isH264(i: Int): Boolean {
                val c = configs[i]
                return !c.hasVideoCodecType() || c.videoCodecType == MediaCodecType.MEDIA_CODEC_VIDEO_H264_BP
            }
            val base = configs.indices.filter { preferred.isEmpty() || it in preferred }
                .ifEmpty { configs.indices.toList() }
            val candidates = base.filter(::isH264).ifEmpty { configs.indices.filter(::isH264) }.ifEmpty { base }
            return candidates.maxByOrNull { i ->
                val c = configs[i]
                val (vw, vh) = visibleSize(c)
                val shortSide = minOf(vw, vh)
                val longSide = maxOf(vw, vh)
                val fits = shortSide <= maxShortSide
                val fpsBonus = if (c.frameRate == VideoFrameRateType.VIDEO_FPS_30) 1 else 0
                (if (fits) 1_000_000_000L else 0L) + (if (fits) shortSide else -shortSide) * 100_000L + longSide * 10L + fpsBonus
            } ?: 0
        }
    }
}
