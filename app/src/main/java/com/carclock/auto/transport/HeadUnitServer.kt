package com.carclock.auto.transport

import android.net.LocalServerSocket
import android.net.LocalSocket
import android.net.LocalSocketAddress
import com.carclock.auto.AppLog
import net.prototux.aare.aap.SocketTransport
import net.prototux.aare.aap.Transport
import java.net.InetAddress
import java.net.InetSocketAddress
import java.net.NetworkInterface
import java.net.ServerSocket
import java.net.Socket
import java.net.SocketException

/**
 * Developer head-unit server:
 * - Always listens on abstract Unix socket `@carclock_hu` (accepts `adb forward tcp:5277 localabstract:carclock_hu`,
 *   restricted to adb shell / root UIDs).
 * - Optionally listens on TCP 5277 across LAN interfaces for open-source receivers like OpenAuto / Crankshaft.
 */
class HeadUnitServer(
    private val lan: Boolean,
    private val port: Int = PORT,
    private val onConnection: (Transport) -> Unit,
) {
    @Volatile private var tcpServer: ServerSocket? = null
    @Volatile private var localServer: LocalServerSocket? = null
    @Volatile private var localThread: Thread? = null
    @Volatile private var stopped = false

    fun start() {
        val local = LocalServerSocket(LOCAL_NAME)
        val tcp = if (lan) {
            runCatching {
                ServerSocket().apply {
                    reuseAddress = true
                    bind(InetSocketAddress(InetAddress.getByName("0.0.0.0"), port))
                }
            }.onFailure { runCatching { local.close() } }.getOrThrow()
        } else {
            null
        }
        localServer = local
        tcpServer = tcp

        Thread({
            AppLog.i("Head unit server listening on @$LOCAL_NAME (adb forward tcp:$port localabstract:$LOCAL_NAME)")
            while (!stopped) {
                try {
                    val socket = local.accept()
                    if (stopped) {
                        runCatching { socket.close() }
                        break
                    }
                    if (!isAllowedLocalPeer(socket)) continue
                    AppLog.i("Head unit connected via ADB")
                    onConnection(LocalSocketTransport(socket))
                } catch (e: Exception) {
                    if (stopped) break
                    AppLog.w("Local accept failed", e)
                    if (e is java.io.IOException) Thread.sleep(500)
                }
            }
        }, "carclock-hu-local").apply {
            isDaemon = true
            localThread = this
            start()
        }

        if (tcp != null) {
            Thread({
                AppLog.i("Head unit server listening on LAN TCP :$port")
                while (!tcp.isClosed && !stopped) {
                    try {
                        val socket = tcp.accept()
                        if (stopped) {
                            runCatching { socket.close() }
                            break
                        }
                        if (isLocalPhonePeer(socket)) {
                            AppLog.w("Refused local TCP connection from this device")
                            runCatching { socket.close() }
                            continue
                        }
                        AppLog.i("Head unit connected from ${socket.remoteSocketAddress}")
                        onConnection(SocketTransport(socket))
                    } catch (_: SocketException) {
                        break
                    } catch (e: Exception) {
                        if (!stopped) AppLog.w("TCP accept failed", e)
                    }
                }
            }, "carclock-hu-tcp").apply {
                isDaemon = true
                start()
            }
        }
    }

    private fun isAllowedLocalPeer(socket: LocalSocket): Boolean {
        val uid = runCatching { socket.peerCredentials.uid }.getOrDefault(-1)
        if (uid == SHELL_UID || uid == ROOT_UID) return true
        AppLog.w("Refused @$LOCAL_NAME connection from uid $uid")
        runCatching { socket.close() }
        return false
    }

    private fun isLocalPhonePeer(socket: Socket): Boolean = try {
        val peer = socket.inetAddress
        peer.isLoopbackAddress || peer.isAnyLocalAddress || peer == socket.localAddress ||
            NetworkInterface.getByInetAddress(peer) != null
    } catch (_: Exception) {
        true
    }

    fun stop() {
        stopped = true
        runCatching { tcpServer?.close() }
        val local = localServer
        runCatching { local?.close() }
        runCatching { LocalSocket().use { it.connect(LocalSocketAddress(LOCAL_NAME)) } }
        localThread?.join(1000)
        localThread = null
        tcpServer = null
        localServer = null
    }

    companion object {
        const val PORT = 5277
        const val LOCAL_NAME = "carclock_hu"
        private const val SHELL_UID = 2000
        private const val ROOT_UID = 0
    }
}
