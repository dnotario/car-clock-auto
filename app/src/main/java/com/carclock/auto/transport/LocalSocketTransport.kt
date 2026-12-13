package com.carclock.auto.transport

import android.net.LocalSocket
import net.prototux.aare.aap.Transport
import java.io.InputStream
import java.io.OutputStream

/**
 * Wraps an accepted abstract-namespace [LocalSocket] (used with `adb forward`) as an AAP [Transport].
 */
class LocalSocketTransport(
    private val socket: LocalSocket,
    override val name: String = "ADB head unit",
) : Transport {
    init {
        runCatching { socket.sendBufferSize = 512 * 1024 }
        runCatching { socket.receiveBufferSize = 256 * 1024 }
    }

    override val input: InputStream = socket.inputStream
    override val output: OutputStream = socket.outputStream

    override fun close() {
        runCatching { socket.shutdownInput() }
        runCatching { socket.shutdownOutput() }
        runCatching { socket.close() }
    }
}
