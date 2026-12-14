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
            mic.openMic()
            assertTrue("Head unit should open mic", huMicOpenedLatch.await(5, TimeUnit.SECONDS))
            assertTrue("Phone should receive mic opened confirmation", micOpenedLatch.await(5, TimeUnit.SECONDS))
            mic.closeMic()
            assertTrue("Head unit should close mic", huMicClosedLatch.await(5, TimeUnit.SECONDS))
        } finally {
            hu.close("test done")
            phone.stop()
        }
    }
}
