package com.carclock.auto.car

import aap_protobuf.service.ServiceOuterClass.Service
import aap_protobuf.service.control.message.AudioFocusNotificationOuterClass.AudioFocusNotification
import aap_protobuf.service.control.message.ServiceDiscoveryResponseOuterClass.ServiceDiscoveryResponse
import aap_protobuf.service.inputsource.message.InputReportOuterClass.InputReport
import aap_protobuf.service.media.shared.message.AudioConfigurationOuterClass.AudioConfiguration
import aap_protobuf.service.media.shared.message.MediaCodecTypeOuterClass.MediaCodecType
import aap_protobuf.service.media.shared.message.UiConfigOuterClass.UiConfig
import aap_protobuf.service.media.sink.message.AudioStreamTypeOuterClass.AudioStreamType
import aap_protobuf.service.media.sink.message.VideoCodecResolutionTypeOuterClass.VideoCodecResolutionType
import aap_protobuf.service.media.sink.message.VideoConfigurationOuterClass.VideoConfiguration
import aap_protobuf.service.media.sink.message.VideoFrameRateTypeOuterClass.VideoFrameRateType
import aap_protobuf.service.sensorsource.message.SensorBatchOuterClass.SensorBatch
import android.Manifest
import android.content.Context
import android.content.pm.PackageManager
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
import com.carclock.auto.audio.CarAudioFocus
import com.carclock.auto.audio.CarAudioStreamer
import com.carclock.auto.audio.PhoneAudioMuter
import com.carclock.auto.audio.PlaybackCapturePcmSource
import com.carclock.auto.launcher.AppLauncherRepository
import com.carclock.auto.launcher.CarTouchAccessibilityService
import com.carclock.auto.ui.ClockCarScreen
import com.carclock.auto.video.ProjectionDisplay
import com.carclock.auto.video.ScreenMirrorController
import com.carclock.auto.video.VideoEncoder
import net.prototux.aare.aap.AapSession
import net.prototux.aare.aap.PhoneDescription
import net.prototux.aare.aap.PhoneIdentity
import net.prototux.aare.aap.ServiceChannel
import net.prototux.aare.aap.SessionOptions
import net.prototux.aare.aap.Transport
import net.prototux.aare.aap.channels.AudioChannel
import net.prototux.aare.aap.channels.InputChannel
import net.prototux.aare.aap.channels.SensorChannel
import net.prototux.aare.aap.channels.VideoChannel
import kotlin.math.roundToInt

/**
 * One Android Auto Projection (AAP) session wired to our custom Parked Clock & App Launcher UI.
 *
 * Reuses `:aap`'s [AapSession], [VideoChannel], [AudioChannel], [InputChannel], and [SensorChannel],
 * renders [ClockCarScreen] onto a private [ProjectionDisplay], encodes H.264 with
 * [VideoEncoder], streams phone/WebView media audio through the car speakers via
 * [CarAudioStreamer], optionally switches the encoder input surface to [ScreenMirrorController]
 * when launching an Android app on the car screen, and gates everything on the car's
 * parked/driving status sensor.
 */
class CarClockSession(
    private val context: Context,
    private val transport: Transport,
    identity: PhoneIdentity,
    private val screenMirror: ScreenMirrorController,
    private val listener: Listener,
) : AapSession.Callbacks {

    interface Listener {
        fun onStatus(status: String)
        fun onUiStateChanged(state: CarUiState)
        fun onMirroringChanged(appLabel: String?)
        fun onAudioStatusChanged(status: String) {}
        fun onEnded(reason: String, error: Throwable?)
    }

    private val main = Handler(Looper.getMainLooper())
    private val uiState = mutableStateOf(CarUiState())
    private val projectionLayout = mutableStateOf<ProjectionLayout?>(null)
    private val mirrorAuthorizedState = mutableStateOf(screenMirror.isAuthorized)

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
    private val phoneMuter = PhoneAudioMuter(context)

    private var video: VideoChannel? = null
    private var videoConfig: VideoConfiguration? = null
    private var mediaAudio: AudioChannel? = null
    private var mediaAudioConfig: AudioConfiguration? = null
    private var audioStreamer: CarAudioStreamer? = null
    @Volatile private var offeredVideo: List<VideoConfiguration> = emptyList()
    @Volatile private var touchSize: Pair<Int, Int>? = null
    @Volatile private var encoder: VideoEncoder? = null
    @Volatile private var display: ProjectionDisplay? = null
    @Volatile private var touch: TouchMapper? = null
    @Volatile private var closed = false
    @Volatile private var lastFrameAtMs = 0L
    @Volatile private var mirroringApp: String? = null
    @Volatile private var surfaceWidth = 0
    @Volatile private var surfaceHeight = 0
    @Volatile private var surfaceDpi = 0

    private val redrawWatchdog = object : Runnable {
        override fun run() {
            if (closed || display == null) return
            if (mirroringApp == null && video?.focused == true && SystemClock.elapsedRealtime() - lastFrameAtMs >= 1_000L) {
                display?.invalidate()
            }
            main.postDelayed(this, 1_000L)
        }
    }

    fun start() {
        listener.onStatus("Connecting via ${transport.name}…")
        aap.start()
    }

    fun stop() {
        aap.stop()
    }

    fun onMirrorAuthorizationChanged(authorized: Boolean) {
        main.post {
            if (closed) return@post
            mirrorAuthorizedState.value = authorized
            if (!authorized && mirroringApp != null) {
                returnToCarClock("capture stopped")
            }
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

    /**
     * Launches [app] and, when parked with Screen Capture authorized, switches the car's H.264
     * projection surface directly to [ScreenMirrorController] so the app renders on the car screen.
     */
    fun launchAppOnCarScreen(app: AppLauncherRepository.LaunchableApp): AppLauncherRepository.LaunchResult {
        val result = AppLauncherRepository.launchOnHomeDisplay(context, app)
        if (result is AppLauncherRepository.LaunchResult.Launched &&
            !uiState.value.drivingRestricted &&
            screenMirror.isAuthorized
        ) {
            main.post {
                if (closed || uiState.value.drivingRestricted) return@post
                val enc = encoder ?: return@post
                val pd = display ?: return@post
                pd.detachSurface()
                val ok = screenMirror.attachSurface(enc.inputSurface, surfaceWidth, surfaceHeight, surfaceDpi)
                if (ok) {
                    mirroringApp = app.label
                    enc.requestKeyFrame()
                    listener.onMirroringChanged(app.label)
                    AppLog.i("Mirroring ${app.label} on car screen (2-finger tap or HOME to return)")
                } else {
                    pd.attachSurface(enc.inputSurface)
                    enc.requestKeyFrame()
                }
            }
        }
        return result
    }

    /** Stops screen mirroring and returns the car screen to CarClock's Clock & App Launcher UI. */
    fun returnToCarClock(reason: String = "user") {
        main.post {
            if (mirroringApp == null && !screenMirror.isMirroring) return@post
            mirroringApp = null
            screenMirror.detachSurface()
            if (!closed) {
                val enc = encoder
                if (enc != null) {
                    display?.attachSurface(enc.inputSurface)
                    enc.requestKeyFrame()
                }
            }
            listener.onMirroringChanged(null)
            AppLog.i("Returned car screen to Clock & Launcher ($reason)")
        }
    }

    fun exitToCar() {
        val ch = video ?: return
        if (aap.state == AapSession.State.RUNNING && ch.opened) {
            AppLog.i("Requesting native head-unit screen (Exit to Car)")
            ch.requestNativeFocus()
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
            }
        }

        fun hasRealTouch(s: Service): Boolean =
            s.inputSourceService.touchscreenList.any { (it.width > 0 || it.height > 0) && !it.isSecondary }

        val mainInput = inputServices.firstOrNull {
            it.inputSourceService.displayId == mainDisplayId && hasRealTouch(it)
        } ?: inputServices.firstOrNull(::hasRealTouch) ?: inputServices.firstOrNull()

        mainInput?.let { s ->
            val inputChannel = InputChannel(s, inputListener)
            inputChannel.touchScreen?.let { touchSize = it.width to it.height }
            channels += inputChannel
        }

        chooseMediaAudioService(response.channelsList)?.let { s ->
            mediaAudio = AudioChannel(s, audioListener).also { channels += it }
            AppLog.i("Opening car media audio channel #${s.id} (${s.mediaSinkService.availableType.name.removePrefix("MEDIA_CODEC_AUDIO_")})")
        } ?: main.post {
            if (!closed) listener.onAudioStatusChanged("Head unit has no media audio sink")
        }

        return channels
    }

    override fun onRunning(session: AapSession) {
        val name = uiState.value.headUnitName.ifBlank { "head unit" }
        main.post {
            if (!closed) listener.onStatus("Projecting to $name")
        }
    }

    override fun onAudioFocus(session: AapSession, notification: AudioFocusNotification) {
        audioFocus.onAudioFocus(notification)
    }

    override fun onClosed(session: AapSession, reason: String, error: Throwable?) {
        AppLog.i("AAP session closed: $reason" + (error?.message?.let { " ($it)" } ?: ""))
        main.post {
            teardown()
            listener.onEnded(reason, error)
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
        val ch = mediaAudio ?: return
        val cfg = mediaAudioConfig ?: return
        if (audioStreamer != null) return

        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.Q) {
            listener.onAudioStatusChanged("Car audio capture requires Android 10+")
            return
        }
        val hasRecordAudio = ContextCompat.checkSelfPermission(context, Manifest.permission.RECORD_AUDIO) ==
            PackageManager.PERMISSION_GRANTED
        if (!hasRecordAudio) {
            listener.onAudioStatusChanged("Grant Car Audio permission in app")
            return
        }
        val projection = screenMirror.currentProjection()
        if (projection == null) {
            listener.onAudioStatusChanged("Grant Screen Capture in app for car audio")
            return
        }

        val sampleRate = if (cfg.samplingRate > 0) cfg.samplingRate else 48_000
        val channelCount = if (cfg.numberOfChannels in 1..2) cfg.numberOfChannels else 2
        val source = PlaybackCapturePcmSource(projection, sampleRate, channelCount)
        val sink = AudioChannelSink(ch, sampleRate, channelCount)
        val streamer = CarAudioStreamer(
            source = source,
            sink = sink,
            focus = audioFocus,
            onStatus = { status ->
                main.post {
                    if (!closed) listener.onAudioStatusChanged(status)
                }
            },
            onEndedUnexpectedly = { reason ->
                AppLog.w("Car audio capture ended unexpectedly: $reason")
                main.post {
                    audioStreamer = null
                    phoneMuter.setMuted(false)
                }
            },
        )
        audioStreamer = streamer
        phoneMuter.setMuted(true)
        streamer.start()
        AppLog.i("Started car audio capture (${sampleRate} Hz, ${channelCount}ch PCM)")
    }

    private fun stopAudioStreamer() {
        audioStreamer?.stop()
        audioStreamer = null
        phoneMuter.setMuted(false)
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
        surfaceWidth = w
        surfaceHeight = h
        surfaceDpi = dpi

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
                    Box(
                        Modifier
                            .fillMaxSize()
                            .padding(
                                start = l.padLeft.toDp(),
                                top = l.padTop.toDp(),
                                end = l.padRight.toDp(),
                                bottom = l.padBottom.toDp(),
                            ),
                    ) {
                        ClockCarScreen(
                            state = uiState.value,
                            mirrorAuthorized = mirrorAuthorizedState.value,
                            onLaunchPhoneApp = ::launchAppOnCarScreen,
                            onExitToCar = ::exitToCar,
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
        val declared = touchSize
        val native = offeredVideo.map(::visibleSize).maxByOrNull { it.first.toLong() * it.second }
        touch = TouchMapper(
            touchWidth = declared?.first ?: 0,
            touchHeight = declared?.second ?: 0,
            layout = layout,
            nativeWidth = native?.first ?: layout.visibleWidth,
            nativeHeight = native?.second ?: layout.visibleHeight,
        )
    }

    // ---- Input channel ----

    private val inputListener = object : InputChannel.Listener {
        override fun onInput(report: InputReport) {
            val isMirroring = mirroringApp != null
            if (report.hasTouchEvent()) {
                val ev = touch?.map(report.touchEvent) ?: return
                if (isMirroring) {
                    CarTouchAccessibilityService.dispatchCarTouch(
                        event = ev,
                        carW = surfaceWidth,
                        carH = surfaceHeight,
                        onTwoFingerExit = { returnToCarClock("2-finger tap") },
                    )
                    ev.recycle()
                } else {
                    display?.dispatchTouch(ev)
                }
            }
            if (report.hasKeyEvent()) {
                for (k in report.keyEvent.keysList) {
                    if (isMirroring) {
                        if (k.keycode == KeyEvent.KEYCODE_HOME && !k.down) {
                            if (k.longpress) exitToCar() else returnToCarClock("HOME key")
                        } else if (k.keycode == KeyEvent.KEYCODE_BACK && !k.down) {
                            CarTouchAccessibilityService.performBack()
                        }
                    } else if (k.keycode == KeyEvent.KEYCODE_HOME && k.longpress && !k.down) {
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

    // ---- Sensor channel (Parked / Driving + Night Mode + Speed / Gear) ----

    private val sensorListener = object : SensorChannel.Listener {
        override fun onSensors(batch: SensorBatch) {
            val driving = batch.drivingStatusDataList.lastOrNull()?.let { it.status != 0 }
            val night = batch.nightModeDataList.lastOrNull()?.nightMode
            val speedKmh = batch.speedDataList.lastOrNull()?.let { (it.speedE3 / 1000.0 * 3.6).roundToInt() }
            val gear = batch.gearDataList.lastOrNull()?.gear?.name?.removePrefix("GEAR_")
            val parkingBrake = batch.parkingBrakeDataList.lastOrNull()?.parkingBrake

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
                if (next.drivingRestricted && (mirroringApp != null || screenMirror.isMirroring)) {
                    returnToCarClock("driving")
                }
                listener.onUiStateChanged(next)
            }
        }
    }

    private fun teardownVideo() {
        main.removeCallbacks(redrawWatchdog)
        mirroringApp = null
        screenMirror.detachSurface()
        display?.release()
        display = null
        encoder?.stop()
        encoder = null
    }

    private fun teardown() {
        closed = true
        stopAudioStreamer()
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
