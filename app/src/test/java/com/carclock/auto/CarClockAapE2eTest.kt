package com.carclock.auto

import aap_protobuf.service.ServiceOuterClass.Service
import aap_protobuf.service.control.message.ServiceDiscoveryResponseOuterClass.ServiceDiscoveryResponse
import aap_protobuf.service.inputsource.message.InputReportOuterClass.InputReport
import aap_protobuf.service.inputsource.message.PointerActionOuterClass.PointerAction
import aap_protobuf.service.media.shared.message.AudioConfigurationOuterClass.AudioConfiguration
import aap_protobuf.service.media.shared.message.MediaCodecTypeOuterClass.MediaCodecType
import aap_protobuf.service.media.shared.message.UiConfigOuterClass.UiConfig
import aap_protobuf.service.media.sink.message.AudioStreamTypeOuterClass.AudioStreamType
import aap_protobuf.service.media.sink.message.VideoConfigurationOuterClass.VideoConfiguration
import aap_protobuf.service.sensorsource.message.SensorBatchOuterClass.SensorBatch
import com.carclock.auto.car.CarClockSession
import com.carclock.auto.car.CarUiState
import com.carclock.auto.car.ProjectionLayout
import com.carclock.auto.car.TouchMapper
import net.prototux.aare.aap.AapLog
import net.prototux.aare.aap.AapSession
import net.prototux.aare.aap.PhoneDescription
import net.prototux.aare.aap.PhoneIdentity
import net.prototux.aare.aap.ServiceChannel
import net.prototux.aare.aap.SessionOptions
import net.prototux.aare.aap.SocketTransport
import net.prototux.aare.aap.cert.SelfSignedCertificate
import net.prototux.aare.aap.channels.InputChannel
import net.prototux.aare.aap.channels.SensorChannel
import net.prototux.aare.aap.channels.VideoChannel
import net.prototux.aare.headunit.HeadUnit
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test
import java.io.ByteArrayOutputStream
import java.net.InetAddress
import java.net.ServerSocket
import java.net.Socket
import java.util.concurrent.CopyOnWriteArrayList
import java.util.concurrent.CountDownLatch
import java.util.concurrent.TimeUnit
import kotlin.math.roundToInt

/**
 * Real end-to-end AAP protocol integration test over a live TCP loopback socket:
 * exercises our phone-side channel selection, TLS 1.2 handshake, H.264 video stream + ACKs,
 * Parked/Driving + Day/Night sensors, touch coordinate mapping, UI config updates, and
 * "Exit to Car" native focus handoff against the real `:headunit` simulator.
 */
class CarClockAapE2eTest {

    @Test
    fun fullAapSessionVideoTouchAndParkedGate() {
        val phoneIdentity = SelfSignedCertificate.generate("CarClock Test Phone")
            .let { PhoneIdentity(it.certificate, it.keyPair.private) }
        val huIdentity = SelfSignedCertificate.generate("CarClock Test HU")
            .let { PhoneIdentity(it.certificate, it.keyPair.private) }

        val loopback = InetAddress.getLoopbackAddress()
        val server = ServerSocket(0, 1, loopback)
        val huSocket = Socket(loopback, server.localPort)
        val phoneSocket = server.accept()
        server.close()

        val errors = CopyOnWriteArrayList<String>()
        val runningLatch = CountDownLatch(1)
        val videoStartLatch = CountDownLatch(1)
        val closedLatch = CountDownLatch(1)
        val huVideoBytes = ByteArrayOutputStream()
        val huVideoFrames = CopyOnWriteArrayList<Int>()
        val receivedTouches = CopyOnWriteArrayList<Pair<Float, Float>>()

        val videoChannel = java.util.concurrent.atomic.AtomicReference<VideoChannel?>(null)
        val touchMapper = java.util.concurrent.atomic.AtomicReference<TouchMapper?>(null)
        val layout = java.util.concurrent.atomic.AtomicReference<ProjectionLayout?>(null)
        val uiState = java.util.concurrent.atomic.AtomicReference(CarUiState())
        val closeError = java.util.concurrent.atomic.AtomicReference<Throwable?>(null)
        val huVideoDims = java.util.concurrent.atomic.AtomicReference<Pair<Int, Int>?>(null)

        val log = object : AapLog {
            override fun i(msg: String) {}
            override fun w(msg: String, t: Throwable?) {}
            override fun e(msg: String, t: Throwable?) {
                errors += "$msg: ${t?.message}"
            }
        }

        val phone = AapSession(
            transport = SocketTransport(phoneSocket),
            identity = phoneIdentity,
            phone = PhoneDescription("Test Pixel", "CarClock Auto"),
            callbacks = object : AapSession.Callbacks {
                override fun onServiceDiscovery(
                    session: AapSession,
                    response: ServiceDiscoveryResponse,
                ): List<ServiceChannel> {
                    val channels = ArrayList<ServiceChannel>()
                    var mainDisplayId = 0
                    val inputs = ArrayList<Service>()

                    for (s in response.channelsList) {
                        when {
                            s.hasMediaSinkService() &&
                                s.mediaSinkService.videoConfigsCount > 0 &&
                                s.mediaSinkService.displayType.number == 0 &&
                                videoChannel.get() == null -> {
                                mainDisplayId = s.mediaSinkService.displayId
                                val vc = VideoChannel(
                                    service = s,
                                    listener = object : VideoChannel.Listener {
                                        override fun chooseConfiguration(
                                            configs: List<VideoConfiguration>,
                                            preferred: List<Int>,
                                        ): Int = CarClockSession.chooseVideoConfig(configs, preferred)

                                        override fun onVideoStart(index: Int, config: VideoConfiguration) {
                                            val (w, h) = CarClockSession.resolution(config.codecResolution)
                                            val pl = ProjectionLayout.of(config, w, h)
                                            layout.set(pl)
                                            touchMapper.set(TouchMapper(w, h, pl))
                                            videoStartLatch.countDown()
                                        }

                                        override fun onVideoFocus(projected: Boolean) {}
                                        override fun onKeyFrameNeeded() {}
                                        override fun onUiConfig(config: UiConfig, applied: () -> Unit) {
                                            val l = layout.get()
                                            if (l != null) {
                                                layout.set(
                                                    ProjectionLayout.of(
                                                        width = l.width,
                                                        height = l.height,
                                                        widthMargin = 0,
                                                        heightMargin = 0,
                                                        margins = null,
                                                        insets = config.contentInsets,
                                                    ),
                                                )
                                            }
                                            applied()
                                        }
                                    },
                                    codec = MediaCodecType.MEDIA_CODEC_VIDEO_H264_BP,
                                )
                                videoChannel.set(vc)
                                channels += vc
                            }

                            s.hasInputSourceService() -> inputs += s
                            s.hasSensorSourceService() -> channels += SensorChannel(
                                s,
                                object : SensorChannel.Listener {
                                    override fun onSensors(batch: SensorBatch) {
                                        val driving = batch.drivingStatusDataList.lastOrNull()?.let { it.status != 0 }
                                        val night = batch.nightModeDataList.lastOrNull()?.nightMode
                                        val gear = batch.gearDataList.lastOrNull()?.gear?.name?.removePrefix("GEAR_")
                                        val brake = batch.parkingBrakeDataList.lastOrNull()?.parkingBrake
                                        val speed = batch.speedDataList.lastOrNull()?.let { (it.speedE3 / 1000.0 * 3.6).roundToInt() }
                                        uiState.updateAndGet { prev ->
                                            prev.copy(
                                                drivingRestricted = driving ?: prev.drivingRestricted,
                                                nightMode = night ?: prev.nightMode,
                                                gear = gear ?: prev.gear,
                                                parkingBrakeOn = brake ?: prev.parkingBrakeOn,
                                                speedKmh = speed ?: prev.speedKmh,
                                            )
                                        }
                                    }
                                },
                            )
                        }
                    }

                    inputs.firstOrNull { it.inputSourceService.displayId == mainDisplayId }?.let { s ->
                        channels += InputChannel(
                            s,
                            object : InputChannel.Listener {
                                override fun onInput(report: InputReport) {
                                    if (report.hasTouchEvent() && report.touchEvent.pointerDataCount > 0) {
                                        val mapper = touchMapper.get() ?: return
                                        val p = report.touchEvent.getPointerData(0)
                                        receivedTouches += mapper.mapX(p.x) to mapper.mapY(p.y)
                                    }
                                }
                            },
                        )
                    }
                    return channels
                }

                override fun onRunning(session: AapSession) = runningLatch.countDown()
                override fun onClosed(session: AapSession, reason: String, error: Throwable?) {
                    closeError.set(error)
                    closedLatch.countDown()
                }
            },
            log = log,
            options = SessionOptions(sendPings = false, pins = null),
        )

        val hu = HeadUnit(
            transport = SocketTransport(huSocket),
            identity = huIdentity,
            config = HeadUnit.Options(width = 1280, height = 720, dpi = 160),
            ui = object : HeadUnit.Listener {
                override fun status(text: String) {}
                override fun videoStarted(width: Int, height: Int) {
                    huVideoDims.set(width to height)
                }

                override fun videoCodecConfig(data: ByteArray, offset: Int, length: Int) {
                    synchronized(huVideoBytes) { huVideoBytes.write(data, offset, length) }
                }

                override fun video(data: ByteArray, offset: Int, length: Int) {
                    synchronized(huVideoBytes) { huVideoBytes.write(data, offset, length) }
                    huVideoFrames += length
                }

                override fun audioStart(stream: AudioStreamType, config: AudioConfiguration) {}
                override fun audio(stream: AudioStreamType, data: ByteArray, offset: Int, length: Int) {}
                override fun audioStop(stream: AudioStreamType) {}
                override fun micOpened() {}
                override fun micClosed() {}
                override fun navigation(text: String) {}
                override fun nowPlaying(text: String) {}
                override fun phone(text: String) {}
                override fun closed(reason: String) {}
            },
        )

        try {
            phone.start()
            hu.start()

            // 1. Handshake, TLS 1.2, Service Discovery, Channel Open, Video Config
            assertTrue("AAP session should enter RUNNING", runningLatch.await(5, TimeUnit.SECONDS))
            assertTrue("Video channel should start", videoStartLatch.await(5, TimeUnit.SECONDS))
            assertNull("No certificate refusal", phone.certificateRefusal)
            val vid = videoChannel.get()
            assertNotNull(vid)
            awaitTrue("video focus granted") { vid!!.focused }
            awaitTrue("head unit started 1280x720 video") { huVideoDims.get() == 1280 to 720 }

            // 2. Stream a real Annex-B H.264 bitstream (generated via ffmpeg if available, else synthetic NAL)
            val (spsPps, idrFrame) = generateH264Sample(1280, 720)
            vid!!.sendCodecConfig(spsPps, 0, spsPps.size)
            val buf = ByteArray(10 + idrFrame.size)
            System.arraycopy(idrFrame, 0, buf, 10, idrFrame.size)
            vid.sendFrame(buf, 10, idrFrame.size, System.nanoTime() / 1_000, keyFrame = true) {}

            awaitTrue("head unit received video frame") { huVideoFrames.isNotEmpty() }
            awaitTrue("head unit ACKed video frame") { vid.streamAcks >= 1 }
            assertEquals(idrFrame.size, huVideoFrames.first())

            // Verify ffmpeg can decode the H.264 bytes received by the head unit
            if (isFfmpegAvailable()) {
                val decoded = verifyFfmpegDecodes(huVideoBytes.toByteArray())
                assertTrue("ffmpeg should decode received H.264 stream to 1280x720", decoded)
            }

            // 3. Parked / Driving sensor gate + Gear + Parking brake + Day / Night mode
            hu.setDriving(true)
            awaitTrue("driving state received") {
                val s = uiState.get()
                s.drivingRestricted && s.gear == "DRIVE" && s.parkingBrakeOn == false
            }

            hu.setDriving(false)
            awaitTrue("parked state received") {
                val s = uiState.get()
                !s.drivingRestricted && s.gear == "PARK" && s.parkingBrakeOn == true
            }

            hu.setNight(false)
            awaitTrue("day mode received") { !uiState.get().nightMode }

            hu.setNight(true)
            awaitTrue("night mode received") { uiState.get().nightMode }

            // 4. Touch input round-trip from head unit to TouchMapper
            hu.touch(PointerAction.ACTION_DOWN, 420, 650)
            hu.touch(PointerAction.ACTION_UP, 420, 650)
            awaitTrue("touch events received") { receivedTouches.size >= 2 }
            assertEquals(420f, receivedTouches[0].first, 0.5f)
            assertEquals(650f, receivedTouches[0].second, 0.5f)

            // 5. Dynamic UI config insets update
            hu.uiConfig()
            awaitTrue("UI config insets applied") { layout.get()?.insetLeft == 96 && layout.get()?.insetTop == 32 }

            // 6. "Exit to Car" (requestNativeFocus) + clean bye-bye shutdown
            vid.requestNativeFocus()
            awaitTrue("projection yielded native focus") { !vid.focused }

            hu.byeBye()
            assertTrue("Session closed cleanly", closedLatch.await(5, TimeUnit.SECONDS))
            assertNull("Orderly close has no error", closeError.get())
            assertTrue("No protocol errors: $errors", errors.isEmpty())
        } finally {
            hu.close("test done")
            phone.stop()
        }
    }

    private fun awaitTrue(label: String, check: () -> Boolean) {
        val deadline = System.nanoTime() + 5_000_000_000L
        while (!check()) {
            if (System.nanoTime() > deadline) throw AssertionError("Timed out waiting for: $label")
            Thread.sleep(15)
        }
    }

    private fun isFfmpegAvailable(): Boolean = runCatching {
        ProcessBuilder("ffmpeg", "-version").start().waitFor() == 0
    }.getOrDefault(false)

    private fun generateH264Sample(width: Int, height: Int): Pair<ByteArray, ByteArray> {
        if (!isFfmpegAvailable()) {
            return byteArrayOf(0, 0, 0, 1, 0x67, 0x42, 0x00, 0x1f) to byteArrayOf(0, 0, 0, 1, 0x65, 0x88.toByte())
        }
        val proc = ProcessBuilder(
            "ffmpeg", "-v", "error",
            "-f", "lavfi", "-i", "color=c=0x0A101E:s=${width}x${height}:d=0.1:r=30",
            "-frames:v", "1",
            "-c:v", "libx264", "-profile:v", "baseline", "-pix_fmt", "yuv420p",
            "-f", "h264", "pipe:1",
        ).start()
        val raw = proc.inputStream.readBytes()
        assertEquals(0, proc.waitFor())
        // Split Annex-B stream into SPS/PPS (codec config) + IDR slice.
        val idrOffset = findNalType(raw, 5)
        assertTrue("ffmpeg output should contain an IDR NAL", idrOffset > 0)
        return raw.copyOfRange(0, idrOffset) to raw.copyOfRange(idrOffset, raw.size)
    }

    private fun findNalType(data: ByteArray, nalType: Int): Int {
        var i = 0
        while (i + 4 < data.size) {
            val isStart4 = data[i] == 0.toByte() && data[i + 1] == 0.toByte() && data[i + 2] == 0.toByte() && data[i + 3] == 1.toByte()
            val isStart3 = !isStart4 && data[i] == 0.toByte() && data[i + 1] == 0.toByte() && data[i + 2] == 1.toByte()
            if (isStart4 || isStart3) {
                val hdr = data[i + if (isStart4) 4 else 3].toInt() and 0x1f
                if (hdr == nalType) return i
                i += if (isStart4) 4 else 3
            } else {
                i++
            }
        }
        return -1
    }

    private fun verifyFfmpegDecodes(h264Bytes: ByteArray): Boolean {
        val proc = ProcessBuilder(
            "ffmpeg", "-v", "error",
            "-f", "h264", "-i", "pipe:0",
            "-frames:v", "1", "-f", "image2pipe", "-vcodec", "png", "pipe:1",
        ).start()
        proc.outputStream.use { it.write(h264Bytes) }
        val png = proc.inputStream.readBytes()
        return proc.waitFor() == 0 && png.size > 100 && png[1] == 'P'.code.toByte() && png[2] == 'N'.code.toByte() && png[3] == 'G'.code.toByte()
    }
}
