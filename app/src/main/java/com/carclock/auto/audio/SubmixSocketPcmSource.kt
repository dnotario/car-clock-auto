package com.carclock.auto.audio

import android.net.LocalSocket
import android.net.LocalSocketAddress
import com.carclock.auto.AppLog
import com.carclock.auto.audio.shell.SubmixProtocol
import java.io.InputStream

/**
 * [PcmSource] that streams raw 16-bit signed LE PCM from CarClock Auto's built-in UID-2000
 * [com.carclock.auto.audio.shell.ShellAudioHelper] (`REMOTE_SUBMIX`) over the local abstract
 * socket `@carclock-audio-submix`.
 *
 * Captures **all** device media audio (including Spotify, Apple Music, Audible, podcasts, YouTube,
 * and navigation TTS) and automatically silences the phone speaker while connected.
 */
class SubmixSocketPcmSource(
    private val token: String,
    private val sampleRate: Int,
    private val channelCount: Int,
    private val socketName: String = SubmixProtocol.SOCKET_NAME,
) : PcmSource {

    @Volatile
    private var socket: LocalSocket? = null
    @Volatile
    private var stream: InputStream? = null

    override var failureReason: String? = null
        private set

    override fun start(): Boolean {
        val sock = LocalSocket()
        try {
            sock.connect(LocalSocketAddress(socketName, LocalSocketAddress.Namespace.ABSTRACT))
            sock.soTimeout = HANDSHAKE_TIMEOUT_MS
            SubmixProtocol.writeRequest(
                sock.outputStream,
                SubmixProtocol.Request(
                    command = SubmixProtocol.CMD_STREAM,
                    sampleRate = sampleRate,
                    channelCount = channelCount,
                    token = token,
                ),
            )
            val resp = SubmixProtocol.readResponse(sock.inputStream)
            if (!resp.ok) {
                failureReason = resp.message.ifBlank { "All-App audio helper rejected capture" }
                runCatching { sock.close() }
                return false
            }
            // Clear read timeout for continuous audio streaming (release() closes socket to unblock read).
            sock.soTimeout = 0
            socket = sock
            stream = sock.inputStream
            AppLog.i("All-App USB Audio connected to helper (${resp.message})")
            return true
        } catch (e: Throwable) {
            failureReason = e.message?.takeIf { it.isNotBlank() } ?: "All-App audio helper not running"
            runCatching { sock.close() }
            AppLog.w("All-App USB Audio socket connect failed: $failureReason")
            return false
        }
    }

    override fun read(buf: ByteArray, offset: Int, length: Int): Int {
        val input = stream ?: return -1
        return try {
            input.read(buf, offset, length)
        } catch (_: Throwable) {
            -1
        }
    }

    override fun release() {
        stream = null
        val s = socket
        socket = null
        if (s != null) {
            runCatching { s.shutdownInput() }
            runCatching { s.shutdownOutput() }
            runCatching { s.close() }
        }
    }

    companion object {
        private const val HANDSHAKE_TIMEOUT_MS = 3_000

        /** Fast (<25ms) check whether [com.carclock.auto.audio.shell.ShellAudioHelper] is running and accepts [token]. */
        fun ping(token: String, socketName: String = SubmixProtocol.SOCKET_NAME): SubmixProtocol.Response? {
            if (token.length != SubmixProtocol.TOKEN_HEX_LEN) return null
            val sock = LocalSocket()
            return try {
                sock.connect(LocalSocketAddress(socketName, LocalSocketAddress.Namespace.ABSTRACT))
                sock.soTimeout = 1_500
                SubmixProtocol.writeRequest(
                    sock.outputStream,
                    SubmixProtocol.Request(
                        command = SubmixProtocol.CMD_PING,
                        sampleRate = 0,
                        channelCount = 0,
                        token = token,
                    ),
                )
                SubmixProtocol.readResponse(sock.inputStream)
            } catch (_: Throwable) {
                null
            } finally {
                runCatching { sock.close() }
            }
        }

        /** Gracefully stops a running [com.carclock.auto.audio.shell.ShellAudioHelper] instance. */
        fun requestShutdown(token: String, socketName: String = SubmixProtocol.SOCKET_NAME): Boolean {
            if (token.length != SubmixProtocol.TOKEN_HEX_LEN) return false
            val sock = LocalSocket()
            return try {
                sock.connect(LocalSocketAddress(socketName, LocalSocketAddress.Namespace.ABSTRACT))
                sock.soTimeout = 1_500
                SubmixProtocol.writeRequest(
                    sock.outputStream,
                    SubmixProtocol.Request(
                        command = SubmixProtocol.CMD_SHUTDOWN,
                        sampleRate = 0,
                        channelCount = 0,
                        token = token,
                    ),
                )
                SubmixProtocol.readResponse(sock.inputStream).ok
            } catch (_: Throwable) {
                false
            } finally {
                runCatching { sock.close() }
            }
        }
    }
}
