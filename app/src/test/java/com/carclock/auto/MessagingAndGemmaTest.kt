package com.carclock.auto

import aap_protobuf.service.control.message.ServiceDiscoveryResponseOuterClass.ServiceDiscoveryResponse
import aap_protobuf.service.media.shared.message.AudioConfigurationOuterClass.AudioConfiguration
import aap_protobuf.service.media.sink.message.AudioStreamTypeOuterClass.AudioStreamType
import com.carclock.auto.messaging.CarMessageStore
import com.carclock.auto.messaging.CarMessageStore.ChannelType
import com.carclock.auto.messaging.CarMessageStore.ConversationThread
import com.carclock.auto.messaging.CarMessageStore.MessageLine
import com.carclock.auto.speech.GeminiNanoSpeechEngine
import com.carclock.auto.speech.GeminiNanoSpeechEngine.SpeechMode
import com.carclock.auto.speech.WavEncoder
import net.prototux.aare.aap.AapLog
import net.prototux.aare.aap.AapSession
import net.prototux.aare.aap.PhoneDescription
import net.prototux.aare.aap.PhoneIdentity
import net.prototux.aare.aap.ServiceChannel
import net.prototux.aare.aap.SessionOptions
import net.prototux.aare.aap.SocketTransport
import net.prototux.aare.aap.cert.SelfSignedCertificate
import net.prototux.aare.aap.channels.MicrophoneChannel
import net.prototux.aare.headunit.HeadUnit
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertTrue
import org.junit.Test
import java.net.InetAddress
import java.net.ServerSocket
import java.net.Socket
import java.nio.ByteBuffer
import java.nio.ByteOrder
import java.util.concurrent.CountDownLatch
import java.util.concurrent.TimeUnit
import java.util.concurrent.atomic.AtomicReference

class MessagingAndGemmaTest {

    @Test
    fun classifiesWhatsAppAndSmsPackages() {
        assertEquals(ChannelType.WHATSAPP, CarMessageStore.classifyChannel("com.whatsapp", "WhatsApp"))
        assertEquals(ChannelType.WHATSAPP, CarMessageStore.classifyChannel("com.whatsapp.w4b", "WhatsApp Business"))
        assertEquals(ChannelType.SMS, CarMessageStore.classifyChannel("com.google.android.apps.messaging", "Messages"))
        assertEquals(ChannelType.SMS, CarMessageStore.classifyChannel("com.samsung.android.messaging", "Messages"))
        assertEquals(ChannelType.OTHER, CarMessageStore.classifyChannel("org.telegram.messenger", "Telegram"))
    }

    @Test
    fun formatsSpokenSummaryForDirectAndGroupChatsAndFiltersByChannel() {
        val wa = ConversationThread(
            key = "wa-1",
            packageName = "com.whatsapp",
            appLabel = "WhatsApp",
            channel = ChannelType.WHATSAPP,
            title = "Family Chat",
            isGroup = true,
            messages = listOf(
                MessageLine("Alex", "Dinner is ready", 1000L),
                MessageLine("Sam", "See you soon", 2000L),
            ),
            lastTimeMs = 2000L,
            canReply = true,
            canMarkRead = true,
        )
        val sms = ConversationThread(
            key = "sms-1",
            packageName = "com.google.android.apps.messaging",
            appLabel = "Messages",
            channel = ChannelType.SMS,
            title = "Jordan",
            isGroup = false,
            messages = listOf(MessageLine("Jordan", "Running 5 mins late", 3000L)),
            lastTimeMs = 3000L,
            canReply = true,
            canMarkRead = true,
        )

        assertEquals(
            "WhatsApp message from Family Chat. Alex says: Dinner is ready. Sam says: See you soon",
            CarMessageStore.formatSpokenSummary(wa),
        )
        assertEquals(
            "Text message from Jordan. Running 5 mins late",
            CarMessageStore.formatSpokenSummary(sms),
        )
        assertEquals(1, CarMessageStore.filterByChannel(listOf(wa, sms), ChannelType.WHATSAPP).size)
        assertEquals(1, CarMessageStore.filterByChannel(listOf(wa, sms), ChannelType.SMS).size)
        assertEquals(2, CarMessageStore.filterByChannel(listOf(wa, sms), null).size)
    }

    @Test
    fun encodesValid16kMonoWavAndResamplesAndMetersLevel() {
        val pcm48k = ByteArray(48_000 * 2 / 10) // 100ms at 48 kHz mono 16-bit
        // Fill with a square wave
        for (i in pcm48k.indices step 2) {
            val v: Short = if ((i / 20) % 2 == 0) 8000 else -8000
            pcm48k[i] = (v.toInt() and 0xFF).toByte()
            pcm48k[i + 1] = ((v.toInt() ushr 8) and 0xFF).toByte()
        }

        val pcm16k = WavEncoder.resampleMonoPcm16(pcm48k, fromRate = 48_000, toRate = 16_000)
        assertEquals(16_000 * 2 / 10, pcm16k.size)

        val wav = WavEncoder.encodePcm16ToWav(pcm16k, sampleRate = 16_000, channels = 1)
        assertEquals(WavEncoder.WAV_HEADER_BYTES + pcm16k.size, wav.size)
        assertEquals("RIFF", String(wav, 0, 4, Charsets.US_ASCII))
        assertEquals("WAVE", String(wav, 8, 4, Charsets.US_ASCII))
        assertEquals("fmt ", String(wav, 12, 4, Charsets.US_ASCII))
        assertEquals("data", String(wav, 36, 4, Charsets.US_ASCII))

        val bb = ByteBuffer.wrap(wav).order(ByteOrder.LITTLE_ENDIAN)
        assertEquals(1.toShort(), bb.getShort(20)) // PCM
        assertEquals(1.toShort(), bb.getShort(22)) // mono
        assertEquals(16_000, bb.getInt(24)) // sample rate
        assertEquals(16.toShort(), bb.getShort(34)) // bits per sample
        assertEquals(pcm16k.size, bb.getInt(40)) // data size

        assertEquals(0f, WavEncoder.computeNormalizedLevel(ByteArray(320)), 0.001f)
        assertTrue(WavEncoder.computeNormalizedLevel(pcm16k) > 0.5f)
    }

    @Test
    fun buildsAndSanitizesGeminiNanoCleanupTranscripts() {
        val prompt = GeminiNanoSpeechEngine.buildCleanupPrompt("um hey I'll be there in like five minutes")
        assertTrue(prompt.contains("filler words"))
        assertTrue(prompt.contains("um hey I'll be there in like five minutes"))

        assertEquals(
            "On my way home now.",
            GeminiNanoSpeechEngine.sanitizeCleanedTranscript("Cleaned text: \"On my way home now.\"", "um on my way home now"),
        )
        assertEquals(
            "See you at seven",
            GeminiNanoSpeechEngine.sanitizeCleanedTranscript("  Reply: 'See   you at seven'  ", "see you at seven"),
        )
        assertEquals(
            "raw fallback text",
            GeminiNanoSpeechEngine.sanitizeCleanedTranscript("   ", "raw fallback text"),
        )
        val hallucinatedEssay = "word ".repeat(200)
        assertEquals(
            "On my way",
            GeminiNanoSpeechEngine.sanitizeCleanedTranscript(hallucinatedEssay, "On my way"),
        )
    }

    @Test
    fun combinesStreamingSegmentsNormalizesLevelsAndLabelsModes() {
        assertEquals(
            "Hey I am almost home",
            GeminiNanoSpeechEngine.combineTranscriptSegments(listOf("Hey", "  I am  "), "almost   home "),
        )
        assertEquals("Only partial", GeminiNanoSpeechEngine.combineTranscriptSegments(emptyList(), "Only partial"))
        assertEquals(0.05f, GeminiNanoSpeechEngine.normalizeAudioLevel(0), 0.001f)
        assertEquals(0.50f, GeminiNanoSpeechEngine.normalizeAudioLevel(50), 0.001f)
        assertEquals(1.0f, GeminiNanoSpeechEngine.normalizeAudioLevel(150), 0.001f)

        assertEquals("Gemini Nano ASR + Cleanup", GeminiNanoSpeechEngine.buildEngineLabel(SpeechMode.ADVANCED, true))
        assertEquals("Gemini Nano ASR (MODE_ADVANCED)", GeminiNanoSpeechEngine.buildEngineLabel(SpeechMode.ADVANCED, false))
        assertEquals("On-Device ASR + Gemini Nano Cleanup", GeminiNanoSpeechEngine.buildEngineLabel(SpeechMode.BASIC, true))
        assertEquals("On-Device ASR (MODE_BASIC)", GeminiNanoSpeechEngine.buildEngineLabel(SpeechMode.BASIC, false))
        assertEquals("Android On-Device + Gemini Nano Cleanup", GeminiNanoSpeechEngine.buildEngineLabel(SpeechMode.ANDROID_ON_DEVICE, true))
        assertEquals("Android On-Device Speech", GeminiNanoSpeechEngine.buildEngineLabel(SpeechMode.ANDROID_ON_DEVICE, false))
        assertEquals("Android Speech + Gemini Nano Cleanup", GeminiNanoSpeechEngine.buildEngineLabel(SpeechMode.ANDROID_PLATFORM, true))
        assertEquals("Android SpeechRecognizer", GeminiNanoSpeechEngine.buildEngineLabel(SpeechMode.ANDROID_PLATFORM, false))
    }

    @Test
    fun normalizesLocalesWithUnicodeExtensionsAndBuildsDiagnostics() {
        val withRegionalPrefs = java.util.Locale.forLanguageTag("en-US-u-fw-mon-mu-celsius")
        assertEquals("en-US", GeminiNanoSpeechEngine.sanitizeLocale(withRegionalPrefs).toLanguageTag())
        assertEquals(
            listOf("en-US"),
            GeminiNanoSpeechEngine.resolveCandidateLocales(withRegionalPrefs).map { it.toLanguageTag() },
        )

        val enCaWithPrefs = java.util.Locale.forLanguageTag("en-CA-u-hc-h23")
        assertEquals(
            listOf("en-CA", "en-US"),
            GeminiNanoSpeechEngine.resolveCandidateLocales(enCaWithPrefs).map { it.toLanguageTag() },
        )

        val diag = GeminiNanoSpeechEngine.buildDiagnosticSummary(
            ttsVersion = 210665800L,
            aicoreVersion = 12345L,
            localeTag = "en-US",
            advancedSummary = "UNAVAILABLE (en-US)",
            basicSummary = "error: PERMISSION_DENIED",
            promptSummary = "AVAILABLE",
        )
        assertTrue(diag.contains("needs >=210665810"))
        assertTrue(diag.contains("AICore: v12345"))
        assertTrue(diag.contains("Basic=error: PERMISSION_DENIED"))
        assertTrue(diag.contains("Prompt=AVAILABLE"))
    }

    @Test
    fun endToEndAapCarMicrophoneChannelOpensAgainstHeadUnit() {
        val phoneId = SelfSignedCertificate.generate("CarClock Mic Phone")
            .let { PhoneIdentity(it.certificate, it.keyPair.private) }
        val huId = SelfSignedCertificate.generate("CarClock Mic HU")
            .let { PhoneIdentity(it.certificate, it.keyPair.private) }

        val loopback = InetAddress.getLoopbackAddress()
        val server = ServerSocket(0, 1, loopback)
        val huSocket = Socket(loopback, server.localPort)
        val phoneSocket = server.accept()
        server.close()

        val micReadyLatch = CountDownLatch(1)
        val micOpenedLatch = CountDownLatch(1)
        val huMicOpenedLatch = CountDownLatch(1)
        val huMicClosedLatch = CountDownLatch(1)
        val micChannelRef = AtomicReference<MicrophoneChannel?>(null)

        val log = object : AapLog {
            override fun i(msg: String) {}
            override fun w(msg: String, t: Throwable?) {}
            override fun e(msg: String, t: Throwable?) {}
        }

        val phone = AapSession(
            transport = SocketTransport(phoneSocket),
            identity = phoneId,
            phone = PhoneDescription("Test Phone", "CarClock Auto"),
            callbacks = object : AapSession.Callbacks {
                override fun onServiceDiscovery(
                    session: AapSession,
                    response: ServiceDiscoveryResponse,
                ): List<ServiceChannel> {
                    val micSvc = response.channelsList.firstOrNull { it.hasMediaSourceService() }
                    assertNotNull("Head unit should offer Microphone media source", micSvc)
                    val ch = MicrophoneChannel(
                        micSvc!!,
                        object : MicrophoneChannel.Listener {
                            override fun onMicReady(config: AudioConfiguration?) {
                                micReadyLatch.countDown()
                            }

                            override fun onMicOpened(ok: Boolean) {
                                if (ok) micOpenedLatch.countDown()
                            }

                            override fun onMicData(data: ByteArray, offset: Int, length: Int, timestampUs: Long) {}
                        },
                    )
                    micChannelRef.set(ch)
                    return listOf(ch)
                }

                override fun onClosed(session: AapSession, reason: String, error: Throwable?) {}
            },
            log = log,
            options = SessionOptions(sendPings = false, pins = null),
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
                override fun audioStart(stream: AudioStreamType, config: AudioConfiguration) {}
                override fun audio(stream: AudioStreamType, data: ByteArray, offset: Int, length: Int) {}
                override fun audioStop(stream: AudioStreamType) {}
                override fun micOpened() { huMicOpenedLatch.countDown() }
                override fun micClosed() { huMicClosedLatch.countDown() }
                override fun navigation(text: String) {}
                override fun nowPlaying(text: String) {}
                override fun phone(text: String) {}
                override fun closed(reason: String) {}
            },
        )

        try {
            phone.start()
            hu.start()

            assertTrue("Mic channel should become ready", micReadyLatch.await(5, TimeUnit.SECONDS))
            val mic = micChannelRef.get()!!
            phone.voiceSession(true)
            mic.openMic()
            assertTrue("Head unit should open mic", huMicOpenedLatch.await(5, TimeUnit.SECONDS))
            assertTrue("Phone should receive mic opened confirmation", micOpenedLatch.await(5, TimeUnit.SECONDS))
            mic.closeMic()
            phone.voiceSession(false)
            assertTrue("Head unit should close mic", huMicClosedLatch.await(5, TimeUnit.SECONDS))
        } finally {
            hu.close("test done")
            phone.stop()
        }
    }

    @Test
    fun downmixesStereoCarMicPcmAndDetectsDigitalSilence() {
        // 2 stereo frames: L=1000, R=3000 -> avg=2000; L=-4000, R=0 -> avg=-2000
        val stereo = ByteArray(8)
        val bb = ByteBuffer.wrap(stereo).order(ByteOrder.LITTLE_ENDIAN)
        bb.putShort(1000).putShort(3000).putShort(-4000).putShort(0)

        val mono = WavEncoder.downmixToMonoPcm16(stereo, offset = 0, length = stereo.size, channels = 2)
        assertEquals(4, mono.size)
        val outBb = ByteBuffer.wrap(mono).order(ByteOrder.LITTLE_ENDIAN)
        assertEquals(2000.toShort(), outBb.getShort(0))
        assertEquals((-2000).toShort(), outBb.getShort(2))

        // Mono passthrough preserves bytes and trims odd trailing byte
        val monoIn = byteArrayOf(0x10, 0x00, 0x20, 0x00, 0x7F)
        val monoPass = WavEncoder.downmixToMonoPcm16(monoIn, offset = 0, length = monoIn.size, channels = 1)
        assertEquals(4, monoPass.size)

        // Digital silence vs non-zero audio detection
        org.junit.Assert.assertFalse(WavEncoder.hasNonZeroSamples(ByteArray(64)))
        assertTrue(WavEncoder.hasNonZeroSamples(mono))
    }

    @Test
    fun resolvesMicSourcePreferenceDiagnosesCarMicFailuresAndFallback() {
        assertEquals(
            GeminiNanoSpeechEngine.MicSourcePreference.AUTO,
            GeminiNanoSpeechEngine.MicSourcePreference.fromId("unknown"),
        )
        assertEquals(
            GeminiNanoSpeechEngine.MicSourcePreference.PHONE_ONLY,
            GeminiNanoSpeechEngine.MicSourcePreference.fromId("phone"),
        )
        assertEquals(
            GeminiNanoSpeechEngine.MicSourcePreference.CAR_ONLY,
            GeminiNanoSpeechEngine.MicSourcePreference.fromId("car"),
        )

        // Effective source resolution
        assertTrue(GeminiNanoSpeechEngine.resolveEffectiveMicSource(GeminiNanoSpeechEngine.MicSourcePreference.AUTO, carMicAvailable = true))
        org.junit.Assert.assertFalse(GeminiNanoSpeechEngine.resolveEffectiveMicSource(GeminiNanoSpeechEngine.MicSourcePreference.AUTO, carMicAvailable = false))
        org.junit.Assert.assertFalse(GeminiNanoSpeechEngine.resolveEffectiveMicSource(GeminiNanoSpeechEngine.MicSourcePreference.PHONE_ONLY, carMicAvailable = true))
        assertTrue(GeminiNanoSpeechEngine.resolveEffectiveMicSource(GeminiNanoSpeechEngine.MicSourcePreference.CAR_ONLY, carMicAvailable = true))

        // Refused by head unit
        val refused = GeminiNanoSpeechEngine.CarMicSessionStats(opened = false, responseStatus = -254)
        assertTrue(GeminiNanoSpeechEngine.diagnoseCarMicFailure(refused)!!.contains("-254"))
        assertTrue(GeminiNanoSpeechEngine.shouldFallbackToPhoneMic(refused, null))

        // Opened but 0 packets
        val noPackets = GeminiNanoSpeechEngine.CarMicSessionStats(opened = true, responseStatus = 0, packetsReceived = 0)
        assertTrue(GeminiNanoSpeechEngine.diagnoseCarMicFailure(noPackets)!!.contains("0 audio packets"))
        assertTrue(GeminiNanoSpeechEngine.shouldFallbackToPhoneMic(noPackets, null))

        // Digital zero-fill silence
        val allZeros = GeminiNanoSpeechEngine.CarMicSessionStats(opened = true, packetsReceived = 50, bytesReceived = 32_000, nonZeroPackets = 0)
        assertTrue(GeminiNanoSpeechEngine.diagnoseCarMicFailure(allZeros)!!.contains("digital silence"))
        assertTrue(GeminiNanoSpeechEngine.shouldFallbackToPhoneMic(allZeros, null))

        // Healthy car mic audio with ML Kit INVALID_REQUEST should trigger fallback in AUTO mode
        val healthyStats = GeminiNanoSpeechEngine.CarMicSessionStats(
            opened = true,
            packetsReceived = 60,
            bytesReceived = 38_400,
            nonZeroPackets = 60,
            peakRms = 0.42f,
        )
        org.junit.Assert.assertNull(GeminiNanoSpeechEngine.diagnoseCarMicFailure(healthyStats))
        org.junit.Assert.assertFalse(GeminiNanoSpeechEngine.shouldFallbackToPhoneMic(healthyStats, "No speech detected"))
        assertTrue(GeminiNanoSpeechEngine.shouldFallbackToPhoneMic(healthyStats, "ERROR_TYPE_INVALID_REQUEST"))
    }

    @Test
    fun leadingSilenceGateTrimsSilenceAndPreservesPreRollOnSpeechOnset() {
        val gate = GeminiNanoSpeechEngine.LeadingSilenceGate(
            onsetRmsThreshold = 0.025f,
            maxPreRollBytes = 16,
        )
        val quiet1 = byteArrayOf(1, 0, 1, 0, 1, 0, 1, 0) // 8 bytes
        val quiet2 = byteArrayOf(2, 0, 2, 0, 2, 0, 2, 0) // 8 bytes
        val quiet3 = byteArrayOf(3, 0, 3, 0, 3, 0, 3, 0) // 8 bytes (evicts quiet1)
        val voice = byteArrayOf(0, 40, 0, 40, 0, 40, 0, 40)

        assertTrue(gate.offer(quiet1, rms = 0.005f).isEmpty())
        assertTrue(gate.offer(quiet2, rms = 0.005f).isEmpty())
        assertTrue(gate.offer(quiet3, rms = 0.010f).isEmpty())
        org.junit.Assert.assertFalse(gate.opened)

        // Voice onset flushes only the bounded rolling pre-roll (quiet2 + quiet3) followed by voice
        val flushed = gate.offer(voice, rms = 0.08f)
        assertTrue(gate.opened)
        assertEquals(3, flushed.size)
        assertEquals(2.toByte(), flushed[0][0])
        assertEquals(3.toByte(), flushed[1][0])
        assertEquals(40.toByte(), flushed[2][1])

        // Subsequent chunks pass straight through even if quiet
        val tail = gate.offer(quiet1, rms = 0.001f)
        assertEquals(1, tail.size)
    }

    @Test
    fun carAudioFocusRequestsTransientVoiceFocusWithoutDroppingActiveMedia() {
        val sent = mutableListOf<aap_protobuf.service.control.message.AudioFocusRequestTypeOuterClass.AudioFocusRequestType>()
        val focus = com.carclock.auto.audio.CarAudioFocus(
            sendRequest = { type, _ -> sent += type },
            scheduler = object : com.carclock.auto.audio.CarAudioFocus.Scheduler {
                override fun postDelayed(delayMs: Long, task: Runnable) {}
                override fun cancel(task: Runnable) {}
            },
            clockMs = { 0L },
        )

        // When media is NOT playing: voice session requests GAIN_TRANSIENT and releases on close
        focus.requestVoiceSession(true)
        focus.requestVoiceSession(false)
        assertEquals(
            listOf(
                aap_protobuf.service.control.message.AudioFocusRequestTypeOuterClass.AudioFocusRequestType.AUDIO_FOCUS_GAIN_TRANSIENT,
                aap_protobuf.service.control.message.AudioFocusRequestTypeOuterClass.AudioFocusRequestType.AUDIO_FOCUS_RELEASE,
            ),
            sent,
        )

        // When media IS wanted: closing voice session does NOT release focus
        sent.clear()
        focus.requestMedia(true)
        focus.requestVoiceSession(true)
        focus.requestVoiceSession(false)
        assertEquals(
            listOf(
                aap_protobuf.service.control.message.AudioFocusRequestTypeOuterClass.AudioFocusRequestType.AUDIO_FOCUS_GAIN,
                aap_protobuf.service.control.message.AudioFocusRequestTypeOuterClass.AudioFocusRequestType.AUDIO_FOCUS_GAIN_TRANSIENT,
            ),
            sent,
        )
    }
}
