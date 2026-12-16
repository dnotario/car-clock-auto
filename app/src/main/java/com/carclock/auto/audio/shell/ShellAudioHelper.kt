package com.carclock.auto.audio.shell

import android.annotation.SuppressLint
import android.annotation.TargetApi
import android.app.Application
import android.app.Instrumentation
import android.content.AttributionSource
import android.content.Context
import android.content.ContextWrapper
import android.content.pm.ApplicationInfo
import android.media.AudioAttributes
import android.media.AudioFormat
import android.media.AudioRecord
import android.media.MediaRecorder
import android.net.LocalServerSocket
import android.net.LocalSocket
import android.os.Build
import android.os.Looper
import android.os.Parcel
import android.os.Process
import java.io.IOException
import java.lang.ref.WeakReference
import java.util.concurrent.atomic.AtomicBoolean
import kotlin.system.exitProcess

/**
 * Lightweight standalone helper executed via `app_process` under Android's `shell` user (UID 2000),
 * started locally by CarClock Auto over Android 11+ Wireless Debugging (or manually via PC `adb`).
 *
 * Why this exists:
 * - Android's `shell` user holds `CAPTURE_AUDIO_OUTPUT`, allowing `AudioRecord` to open
 *   `MediaRecorder.AudioSource.REMOTE_SUBMIX` and capture **all** device media audio (including
 *   Spotify, Apple Music, Audible, podcasts, YouTube, and navigation TTS) regardless of each app's
 *   `allowAudioPlaybackCapture` opt-out.
 * - While idle (no car connected), this helper keeps ZERO `AudioRecord` open so the phone's normal
 *   speakers, calls, alarms, and Bluetooth behave untouched.
 * - The instant CarClock Auto connects to `@carclock-audio-submix` with the matching 128-bit
 *   session token, it starts `REMOTE_SUBMIX` capture and streams 16-bit signed LE PCM directly to
 *   `CarAudioStreamer`. The instant CarClock Auto closes the socket, `AudioRecord` is released.
 *
 * `ActivityThread` / `FakeContext` / Vivo `AudioRecord` initialization workarounds are adapted from
 * Genymobile's `scrcpy` server (Apache-2.0 license).
 */
object ShellAudioHelper {

    private const val SHELL_PACKAGE = "com.android.shell"

    @JvmStatic
    fun main(args: Array<String>) {
        var token = ""
        var socketName = SubmixProtocol.SOCKET_NAME
        for (arg in args) {
            when {
                arg.startsWith("--token=") -> token = arg.removePrefix("--token=")
                arg.startsWith("--socket=") -> socketName = arg.removePrefix("--socket=")
            }
        }
        if (token.length != SubmixProtocol.TOKEN_HEX_LEN) {
            System.err.println("ShellAudioHelper: missing or invalid --token")
            exitProcess(2)
        }

        // Prepare a main Looper and fake `com.android.shell` application context so AudioRecord
        // satisfies AppOps / AttributionSource checks on Android 11–16 (including Samsung & Vivo).
        prepareMainLooperSafely()
        ShellWorkarounds.apply()

        val server = bindServerSocketWithRetry(socketName)
        if (server == null) {
            System.err.println("ShellAudioHelper: could not bind abstract socket @$socketName")
            exitProcess(3)
        }

        val shutdown = AtomicBoolean(false)
        try {
            while (!shutdown.get()) {
                val client = try {
                    server.accept()
                } catch (_: IOException) {
                    break
                }
                handleClient(client, expectedToken = token, shutdownFlag = shutdown)
            }
        } finally {
            runCatching { server.close() }
            exitProcess(0)
        }
    }

    private fun bindServerSocketWithRetry(socketName: String): LocalServerSocket? {
        repeat(15) { attempt ->
            try {
                return LocalServerSocket(socketName)
            } catch (_: IOException) {
                if (attempt == 14) return null
                Thread.sleep(120L)
            }
        }
        return null
    }

    private fun handleClient(
        client: LocalSocket,
        expectedToken: String,
        shutdownFlag: AtomicBoolean,
    ) {
        try {
            client.soTimeout = 5_000
            val input = client.inputStream
            val output = client.outputStream
            val req = SubmixProtocol.readRequest(input) ?: return
            if (!SubmixProtocol.tokensMatch(expectedToken, req.token)) {
                SubmixProtocol.writeResponse(output, ok = false, message = "Invalid session token")
                return
            }

            when (req.command) {
                SubmixProtocol.CMD_PING -> {
                    SubmixProtocol.writeResponse(
                        output,
                        ok = true,
                        message = "READY pid=${Process.myPid()} uid=${Process.myUid()}",
                    )
                }

                SubmixProtocol.CMD_SHUTDOWN -> {
                    SubmixProtocol.writeResponse(output, ok = true, message = "BYE")
                    shutdownFlag.set(true)
                }

                SubmixProtocol.CMD_STREAM -> {
                    streamSubmixAudio(client, req.sampleRate, req.channelCount)
                }

                else -> {
                    SubmixProtocol.writeResponse(output, ok = false, message = "Unknown command ${req.command}")
                }
            }
        } catch (_: Throwable) {
            // Client disconnected or timed out — clean up and return to idle accept loop.
        } finally {
            runCatching { client.close() }
        }
    }

    private fun streamSubmixAudio(client: LocalSocket, requestedRate: Int, requestedChannels: Int) {
        val output = client.outputStream
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.R) {
            SubmixProtocol.writeResponse(output, ok = false, message = "All-App USB Audio requires Android 11+")
            return
        }

        val sampleRate = if (requestedRate in 8_000..96_000) requestedRate else 48_000
        val channels = if (requestedChannels in 1..2) requestedChannels else 2

        val record = try {
            createAndStartSubmixRecord(sampleRate, channels)
        } catch (t: Throwable) {
            val detail = t.message?.takeIf { it.isNotBlank() } ?: t.javaClass.simpleName
            SubmixProtocol.writeResponse(output, ok = false, message = "REMOTE_SUBMIX failed: $detail")
            return
        }

        try {
            SubmixProtocol.writeResponse(output, ok = true, message = "STREAMING ${sampleRate}Hz ${channels}ch")
            runCatching { Process.setThreadPriority(Process.THREAD_PRIORITY_URGENT_AUDIO) }
            client.soTimeout = 0

            // 10 ms chunks (e.g. 1920 bytes at 48 kHz stereo 16-bit) for low-latency CarAudioStreamer delivery.
            val chunkBytes = (sampleRate / 100) * channels * 2
            val buf = ByteArray(maxOf(1024, chunkBytes))
            while (true) {
                val n = record.read(buf, 0, buf.size)
                if (n < 0) {
                    break
                }
                if (n == 0) {
                    Thread.sleep(2L)
                    continue
                }
                output.write(buf, 0, n)
            }
        } catch (_: IOException) {
            // CarClock Auto closed the stream (car unplugged or audio mode switched).
        } finally {
            runCatching { record.stop() }
            runCatching { record.release() }
        }
    }

    @SuppressLint("MissingPermission")
    private fun createAndStartSubmixRecord(sampleRate: Int, channels: Int): AudioRecord {
        val channelMask = if (channels == 2) AudioFormat.CHANNEL_IN_STEREO else AudioFormat.CHANNEL_IN_MONO
        val encoding = AudioFormat.ENCODING_PCM_16BIT
        val minBuf = AudioRecord.getMinBufferSize(sampleRate, channelMask, encoding)
        val bufferBytes = maxOf(8 * maxOf(minBuf, 4096), sampleRate * channels * 2 / 5)

        val record = try {
            buildAudioRecordStandard(sampleRate, channelMask, encoding, bufferBytes)
        } catch (_: NullPointerException) {
            // Fallback for Vivo / OEM ROMs whose AudioRecord.Builder expects a full App Context.
            ShellWorkarounds.createAudioRecordDirect(
                source = MediaRecorder.AudioSource.REMOTE_SUBMIX,
                sampleRate = sampleRate,
                channelMask = channelMask,
                channels = channels,
                encoding = encoding,
                bufferSizeInBytes = bufferBytes,
            )
        }

        try {
            record.startRecording()
            if (record.recordingState != AudioRecord.RECORDSTATE_RECORDING) {
                throw IllegalStateException("AudioRecord did not enter RECORDING state")
            }
            return record
        } catch (t: Throwable) {
            runCatching { record.release() }
            throw t
        }
    }

    @SuppressLint("MissingPermission")
    private fun buildAudioRecordStandard(
        sampleRate: Int,
        channelMask: Int,
        encoding: Int,
        bufferBytes: Int,
    ): AudioRecord {
        val format = AudioFormat.Builder()
            .setEncoding(encoding)
            .setSampleRate(sampleRate)
            .setChannelMask(channelMask)
            .build()
        val builder = AudioRecord.Builder()
            .setAudioSource(MediaRecorder.AudioSource.REMOTE_SUBMIX)
            .setAudioFormat(format)
            .setBufferSizeInBytes(bufferBytes)

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            builder.setContext(ShellFakeContext.get())
        }
        return builder.build()
    }

    private fun prepareMainLooperSafely() {
        runCatching {
            if (Looper.getMainLooper() == null) {
                @Suppress("DEPRECATION")
                Looper.prepareMainLooper()
            }
        }
    }

    /**
     * Minimal `ContextWrapper` identifying the `app_process` UID 2000 process as
     * `com.android.shell` so Android 12–16 `AudioRecord.Builder.setContext(...)` passes AppOps.
     * Adapted from Genymobile `scrcpy` `FakeContext` (Apache-2.0).
     */
    private class ShellFakeContext private constructor() : ContextWrapper(ShellWorkarounds.getSystemContext()) {
        override fun getPackageName(): String = SHELL_PACKAGE
        override fun getOpPackageName(): String = SHELL_PACKAGE

        @TargetApi(Build.VERSION_CODES.S)
        override fun getAttributionSource(): AttributionSource =
            AttributionSource.Builder(Process.SHELL_UID)
                .setPackageName(SHELL_PACKAGE)
                .build()

        override fun getDeviceId(): Int = 0

        override fun getApplicationContext(): Context = this
        override fun createPackageContext(packageName: String?, flags: Int): Context = this

        companion object {
            private val instance: ShellFakeContext by lazy { ShellFakeContext() }
            fun get(): ShellFakeContext = instance
        }
    }

    /**
     * Minimal `ActivityThread` + Vivo `AudioRecord` reflection bootstrap for bare `app_process`.
     * Adapted from Genymobile `scrcpy` `Workarounds` (Apache-2.0).
     */
    @SuppressLint("PrivateApi", "BlockedPrivateApi", "SoonBlockedPrivateApi", "DiscouragedPrivateApi")
    private object ShellWorkarounds {
        private var activityThreadClass: Class<*>? = null
        private var activityThread: Any? = null

        fun apply() {
            runCatching {
                val cls = Class.forName("android.app.ActivityThread")
                val ctor = cls.getDeclaredConstructor().apply { isAccessible = true }
                val thread = ctor.newInstance()
                cls.getDeclaredField("sCurrentActivityThread").apply { isAccessible = true }.set(null, thread)
                cls.getDeclaredField("mSystemThread").apply { isAccessible = true }.setBoolean(thread, true)
                activityThreadClass = cls
                activityThread = thread

                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
                    fillConfigurationController(cls, thread)
                }
                if (!Build.BRAND.equals("ONYX", ignoreCase = true)) {
                    fillAppInfo(cls, thread)
                }
                fillAppContext(cls, thread)
            }
        }

        fun getSystemContext(): Context? = runCatching {
            val cls = activityThreadClass ?: return null
            val thread = activityThread ?: return null
            cls.getDeclaredMethod("getSystemContext").invoke(thread) as? Context
        }.getOrNull()

        private fun fillConfigurationController(cls: Class<*>, thread: Any) {
            runCatching {
                val ccClass = Class.forName("android.app.ConfigurationController")
                val internalClass = Class.forName("android.app.ActivityThreadInternal")
                val cc = ccClass.getDeclaredConstructor(internalClass).apply { isAccessible = true }.newInstance(thread)
                cls.getDeclaredField("mConfigurationController").apply { isAccessible = true }.set(thread, cc)
            }
        }

        private fun fillAppInfo(cls: Class<*>, thread: Any) {
            runCatching {
                val bindClass = Class.forName("android.app.ActivityThread\$AppBindData")
                val bindData = bindClass.getDeclaredConstructor().apply { isAccessible = true }.newInstance()
                val appInfo = ApplicationInfo().apply { packageName = SHELL_PACKAGE }
                bindClass.getDeclaredField("appInfo").apply { isAccessible = true }.set(bindData, appInfo)
                cls.getDeclaredField("mBoundApplication").apply { isAccessible = true }.set(thread, bindData)
            }
        }

        private fun fillAppContext(cls: Class<*>, thread: Any) {
            runCatching {
                val app = Instrumentation.newApplication(Application::class.java, ShellFakeContext.get())
                cls.getDeclaredField("mInitialApplication").apply { isAccessible = true }.set(thread, app)
            }
        }

        @TargetApi(Build.VERSION_CODES.R)
        @SuppressLint("WrongConstant", "MissingPermission")
        fun createAudioRecordDirect(
            source: Int,
            sampleRate: Int,
            channelMask: Int,
            channels: Int,
            encoding: Int,
            bufferSizeInBytes: Int,
        ): AudioRecord {
            val ctor = AudioRecord::class.java.getDeclaredConstructor(Long::class.javaPrimitiveType)
            ctor.isAccessible = true
            val audioRecord = ctor.newInstance(0L)

            AudioRecord::class.java.getDeclaredField("mRecordingState").apply { isAccessible = true }
                .set(audioRecord, AudioRecord.RECORDSTATE_STOPPED)
            AudioRecord::class.java.getDeclaredField("mInitializationLooper").apply { isAccessible = true }
                .set(audioRecord, Looper.myLooper() ?: Looper.getMainLooper())
            AudioRecord::class.java.getDeclaredField("mAudioAttributes").apply { isAccessible = true }.let { field ->
                val attrBuilder = AudioAttributes.Builder()
                val setCapturePreset = AudioAttributes.Builder::class.java.getMethod(
                    "setInternalCapturePreset",
                    Int::class.javaPrimitiveType,
                )
                setCapturePreset.invoke(attrBuilder, source)
                val attributes = attrBuilder.build()
                field.set(audioRecord, attributes)

                AudioRecord::class.java.getDeclaredField("mAudioFormat").apply { isAccessible = true }
                    .set(audioRecord, encoding)
                AudioRecord::class.java.getDeclaredField("mChannelCount").apply { isAccessible = true }
                    .set(audioRecord, channels)
                AudioRecord::class.java.getDeclaredField("mChannelMask").apply { isAccessible = true }
                    .set(audioRecord, channelMask)
                AudioRecord::class.java.getDeclaredField("mChannelIndexMask").apply { isAccessible = true }
                    .set(audioRecord, 0)

                val sampleRateArray = intArrayOf(sampleRate)
                val session = intArrayOf(0)

                val initResult: Int = if (Build.VERSION.SDK_INT < Build.VERSION_CODES.S) {
                    val m = AudioRecord::class.java.getDeclaredMethod(
                        "native_setup",
                        Object::class.java,
                        Object::class.java,
                        IntArray::class.java,
                        Int::class.javaPrimitiveType,
                        Int::class.javaPrimitiveType,
                        Int::class.javaPrimitiveType,
                        Int::class.javaPrimitiveType,
                        IntArray::class.java,
                        String::class.java,
                        Long::class.javaPrimitiveType,
                    )
                    m.isAccessible = true
                    m.invoke(
                        audioRecord,
                        WeakReference(audioRecord),
                        attributes,
                        sampleRateArray,
                        channelMask,
                        0,
                        encoding,
                        bufferSizeInBytes,
                        session,
                        SHELL_PACKAGE,
                        0L,
                    ) as Int
                } else {
                    val attribution = ShellFakeContext.get().attributionSource
                    val parcel = Parcel.obtain()
                    try {
                        attribution.writeToParcel(parcel, 0)
                        parcel.setDataPosition(0)
                        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.UPSIDE_DOWN_CAKE) {
                            val m = AudioRecord::class.java.getDeclaredMethod(
                                "native_setup",
                                Object::class.java,
                                Object::class.java,
                                IntArray::class.java,
                                Int::class.javaPrimitiveType,
                                Int::class.javaPrimitiveType,
                                Int::class.javaPrimitiveType,
                                Int::class.javaPrimitiveType,
                                IntArray::class.java,
                                Parcel::class.java,
                                Long::class.javaPrimitiveType,
                                Int::class.javaPrimitiveType,
                            )
                            m.isAccessible = true
                            m.invoke(
                                audioRecord,
                                WeakReference(audioRecord),
                                attributes,
                                sampleRateArray,
                                channelMask,
                                0,
                                encoding,
                                bufferSizeInBytes,
                                session,
                                parcel,
                                0L,
                                0,
                            ) as Int
                        } else {
                            val m = AudioRecord::class.java.getDeclaredMethod(
                                "native_setup",
                                Object::class.java,
                                Object::class.java,
                                IntArray::class.java,
                                Int::class.javaPrimitiveType,
                                Int::class.javaPrimitiveType,
                                Int::class.javaPrimitiveType,
                                Int::class.javaPrimitiveType,
                                IntArray::class.java,
                                Parcel::class.java,
                                Long::class.javaPrimitiveType,
                                Int::class.javaPrimitiveType,
                                Int::class.javaPrimitiveType,
                            )
                            m.isAccessible = true
                            m.invoke(
                                audioRecord,
                                WeakReference(audioRecord),
                                attributes,
                                sampleRateArray,
                                channelMask,
                                0,
                                encoding,
                                bufferSizeInBytes,
                                session,
                                parcel,
                                0L,
                                0,
                                0,
                            ) as Int
                        }
                    } finally {
                        parcel.recycle()
                    }
                }

                if (initResult != AudioRecord.SUCCESS) {
                    throw IllegalStateException("AudioRecord native_setup returned $initResult")
                }

                AudioRecord::class.java.getDeclaredField("mSampleRate").apply { isAccessible = true }
                    .set(audioRecord, sampleRateArray[0])
                AudioRecord::class.java.getDeclaredField("mSessionId").apply { isAccessible = true }
                    .set(audioRecord, session[0])
                AudioRecord::class.java.getDeclaredField("mState").apply { isAccessible = true }
                    .set(audioRecord, AudioRecord.STATE_INITIALIZED)
            }
            return audioRecord
        }
    }
}
