package com.carclock.auto.audio.shell

import java.io.DataInputStream
import java.io.DataOutputStream
import java.io.EOFException
import java.io.InputStream
import java.io.OutputStream
import java.security.MessageDigest
import java.security.SecureRandom

/**
 * Compact binary protocol shared between [ShellAudioHelper] (running under UID 2000 `shell` via
 * `app_process`) and [com.carclock.auto.audio.SubmixSocketPcmSource] inside the main CarClock Auto
 * app over the abstract Unix socket `@carclock-audio-submix`.
 *
 * Intentionally dependency-free (no AndroidX / Compose / resources) so [ShellAudioHelper] can run
 * cleanly inside bare `app_process` and all framing logic is unit-testable on the JVM.
 */
object SubmixProtocol {
    const val SOCKET_NAME = "carclock-audio-submix"
    const val PROTOCOL_VERSION = 1

    const val CMD_PING = 1
    const val CMD_STREAM = 2
    const val CMD_SHUTDOWN = 3

    const val TOKEN_HEX_LEN = 32

    private val REQ_MAGIC = byteArrayOf('C'.code.toByte(), 'C'.code.toByte(), 'S'.code.toByte(), 'A'.code.toByte())
    private val RESP_OK_MAGIC = byteArrayOf('C'.code.toByte(), 'C'.code.toByte(), 'O'.code.toByte(), 'K'.code.toByte())
    private val RESP_ERR_MAGIC = byteArrayOf('C'.code.toByte(), 'C'.code.toByte(), 'E'.code.toByte(), 'R'.code.toByte())

    data class Request(
        val command: Int,
        val sampleRate: Int,
        val channelCount: Int,
        val token: String,
    )

    data class Response(
        val ok: Boolean,
        val message: String,
    )

    /** Generates a 128-bit random session token encoded as 32 lowercase hex characters. */
    fun generateToken(): String {
        val bytes = ByteArray(TOKEN_HEX_LEN / 2)
        SecureRandom().nextBytes(bytes)
        val sb = StringBuilder(TOKEN_HEX_LEN)
        for (b in bytes) {
            val v = b.toInt() and 0xFF
            sb.append(HEX_CHARS[v ushr 4])
            sb.append(HEX_CHARS[v and 0x0F])
        }
        return sb.toString()
    }

    /** Constant-time token validation. */
    fun tokensMatch(expected: String, actual: String): Boolean {
        if (expected.length != TOKEN_HEX_LEN || actual.length != TOKEN_HEX_LEN) return false
        return MessageDigest.isEqual(
            expected.toByteArray(Charsets.US_ASCII),
            actual.toByteArray(Charsets.US_ASCII),
        )
    }

    fun writeRequest(out: OutputStream, request: Request) {
        val tokenBytes = request.token.toByteArray(Charsets.US_ASCII)
        require(tokenBytes.size == TOKEN_HEX_LEN) { "Token must be $TOKEN_HEX_LEN ASCII chars" }
        val d = DataOutputStream(out)
        d.write(REQ_MAGIC)
        d.writeShort(PROTOCOL_VERSION)
        d.writeShort(request.command)
        d.writeInt(request.sampleRate)
        d.writeInt(request.channelCount)
        d.write(tokenBytes)
        d.flush()
    }

    fun readRequest(input: InputStream): Request? {
        val d = DataInputStream(input)
        val magic = ByteArray(4)
        try {
            d.readFully(magic)
        } catch (_: EOFException) {
            return null
        }
        if (!magic.contentEquals(REQ_MAGIC)) return null
        val version = d.readUnsignedShort()
        if (version != PROTOCOL_VERSION) return null
        val command = d.readUnsignedShort()
        val sampleRate = d.readInt()
        val channelCount = d.readInt()
        val tokenBytes = ByteArray(TOKEN_HEX_LEN)
        d.readFully(tokenBytes)
        return Request(
            command = command,
            sampleRate = sampleRate,
            channelCount = channelCount,
            token = String(tokenBytes, Charsets.US_ASCII),
        )
    }

    fun writeResponse(out: OutputStream, ok: Boolean, message: String = "") {
        val msgBytes = message.toByteArray(Charsets.UTF_8).let {
            if (it.size > 512) it.copyOf(512) else it
        }
        val d = DataOutputStream(out)
        d.write(if (ok) RESP_OK_MAGIC else RESP_ERR_MAGIC)
        d.writeShort(msgBytes.size)
        if (msgBytes.isNotEmpty()) {
            d.write(msgBytes)
        }
        d.flush()
    }

    fun readResponse(input: InputStream): Response {
        val d = DataInputStream(input)
        val magic = ByteArray(4)
        d.readFully(magic)
        val ok = when {
            magic.contentEquals(RESP_OK_MAGIC) -> true
            magic.contentEquals(RESP_ERR_MAGIC) -> false
            else -> throw IllegalStateException("Unexpected submix response magic")
        }
        val len = d.readUnsignedShort()
        require(len <= 1024) { "Response message too long: $len" }
        val msg = if (len > 0) {
            val bytes = ByteArray(len)
            d.readFully(bytes)
            String(bytes, Charsets.UTF_8)
        } else {
            ""
        }
        return Response(ok = ok, message = msg)
    }

    /** Builds the detached `adb shell` command that starts [ShellAudioHelper] inside UID 2000 `shell`. */
    fun buildLaunchCommand(apkPath: String, token: String, socketName: String = SOCKET_NAME): String {
        val safeApk = shellSingleQuote(apkPath)
        val safeToken = shellSingleQuote(token)
        val safeSocket = shellSingleQuote(socketName)
        return "pkill -f com.carclock.auto.audio.shell.ShellAudioHelper 2>/dev/null || true; " +
            "setsid sh -c 'CLASSPATH='\"$safeApk\"' exec app_process /system/bin " +
            "com.carclock.auto.audio.shell.ShellAudioHelper --token='\"$safeToken\"' --socket='\"$safeSocket\"'' " +
            ">/dev/null 2>&1 </dev/null &"
    }

    /** Builds a human-friendly 1-line `adb shell` command for PC users (auto-resolves APK path via `pm path`). */
    fun buildManualPcAdbCommand(packageName: String, token: String): String {
        val safePkg = shellSingleQuote(packageName)
        val safeToken = shellSingleQuote(token)
        return "adb shell \"APK=\\\$(pm path $safePkg | head -n1 | cut -d: -f2); " +
            "pkill -f com.carclock.auto.audio.shell.ShellAudioHelper 2>/dev/null || true; " +
            "setsid sh -c 'CLASSPATH=\\\"\$APK\\\" exec app_process /system/bin " +
            "com.carclock.auto.audio.shell.ShellAudioHelper --token=$safeToken' >/dev/null 2>&1 </dev/null &\""
    }

    private fun shellSingleQuote(value: String): String =
        "'" + value.replace("'", "'\\''") + "'"

    private val HEX_CHARS = "0123456789abcdef".toCharArray()
}
