package com.carclock.auto

import aap_protobuf.service.ServiceOuterClass.Service
import aap_protobuf.service.control.message.AudioFocusNotificationOuterClass.AudioFocusNotification
import aap_protobuf.service.control.message.AudioFocusRequestTypeOuterClass.AudioFocusRequestType
import aap_protobuf.service.control.message.AudioFocusStateTypeOuterClass.AudioFocusStateType
import aap_protobuf.service.control.message.ServiceDiscoveryResponseOuterClass.ServiceDiscoveryResponse
import aap_protobuf.service.media.shared.message.AudioConfigurationOuterClass.AudioConfiguration
import aap_protobuf.service.media.shared.message.MediaCodecTypeOuterClass.MediaCodecType
import aap_protobuf.service.media.sink.MediaSinkServiceOuterClass.MediaSinkService
import aap_protobuf.service.media.sink.message.AudioStreamTypeOuterClass.AudioStreamType
import android.bluetooth.BluetoothClass
import com.carclock.auto.audio.AudioChannelSink
import com.carclock.auto.audio.CarAudioFocus
import com.carclock.auto.audio.CarAudioSink
import com.carclock.auto.audio.CarAudioStreamer
import com.carclock.auto.audio.CarBluetoothMediaManager
import com.carclock.auto.audio.PcmSource
import com.carclock.auto.audio.PhoneAudioMuter
import com.carclock.auto.car.CarClockSession
import net.prototux.aare.aap.AapLog
import net.prototux.aare.aap.AapSession
import net.prototux.aare.aap.PhoneDescription
import net.prototux.aare.aap.PhoneIdentity
import net.prototux.aare.aap.Priority
import net.prototux.aare.aap.ServiceChannel
import net.prototux.aare.aap.SessionOptions
import net.prototux.aare.aap.SocketTransport
import net.prototux.aare.aap.cert.SelfSignedCertificate
import net.prototux.aare.aap.channels.AudioChannel
import net.prototux.aare.headunit.HeadUnit
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertTrue
import org.junit.Test
import java.net.InetAddress
import java.net.ServerSocket
import java.net.Socket
import java.util.concurrent.CopyOnWriteArrayList
import java.util.concurrent.CountDownLatch
import java.util.concurrent.LinkedBlockingQueue
import java.util.concurrent.TimeUnit
import java.util.concurrent.atomic.AtomicInteger
import java.util.concurrent.atomic.AtomicLong
import java.util.concurrent.atomic.AtomicReference
import kotlin.math.PI
import kotlin.math.sin

class CarAudioStreamerTest {

    @Test
    fun chunkBytesMatchesAndroidAutoSizing() {
        assertEquals(8192, CarAudioStreamer.chunkBytes(48_000, 2))
        assertEquals(8192, CarAudioStreamer.chunkBytes(44_100, 2))
        assertEquals(4096, CarAudioStreamer.chunkBytes(48_000, 1))
        assertEquals(2048, CarAudioStreamer.chunkBytes(16_000, 1))
    }

    @Test
    fun silenceDetectionIgnoresNoiseFloorAndDetectsAudio() {
        val buf = ByteArray(10 + 1024)
        assertTrue(CarAudioStreamer.isSilentPcm16(buf, 10, 1024))

        // Noise floor <= 8 stays silent
        buf[10] = 5
        buf[11] = 0
        assertTrue(CarAudioStreamer.isSilentPcm16(buf, 10, 1024))

        // Active 16-bit LE sample (0x0400 = 1024) at sample 4 (byte offset + 8)
        buf[18] = 0x00
        buf[19] = 0x04
        assertFalse(CarAudioStreamer.isSilentPcm16(buf, 10, 1024))
    }

    @Test
    fun chooseMediaAudioServicePrefersPcmOverAac() {
        fun audioService(id: Int, type: AudioStreamType, codec: MediaCodecType): Service =
            Service.newBuilder()
                .setId(id)
                .setMediaSinkService(
                    MediaSinkService.newBuilder()
                        .setAudioType(type)
                        .setAvailableType(codec)
                        .addAudioConfigs(
                            AudioConfiguration.newBuilder()
                                .setSamplingRate(48_000)
                                .setNumberOfBits(16)
                                .setNumberOfChannels(2),
                        ),
                )
                .build()

        val guidance = audioService(3, AudioStreamType.AUDIO_STREAM_GUIDANCE, MediaCodecType.MEDIA_CODEC_AUDIO_PCM)
        val aacMedia = audioService(12, AudioStreamType.AUDIO_STREAM_MEDIA, MediaCodecType.MEDIA_CODEC_AUDIO_AAC_LC)
        val pcmMedia = audioService(2, AudioStreamType.AUDIO_STREAM_MEDIA, MediaCodecType.MEDIA_CODEC_AUDIO_PCM)

        val picked = CarClockSession.chooseMediaAudioService(listOf(guidance, aacMedia, pcmMedia))
        assertEquals(2, picked?.id)

        // Falls back to AAC media sink if no PCM media sink exists
        val fallback = CarClockSession.chooseMediaAudioService(listOf(guidance, aacMedia))
        assertEquals(12, fallback?.id)
    }

    @Test
    fun audioFocusNegotiatesRetriesAndReleasesAtAudioPriority() {
        val sent = mutableListOf<Pair<AudioFocusRequestType, Int>>()
        var scheduled: Runnable? = null
        val focus = CarAudioFocus(
            sendRequest = { type, prio -> sent += type to prio },
            scheduler = object : CarAudioFocus.Scheduler {
                override fun postDelayed(delayMs: Long, task: Runnable) {
                    scheduled = task
                }

                override fun cancel(task: Runnable) {
                    if (scheduled === task) scheduled = null
                }
            },
            clockMs = { 0L },
        )

        focus.requestMedia(true)
        assertEquals(listOf(AudioFocusRequestType.AUDIO_FOCUS_GAIN to Priority.CONTROL), sent)
        assertFalse(focus.mediaGranted)
        assertNotNull(scheduled)

        // Simulate 2 unanswered retries + 1 rearm (RELEASE + GAIN)
        scheduled!!.run()
        scheduled!!.run()
        scheduled!!.run()
        assertEquals(
            listOf(
                AudioFocusRequestType.AUDIO_FOCUS_GAIN to Priority.CONTROL,
                AudioFocusRequestType.AUDIO_FOCUS_GAIN to Priority.AUDIO,
                AudioFocusRequestType.AUDIO_FOCUS_GAIN to Priority.AUDIO,
                AudioFocusRequestType.AUDIO_FOCUS_RELEASE to Priority.AUDIO,
                AudioFocusRequestType.AUDIO_FOCUS_GAIN to Priority.AUDIO,
            ),
            sent,
        )

        // Car grants focus
        focus.onAudioFocus(
            AudioFocusNotification.newBuilder()
                .setFocusState(AudioFocusStateType.AUDIO_FOCUS_STATE_GAIN)
                .setUnsolicited(false)
                .build(),
        )
        assertTrue(focus.mediaGranted)
        assertEquals(null, scheduled)

        // Release goes at Priority.AUDIO so it never overtakes STOP
        focus.requestMedia(false)
        assertEquals(AudioFocusRequestType.AUDIO_FOCUS_RELEASE to Priority.AUDIO, sent.last())
    }

    @Test
    fun streamerRequestsFocusStreamsToneAndStopsOnSilence() {
        val chunkSize = CarAudioStreamer.chunkBytes(48_000, 2)
        val queue = LinkedBlockingQueue<ByteArray>()
        val nowMs = AtomicLong(1_000L)
        val sentChunks = AtomicInteger(0)
        val startCount = AtomicInteger(0)
        val stopCount = AtomicInteger(0)
        val stoppedLatch = CountDownLatch(1)

        val focusSent = CopyOnWriteArrayList<AudioFocusRequestType>()
        lateinit var focus: CarAudioFocus
        focus = CarAudioFocus(
            sendRequest = { type, _ ->
                focusSent += type
                if (type == AudioFocusRequestType.AUDIO_FOCUS_GAIN) {
                    focus.onAudioFocus(
                        AudioFocusNotification.newBuilder()
                            .setFocusState(AudioFocusStateType.AUDIO_FOCUS_STATE_GAIN)
                            .setUnsolicited(false)
                            .build(),
                    )
                } else if (type == AudioFocusRequestType.AUDIO_FOCUS_RELEASE) {
                    focus.onAudioFocus(
                        AudioFocusNotification.newBuilder()
                            .setFocusState(AudioFocusStateType.AUDIO_FOCUS_STATE_LOSS)
                            .setUnsolicited(false)
                            .build(),
                    )
                    stoppedLatch.countDown()
                }
            },
            scheduler = object : CarAudioFocus.Scheduler {
                override fun postDelayed(delayMs: Long, task: Runnable) {}
                override fun cancel(task: Runnable) {}
            },
            clockMs = nowMs::get,
        )

        val sink = object : CarAudioSink {
            override val sampleRate = 48_000
            override val channelCount = 2
            @Volatile override var started = false
            override val hasRoom = true
            override fun startPlayback() {
                started = true
                startCount.incrementAndGet()
            }

            override fun stopPlayback() {
                started = false
                stopCount.incrementAndGet()
            }

            override fun sendPcm(buf: ByteArray, offset: Int, length: Int, timestampUs: Long): Boolean {
                assertEquals(CarAudioStreamer.PCM_HEADROOM_BYTES, offset)
                assertEquals(chunkSize, length)
                sentChunks.incrementAndGet()
                return true
            }
        }

        val source = object : PcmSource {
            override fun start() = true
            override fun read(buf: ByteArray, offset: Int, length: Int): Int {
                val next = queue.poll(20, TimeUnit.MILLISECONDS) ?: return 0
                val n = minOf(length, next.size)
                System.arraycopy(next, 0, buf, offset, n)
                nowMs.addAndGet(50L)
                return n
            }

            override fun release() {}
        }

        val streamer = CarAudioStreamer(
            source = source,
            sink = sink,
            focus = focus,
            silenceMs = 200L,
            clockMs = nowMs::get,
            clockNanos = { nowMs.get() * 1_000_000L },
            setThreadPriority = {},
        )

        try {
            streamer.start()
            // Initial silence must not request focus
            repeat(3) { queue.add(ByteArray(chunkSize)) }
            Thread.sleep(60)
            assertEquals(0, startCount.get())
            assertTrue(focusSent.isEmpty())

            // Feed 8 chunks of 440 Hz tone (exceeds prime window)
            val tone = generateToneChunk(48_000, 2, chunkSize)
            repeat(8) { queue.add(tone) }
            // Then silence past silenceMs (200 ms -> > 4 chunks at 50ms/chunk)
            repeat(8) { queue.add(ByteArray(chunkSize)) }

            assertTrue("Streamer should stop and release focus after silence", stoppedLatch.await(3, TimeUnit.SECONDS))
            assertTrue("Should have started playback", startCount.get() >= 1)
            assertTrue("Should have sent PCM chunks", sentChunks.get() >= 6)
            assertTrue("Should have stopped playback after silence", stopCount.get() >= 1)
            assertEquals(AudioFocusRequestType.AUDIO_FOCUS_GAIN, focusSent.first())
            assertEquals(AudioFocusRequestType.AUDIO_FOCUS_RELEASE, focusSent.last())
        } finally {
            streamer.stop()
            focus.close()
        }
    }

    @Test
    fun endToEndAapAudioStreamsToHeadUnitSimulator() {
        val phoneId = SelfSignedCertificate.generate("CarClock Audio Phone")
            .let { PhoneIdentity(it.certificate, it.keyPair.private) }
        val huId = SelfSignedCertificate.generate("CarClock Audio HU")
            .let { PhoneIdentity(it.certificate, it.keyPair.private) }

        val loopback = InetAddress.getLoopbackAddress()
        val server = ServerSocket(0, 1, loopback)
        val huSocket = Socket(loopback, server.localPort)
        val phoneSocket = server.accept()
        server.close()

        val audioReadyLatch = CountDownLatch(1)
        val huAudioStartLatch = CountDownLatch(1)
        val huAudioDataLatch = CountDownLatch(1)
        val huAudioStopLatch = CountDownLatch(1)

        val audioChannelRef = AtomicReference<AudioChannel?>(null)
        val audioConfigRef = AtomicReference<AudioConfiguration?>(null)
        val huAudioBytes = AtomicInteger(0)
        val huAudioRate = AtomicInteger(0)
        val huAudioChannels = AtomicInteger(0)

        lateinit var focus: CarAudioFocus
        lateinit var phone: AapSession

        val log = object : AapLog {
            override fun i(msg: String) {}
            override fun w(msg: String, t: Throwable?) {}
            override fun e(msg: String, t: Throwable?) {}
        }

        phone = AapSession(
            transport = SocketTransport(phoneSocket),
            identity = phoneId,
            phone = PhoneDescription("Test Pixel", "CarClock Auto"),
            callbacks = object : AapSession.Callbacks {
                override fun onServiceDiscovery(
                    session: AapSession,
                    response: ServiceDiscoveryResponse,
                ): List<ServiceChannel> {
                    val mediaSvc = CarClockSession.chooseMediaAudioService(response.channelsList)
                    assertNotNull("Head unit should offer AUDIO_STREAM_MEDIA", mediaSvc)
                    val ch = AudioChannel(
                        mediaSvc!!,
                        object : AudioChannel.Listener {
                            override fun onAudioReady(channel: AudioChannel, config: AudioConfiguration) {
                                audioConfigRef.set(config)
                                audioReadyLatch.countDown()
                            }
                        },
                    )
                    audioChannelRef.set(ch)
                    return listOf(ch)
                }

                override fun onAudioFocus(session: AapSession, notification: AudioFocusNotification) {
                    focus.onAudioFocus(notification)
                }

                override fun onClosed(session: AapSession, reason: String, error: Throwable?) {}
            },
            log = log,
            options = SessionOptions(sendPings = false, pins = null),
        )

        focus = CarAudioFocus(
            sendRequest = { type, prio -> phone.requestAudioFocus(type, prio) },
            scheduler = object : CarAudioFocus.Scheduler {
                override fun postDelayed(delayMs: Long, task: Runnable) {}
                override fun cancel(task: Runnable) {}
            },
            clockMs = System::currentTimeMillis,
        )

        val hu = HeadUnit(
            transport = SocketTransport(huSocket),
            identity = huId,
            config = HeadUnit.Options(width = 1280, height = 720, dpi = 160),
            ui = object : HeadUnit.Listener {
                override fun status(text: String) {}
                override fun videoStarted(width: Int, height: Int) {}
                override fun videoCodecConfig(data: ByteArray, offset: Int, length: Int) {}
                override fun video(data: ByteArray, offset: Int, length: Int) {}
                override fun audioStart(stream: AudioStreamType, config: AudioConfiguration) {
                    if (stream == AudioStreamType.AUDIO_STREAM_MEDIA) {
                        huAudioRate.set(config.samplingRate)
                        huAudioChannels.set(config.numberOfChannels)
                        huAudioStartLatch.countDown()
                    }
                }

                override fun audio(stream: AudioStreamType, data: ByteArray, offset: Int, length: Int) {
                    if (stream == AudioStreamType.AUDIO_STREAM_MEDIA && !CarAudioStreamer.isSilentPcm16(data, offset, length)) {
                        if (huAudioBytes.addAndGet(length) >= 32_768) {
                            huAudioDataLatch.countDown()
                        }
                    }
                }

                override fun audioStop(stream: AudioStreamType) {
                    if (stream == AudioStreamType.AUDIO_STREAM_MEDIA) {
                        huAudioStopLatch.countDown()
                    }
                }

                override fun micOpened() {}
                override fun micClosed() {}
                override fun navigation(text: String) {}
                override fun nowPlaying(text: String) {}
                override fun phone(text: String) {}
                override fun closed(reason: String) {}
            },
        )

        var streamer: CarAudioStreamer? = null
        try {
            phone.start()
            hu.start()

            assertTrue("AudioChannel should become ready", audioReadyLatch.await(5, TimeUnit.SECONDS))
            val ch = audioChannelRef.get()!!
            val cfg = audioConfigRef.get()!!
            assertEquals(48_000, cfg.samplingRate)
            assertEquals(2, cfg.numberOfChannels)

            val chunkSize = CarAudioStreamer.chunkBytes(cfg.samplingRate, cfg.numberOfChannels)
            val queue = LinkedBlockingQueue<ByteArray>()
            val source = object : PcmSource {
                override fun start() = true
                override fun read(buf: ByteArray, offset: Int, length: Int): Int {
                    val next = queue.poll(20, TimeUnit.MILLISECONDS) ?: return 0
                    val n = minOf(length, next.size)
                    System.arraycopy(next, 0, buf, offset, n)
                    return n
                }

                override fun release() {}
            }

            streamer = CarAudioStreamer(
                source = source,
                sink = AudioChannelSink(ch, cfg.samplingRate, cfg.numberOfChannels),
                focus = focus,
                silenceMs = 250L,
                clockMs = System::currentTimeMillis,
                clockNanos = System::nanoTime,
                setThreadPriority = {},
            )
            streamer.start()

            val tone = generateToneChunk(cfg.samplingRate, cfg.numberOfChannels, chunkSize)
            repeat(15) {
                queue.add(tone)
                Thread.sleep(15)
            }

            assertTrue("Head unit should receive audioStart", huAudioStartLatch.await(5, TimeUnit.SECONDS))
            assertEquals(48_000, huAudioRate.get())
            assertEquals(2, huAudioChannels.get())
            assertTrue("Head unit should receive non-silent PCM audio", huAudioDataLatch.await(5, TimeUnit.SECONDS))

            // Feed silence and verify head unit receives audioStop
            repeat(15) {
                queue.add(ByteArray(chunkSize))
                Thread.sleep(30)
            }
            assertTrue("Head unit should receive audioStop after silence", huAudioStopLatch.await(5, TimeUnit.SECONDS))
        } finally {
            streamer?.stop()
            focus.close()
            hu.close("test done")
            phone.stop()
        }
    }

    @Test
    fun audioFocusRearmsAndRetriesRefusedGain() {
        val sent = mutableListOf<Pair<AudioFocusRequestType, Int>>()
        var pendingTask: Runnable? = null
        val focus = CarAudioFocus(
            sendRequest = { type, prio -> sent += type to prio },
            scheduler = object : CarAudioFocus.Scheduler {
                override fun postDelayed(delayMs: Long, task: Runnable) {
                    pendingTask = task
                }

                override fun cancel(task: Runnable) {
                    if (pendingTask === task) pendingTask = null
                }
            },
            clockMs = { 0L },
        )

        // Rearm request sends RELEASE + GAIN
        focus.requestMedia(playing = true, forceRearm = true)
        assertEquals(
            listOf(
                AudioFocusRequestType.AUDIO_FOCUS_RELEASE,
                AudioFocusRequestType.AUDIO_FOCUS_GAIN,
            ),
            sent.map { it.first },
        )

        // Echoed LOSS from the RELEASE half must NOT cancel awaiting the paired GAIN
        focus.onAudioFocus(
            AudioFocusNotification.newBuilder()
                .setFocusState(AudioFocusStateType.AUDIO_FOCUS_STATE_LOSS)
                .setUnsolicited(false)
                .build(),
        )
        assertNotNull("Retry timer should stay armed after RELEASE LOSS echo", pendingTask)

        // Actual refusal of the GAIN schedules a refusal retry
        focus.onAudioFocus(
            AudioFocusNotification.newBuilder()
                .setFocusState(AudioFocusStateType.AUDIO_FOCUS_STATE_LOSS)
                .setUnsolicited(false)
                .build(),
        )
        assertFalse(focus.mediaGranted)
        assertNotNull("Refusal should schedule a retry", pendingTask)

        // Running scheduled retry sends GAIN again
        val before = sent.size
        pendingTask!!.run()
        assertEquals(before + 1, sent.size)
        assertEquals(AudioFocusRequestType.AUDIO_FOCUS_GAIN, sent.last().first)

        // Car grants GAIN -> mediaGranted becomes true
        focus.onAudioFocus(
            AudioFocusNotification.newBuilder()
                .setFocusState(AudioFocusStateType.AUDIO_FOCUS_STATE_GAIN)
                .setUnsolicited(false)
                .build(),
        )
        assertTrue(focus.mediaGranted)
        focus.close()
    }

    @Test
    fun phoneAudioMuterPolicyNeverMutesBeforeAudibleOrOnBluetooth() {
        // Must NOT mute before audible PCM is confirmed flowing
        assertFalse(
            PhoneAudioMuter.shouldMutePhoneSpeaker(
                sessionActive = true,
                userEnabled = true,
                audibleStreaming = false,
                appBlocksCapture = false,
                silentMediaBlocked = false,
                muteBrokeCapture = false,
                externalOutputActive = false,
            ),
        )
        // Must NOT mute when Bluetooth A2DP / external audio output is active
        assertFalse(
            PhoneAudioMuter.shouldMutePhoneSpeaker(
                sessionActive = true,
                userEnabled = true,
                audibleStreaming = true,
                appBlocksCapture = false,
                silentMediaBlocked = false,
                muteBrokeCapture = false,
                externalOutputActive = true,
            ),
        )
        // Must NOT mute when an app blocks capture or muting broke capture
        assertFalse(
            PhoneAudioMuter.shouldMutePhoneSpeaker(
                sessionActive = true,
                userEnabled = true,
                audibleStreaming = true,
                appBlocksCapture = false,
                silentMediaBlocked = true,
                muteBrokeCapture = false,
                externalOutputActive = false,
            ),
        )
        assertFalse(
            PhoneAudioMuter.shouldMutePhoneSpeaker(
                sessionActive = true,
                userEnabled = true,
                audibleStreaming = true,
                appBlocksCapture = false,
                silentMediaBlocked = false,
                muteBrokeCapture = true,
                externalOutputActive = false,
            ),
        )
        // Only mutes when session is active, user enabled, audible PCM flowing, and on built-in speaker
        assertTrue(
            PhoneAudioMuter.shouldMutePhoneSpeaker(
                sessionActive = true,
                userEnabled = true,
                audibleStreaming = true,
                appBlocksCapture = false,
                silentMediaBlocked = false,
                muteBrokeCapture = false,
                externalOutputActive = false,
            ),
        )
    }

    @Test
    fun streamerNudgeFocusRecoversAfterCarRevokesFocus() {
        val sent = CopyOnWriteArrayList<AudioFocusRequestType>()
        val focus = CarAudioFocus(
            sendRequest = { type, _ -> sent += type },
            scheduler = object : CarAudioFocus.Scheduler {
                override fun postDelayed(delayMs: Long, task: Runnable) {}
                override fun cancel(task: Runnable) {}
            },
            clockMs = System::currentTimeMillis,
        )

        val chunkSize = CarAudioStreamer.chunkBytes(48_000, 2)
        val tone = generateToneChunk(48_000, 2, chunkSize)
        val queue = LinkedBlockingQueue<ByteArray>()
        val source = object : PcmSource {
            override fun start() = true
            override fun read(buf: ByteArray, offset: Int, length: Int): Int {
                val next = queue.poll(15, TimeUnit.MILLISECONDS) ?: return 0
                val n = minOf(length, next.size)
                System.arraycopy(next, 0, buf, offset, n)
                return n
            }

            override fun release() {}
        }

        val resumedLatch = CountDownLatch(1)
        val chunksAfterRecovery = AtomicInteger(0)
        val inRecoveryPhase = java.util.concurrent.atomic.AtomicBoolean(false)
        val sink = object : CarAudioSink {
            override val sampleRate = 48_000
            override val channelCount = 2
            @Volatile override var started = false
            override val hasRoom = true
            override fun startPlayback() {
                started = true
            }

            override fun stopPlayback() {
                started = false
            }

            override fun sendPcm(buf: ByteArray, offset: Int, length: Int, timestampUs: Long): Boolean {
                if (inRecoveryPhase.get() && chunksAfterRecovery.incrementAndGet() >= 2) {
                    resumedLatch.countDown()
                }
                return true
            }
        }

        val streamer = CarAudioStreamer(
            source = source,
            sink = sink,
            focus = focus,
            silenceMs = 5_000L,
            clockMs = System::currentTimeMillis,
            clockNanos = System::nanoTime,
            setThreadPriority = {},
        )
        try {
            streamer.start()
            // Start streaming with granted focus
            focus.onAudioFocus(
                AudioFocusNotification.newBuilder()
                    .setFocusState(AudioFocusStateType.AUDIO_FOCUS_STATE_GAIN)
                    .setUnsolicited(false)
                    .build(),
            )
            repeat(6) { queue.add(tone) }
            Thread.sleep(80)

            // Car revokes focus mid-stream
            focus.onAudioFocus(
                AudioFocusNotification.newBuilder()
                    .setFocusState(AudioFocusStateType.AUDIO_FOCUS_STATE_LOSS)
                    .setUnsolicited(true)
                    .build(),
            )
            repeat(4) { queue.add(tone) }
            Thread.sleep(80)
            assertFalse("Sink should stop when focus is lost", sink.started)

            // User taps Play -> nudgeFocus re-requests RELEASE + GAIN, car grants -> streaming resumes!
            sent.clear()
            inRecoveryPhase.set(true)
            streamer.nudgeFocus(forceRearm = true)
            assertTrue(AudioFocusRequestType.AUDIO_FOCUS_RELEASE in sent)
            assertTrue(AudioFocusRequestType.AUDIO_FOCUS_GAIN in sent)

            focus.onAudioFocus(
                AudioFocusNotification.newBuilder()
                    .setFocusState(AudioFocusStateType.AUDIO_FOCUS_STATE_GAIN)
                    .setUnsolicited(false)
                    .build(),
            )
            repeat(10) {
                queue.add(tone)
                Thread.sleep(10)
            }
            assertTrue("Streaming should resume after nudgeFocus and car GAIN", resumedLatch.await(3, TimeUnit.SECONDS))
        } finally {
            streamer.stop()
            focus.close()
        }
    }

    @Test
    fun bluetoothA2dpDeviceSelectionMatchesCarAndIgnoresHeadphones() {
        val buds = CarBluetoothMediaManager.BtCandidate(
            address = "11:22:33:44:55:66",
            name = "Pixel Buds Pro",
            deviceClass = BluetoothClass.Device.AUDIO_VIDEO_WEARABLE_HEADSET,
        )
        val car = CarBluetoothMediaManager.BtCandidate(
            address = "AA:BB:CC:DD:EE:FF",
            name = "My Civic",
            deviceClass = BluetoothClass.Device.AUDIO_VIDEO_CAR_AUDIO,
        )

        // 1. Exact MAC match from AAP BluetoothService wins
        assertEquals(
            car,
            CarBluetoothMediaManager.selectCarA2dpDevice(
                connected = listOf(buds, car),
                carBtAddress = "aa:bb:cc:dd:ee:ff",
                headUnitName = "Honda Civic",
            ),
        )

        // 2. Head-unit name match when MAC isn't advertised
        assertEquals(
            car,
            CarBluetoothMediaManager.selectCarA2dpDevice(
                connected = listOf(buds, car),
                carBtAddress = null,
                headUnitName = "Honda Civic",
            ),
        )

        // 3. Car audio device class match when name differs
        assertEquals(
            car,
            CarBluetoothMediaManager.selectCarA2dpDevice(
                connected = listOf(buds, car),
                carBtAddress = null,
                headUnitName = "Head unit",
            ),
        )

        // 4. Random headphones alone are NOT disconnected
        assertEquals(
            null,
            CarBluetoothMediaManager.selectCarA2dpDevice(
                connected = listOf(buds),
                carBtAddress = "AA:BB:CC:DD:EE:FF",
                headUnitName = "Honda Civic",
            ),
        )
    }

    @Test
    fun playbackCaptureUsagesStrictlyMatchAndroidPolicy() {
        val usages = com.carclock.auto.audio.PlaybackCapturePcmSource.ALLOWED_CAPTURE_USAGES.toSet()
        assertEquals(
            setOf(
                android.media.AudioAttributes.USAGE_MEDIA,
                android.media.AudioAttributes.USAGE_GAME,
                android.media.AudioAttributes.USAGE_UNKNOWN,
            ),
            usages,
        )
    }

    @Test
    fun streamerDoesNotReportAudibleBeforeCarFocusIsGranted() {
        val chunkSize = CarAudioStreamer.chunkBytes(48_000, 2)
        val queue = LinkedBlockingQueue<ByteArray>()
        val audibleEvents = CopyOnWriteArrayList<Boolean>()
        val focus = CarAudioFocus(
            sendRequest = { _, _ -> /* Never grant focus */ },
            scheduler = object : CarAudioFocus.Scheduler {
                override fun postDelayed(delayMs: Long, task: Runnable) {}
                override fun cancel(task: Runnable) {}
            },
            clockMs = System::currentTimeMillis,
        )
        val sink = object : CarAudioSink {
            override val sampleRate = 48_000
            override val channelCount = 2
            @Volatile override var started = false
            override val hasRoom = true
            override fun startPlayback() {
                started = true
            }

            override fun stopPlayback() {
                started = false
            }

            override fun sendPcm(buf: ByteArray, offset: Int, length: Int, timestampUs: Long) = true
        }
        val source = object : PcmSource {
            override fun start() = true
            override fun read(buf: ByteArray, offset: Int, length: Int): Int {
                val next = queue.poll(15, TimeUnit.MILLISECONDS) ?: return 0
                val n = minOf(length, next.size)
                System.arraycopy(next, 0, buf, offset, n)
                return n
            }

            override fun release() {}
        }

        val streamer = CarAudioStreamer(
            source = source,
            sink = sink,
            focus = focus,
            silenceMs = 2_000L,
            onAudibleChanged = { audibleEvents += it },
            clockMs = System::currentTimeMillis,
            clockNanos = System::nanoTime,
            setThreadPriority = {},
        )
        try {
            streamer.start()
            val tone = generateToneChunk(48_000, 2, chunkSize)
            repeat(8) { queue.add(tone) }
            Thread.sleep(100)
            assertFalse("Phone speaker must NOT be muted before car grants audio focus", audibleEvents.contains(true))
            assertFalse("Sink must NOT start without car audio focus", sink.started)
        } finally {
            streamer.stop()
            focus.close()
        }
    }

    @Test
    fun audioOutputModePrefValueRoundTripAndDefault() {
        assertEquals(
            com.carclock.auto.audio.CarAudioOutputMode.USB_AAP,
            com.carclock.auto.audio.CarAudioOutputMode.fromPrefValue(null),
        )
        assertEquals(
            com.carclock.auto.audio.CarAudioOutputMode.USB_AAP,
            com.carclock.auto.audio.CarAudioOutputMode.fromPrefValue("unknown"),
        )
        for (mode in com.carclock.auto.audio.CarAudioOutputMode.entries) {
            assertEquals(mode, com.carclock.auto.audio.CarAudioOutputMode.fromPrefValue(mode.prefValue))
        }
    }

    @Test
    fun bluetoothAudioOutputModePolicyDisablesUsbCaptureAndKeepsCarA2dp() {
        val allApps = com.carclock.auto.audio.CarAudioOutputMode.USB_ALL_APPS
        val usb = com.carclock.auto.audio.CarAudioOutputMode.USB_AAP
        val bt = com.carclock.auto.audio.CarAudioOutputMode.BLUETOOTH

        // All-App USB (REMOTE_SUBMIX) runs USB capture, uses shell submix, does NOT mute STREAM_MUSIC
        // (REMOTE_SUBMIX silences the speaker natively), suppresses car BT A2DP when enabled, hides
        // MediaProjection notification prompt, and pauses on unsolicited AAP focus loss.
        assertTrue(com.carclock.auto.audio.CarAudioRoutingPrefs.shouldRunUsbAudioCapture(allApps))
        assertTrue(com.carclock.auto.audio.CarAudioRoutingPrefs.usesSubmixShellCapture(allApps))
        assertFalse(com.carclock.auto.audio.CarAudioRoutingPrefs.shouldUsePhoneSpeakerMuter(allApps))
        assertTrue(com.carclock.auto.audio.CarAudioRoutingPrefs.shouldSuppressCarBluetoothA2dp(allApps, stopBtMediaEnabled = true))
        assertFalse(com.carclock.auto.audio.CarAudioRoutingPrefs.shouldSuppressCarBluetoothA2dp(allApps, stopBtMediaEnabled = false))
        assertFalse(
            com.carclock.auto.audio.CarAudioRoutingPrefs.shouldShowCaptureNotificationAction(
                mode = allApps,
                connected = true,
                audioCaptureAuthorized = false,
            ),
        )
        assertTrue(com.carclock.auto.audio.CarAudioRoutingPrefs.shouldPauseMediaOnUnsolicitedAapFocusLoss(allApps))

        // USB AAP mode allows capture, uses PhoneAudioMuter, A2DP suppression (when enabled), capture prompt, and AAP focus-loss pause.
        assertTrue(com.carclock.auto.audio.CarAudioRoutingPrefs.shouldRunUsbAudioCapture(usb))
        assertFalse(com.carclock.auto.audio.CarAudioRoutingPrefs.usesSubmixShellCapture(usb))
        assertTrue(com.carclock.auto.audio.CarAudioRoutingPrefs.shouldUsePhoneSpeakerMuter(usb))
        assertTrue(com.carclock.auto.audio.CarAudioRoutingPrefs.shouldSuppressCarBluetoothA2dp(usb, stopBtMediaEnabled = true))
        assertFalse(com.carclock.auto.audio.CarAudioRoutingPrefs.shouldSuppressCarBluetoothA2dp(usb, stopBtMediaEnabled = false))
        assertTrue(
            com.carclock.auto.audio.CarAudioRoutingPrefs.shouldShowCaptureNotificationAction(
                mode = usb,
                connected = true,
                audioCaptureAuthorized = false,
            ),
        )
        assertFalse(
            com.carclock.auto.audio.CarAudioRoutingPrefs.shouldShowCaptureNotificationAction(
                mode = usb,
                connected = true,
                audioCaptureAuthorized = true,
            ),
        )
        assertTrue(com.carclock.auto.audio.CarAudioRoutingPrefs.shouldPauseMediaOnUnsolicitedAapFocusLoss(usb))

        // Bluetooth mode disables USB capture, never mutes phone, never suppresses car A2DP, hides the
        // MediaProjection notification nag, and ignores unsolicited AAP focus loss so Spotify keeps playing over BT!
        assertFalse(com.carclock.auto.audio.CarAudioRoutingPrefs.shouldRunUsbAudioCapture(bt))
        assertFalse(com.carclock.auto.audio.CarAudioRoutingPrefs.usesSubmixShellCapture(bt))
        assertFalse(com.carclock.auto.audio.CarAudioRoutingPrefs.shouldUsePhoneSpeakerMuter(bt))
        assertFalse(com.carclock.auto.audio.CarAudioRoutingPrefs.shouldSuppressCarBluetoothA2dp(bt, stopBtMediaEnabled = true))
        assertFalse(com.carclock.auto.audio.CarAudioRoutingPrefs.shouldSuppressCarBluetoothA2dp(bt, stopBtMediaEnabled = false))
        assertFalse(
            com.carclock.auto.audio.CarAudioRoutingPrefs.shouldShowCaptureNotificationAction(
                mode = bt,
                connected = true,
                audioCaptureAuthorized = false,
            ),
        )
        assertFalse(com.carclock.auto.audio.CarAudioRoutingPrefs.shouldPauseMediaOnUnsolicitedAapFocusLoss(bt))
    }

    @Test
    fun submixProtocolRoundTripAndSecurityChecks() {
        val token = com.carclock.auto.audio.shell.SubmixProtocol.generateToken()
        assertEquals(com.carclock.auto.audio.shell.SubmixProtocol.TOKEN_HEX_LEN, token.length)
        assertTrue(token.all { it in '0'..'9' || it in 'a'..'f' })
        assertTrue(com.carclock.auto.audio.shell.SubmixProtocol.tokensMatch(token, token))
        assertFalse(com.carclock.auto.audio.shell.SubmixProtocol.tokensMatch(token, "0".repeat(32)))
        assertFalse(com.carclock.auto.audio.shell.SubmixProtocol.tokensMatch(token, "short"))

        val reqOut = java.io.ByteArrayOutputStream()
        val original = com.carclock.auto.audio.shell.SubmixProtocol.Request(
            command = com.carclock.auto.audio.shell.SubmixProtocol.CMD_STREAM,
            sampleRate = 48_000,
            channelCount = 2,
            token = token,
        )
        com.carclock.auto.audio.shell.SubmixProtocol.writeRequest(reqOut, original)
        val decoded = com.carclock.auto.audio.shell.SubmixProtocol.readRequest(
            java.io.ByteArrayInputStream(reqOut.toByteArray()),
        )
        assertEquals(original, decoded)

        // Bad magic is rejected cleanly as null
        assertEquals(
            null,
            com.carclock.auto.audio.shell.SubmixProtocol.readRequest(
                java.io.ByteArrayInputStream(ByteArray(48) { 0x42 }),
            ),
        )

        // OK and error responses round-trip cleanly
        val okOut = java.io.ByteArrayOutputStream()
        com.carclock.auto.audio.shell.SubmixProtocol.writeResponse(okOut, ok = true, message = "STREAMING 48000Hz 2ch")
        val okResp = com.carclock.auto.audio.shell.SubmixProtocol.readResponse(java.io.ByteArrayInputStream(okOut.toByteArray()))
        assertTrue(okResp.ok)
        assertEquals("STREAMING 48000Hz 2ch", okResp.message)

        val errOut = java.io.ByteArrayOutputStream()
        com.carclock.auto.audio.shell.SubmixProtocol.writeResponse(errOut, ok = false, message = "Invalid session token")
        val errResp = com.carclock.auto.audio.shell.SubmixProtocol.readResponse(java.io.ByteArrayInputStream(errOut.toByteArray()))
        assertFalse(errResp.ok)
        assertEquals("Invalid session token", errResp.message)

        // Launch command contains app_process, ShellAudioHelper entry point, and token
        val launchCmd = com.carclock.auto.audio.shell.SubmixProtocol.buildLaunchCommand(
            apkPath = "/data/app/com.carclock.auto/base.apk",
            token = token,
        )
        assertTrue(launchCmd.contains("app_process /system/bin com.carclock.auto.audio.shell.ShellAudioHelper"))
        assertTrue(launchCmd.contains(token))
        assertTrue(launchCmd.contains("setsid"))

        val pcCmd = com.carclock.auto.audio.shell.SubmixProtocol.buildManualPcAdbCommand("com.carclock.auto", token)
        assertTrue(pcCmd.startsWith("adb shell "))
        assertTrue(pcCmd.contains("pm path"))
        assertTrue(pcCmd.contains(token))
    }

    private fun generateToneChunk(rate: Int, channels: Int, bytes: Int): ByteArray {
        val out = ByteArray(bytes)
        val frames = bytes / (2 * channels)
        var pos = 0
        for (i in 0 until frames) {
            val sample = (sin(2.0 * PI * 440.0 * i / rate) * 12_000.0).toInt().toShort()
            for (c in 0 until channels) {
                out[pos++] = (sample.toInt() and 0xFF).toByte()
                out[pos++] = ((sample.toInt() ushr 8) and 0xFF).toByte()
            }
        }
        return out
    }
}
