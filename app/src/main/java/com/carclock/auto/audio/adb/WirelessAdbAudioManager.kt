package com.carclock.auto.audio.adb

import android.content.Context
import android.content.SharedPreferences
import android.os.Build
import com.carclock.auto.AppLog
import com.carclock.auto.audio.SubmixSocketPcmSource
import com.carclock.auto.audio.shell.SubmixProtocol
import com.carclock.auto.cert.CertificateStore
import com.carclock.auto.service.ProjectionService
import io.github.muntashirakon.adb.AbsAdbConnectionManager
import io.github.muntashirakon.adb.AdbPairingRequiredException
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import net.prototux.aare.aap.cert.SelfSignedCertificate
import java.io.File
import java.security.PrivateKey
import java.security.cert.Certificate
import java.security.cert.X509Certificate
import java.util.concurrent.Executors
import java.util.concurrent.TimeUnit

/**
 * Manages CarClock Auto's built-in Android 11+ Wireless Debugging ADB pairing and UID-2000 `shell`
 * launcher for [com.carclock.auto.audio.shell.ShellAudioHelper] (`REMOTE_SUBMIX` all-app capture).
 *
 * No external apps (such as Shizuku) or root are required:
 * 1. One-time Wireless Debugging pairing stores CarClock Auto's RSA client identity in Android's
 *    trusted ADB keys (`pair(host, port, 6-digit-code)`).
 * 2. Starting the helper connects locally over TLS 1.3 (`_adb-tls-connect._tcp`), spawns
 *    `ShellAudioHelper` detached via `app_process`, closes the ADB session immediately, and verifies
 *    the local `@carclock-audio-submix` socket responds to `CMD_PING`.
 * 3. Once started, `ShellAudioHelper` persists across drives (even off Wi-Fi / on cellular) until
 *    the next phone reboot, and only opens `REMOTE_SUBMIX` while a car session is actively connected.
 */
object WirelessAdbAudioManager {

    data class HelperState(
        val paired: Boolean = false,
        val helperRunning: Boolean = false,
        val busy: Boolean = false,
        val statusMessage: String = "Not started",
        val pairingInProgress: Boolean = false,
    )

    private const val PREFS_NAME = "carclock_wireless_adb"
    private const val KEY_SESSION_TOKEN = "submix_session_token"
    private const val KEY_PAIRED = "wireless_adb_paired"

    private val executor = Executors.newSingleThreadExecutor { r ->
        Thread(r, "carclock-wireless-adb").apply { isDaemon = true }
    }

    private val _state = MutableStateFlow(HelperState())
    val state: StateFlow<HelperState> = _state.asStateFlow()

    /** Returns (or generates and persists) the 128-bit hex session token shared with `ShellAudioHelper`. */
    @Synchronized
    fun getOrCreateToken(context: Context): String {
        val p = prefs(context)
        val existing = p.getString(KEY_SESSION_TOKEN, null)
        if (existing != null && existing.length == SubmixProtocol.TOKEN_HEX_LEN) {
            return existing
        }
        val fresh = SubmixProtocol.generateToken()
        p.edit().putString(KEY_SESSION_TOKEN, fresh).apply()
        return fresh
    }

    fun isPaired(context: Context): Boolean =
        prefs(context).getBoolean(KEY_PAIRED, false)

    private fun setPaired(context: Context, paired: Boolean) {
        prefs(context).edit().putBoolean(KEY_PAIRED, paired).apply()
    }

    /** Fast synchronous probe (safe on worker threads): checks if `ShellAudioHelper` is alive. */
    fun isHelperRunningSync(context: Context): Boolean {
        val token = getOrCreateToken(context)
        return SubmixSocketPcmSource.ping(token)?.ok == true
    }

    /** Asynchronous status refresh for UI screens. */
    fun refreshStatus(context: Context) {
        val appCtx = context.applicationContext
        val paired = isPaired(appCtx)
        executor.execute {
            val ping = SubmixSocketPcmSource.ping(getOrCreateToken(appCtx))
            val running = ping?.ok == true
            val msg = when {
                running -> "All-App USB Audio helper running (ready for Spotify & all apps)"
                paired -> "Paired — tap Start when on Wi-Fi (needed once after reboot)"
                else -> "Pair once with Wireless Debugging (no PC or extra apps needed)"
            }
            _state.value = _state.value.copy(
                paired = paired,
                helperRunning = running,
                statusMessage = msg,
            )
        }
    }

    internal fun setPairingUiActive(active: Boolean, message: String? = null) {
        val prev = _state.value
        _state.value = prev.copy(
            pairingInProgress = active,
            statusMessage = message ?: prev.statusMessage,
        )
    }

    /**
     * Pairs with Android 11+ Wireless Debugging using [host]:[port] and the 6-digit [pairingCode],
     * then immediately connects and starts [com.carclock.auto.audio.shell.ShellAudioHelper].
     */
    fun pairAndStartAsync(
        context: Context,
        host: String,
        port: Int,
        pairingCode: String,
        onComplete: (Result<String>) -> Unit = {},
    ) {
        val appCtx = context.applicationContext
        executor.execute {
            val result = pairAndStartBlocking(appCtx, host, port, pairingCode)
            onComplete(result)
        }
    }

    fun pairAndStartBlocking(
        context: Context,
        host: String,
        port: Int,
        pairingCode: String,
    ): Result<String> {
        val appCtx = context.applicationContext
        val cleanCode = pairingCode.filter(Char::isDigit)
        if (cleanCode.length != 6) {
            val err = "Pairing code must be 6 digits"
            _state.value = _state.value.copy(busy = false, statusMessage = err)
            return Result.failure(IllegalArgumentException(err))
        }
        if (port !in 1..65535) {
            val err = "Invalid pairing port ($port)"
            _state.value = _state.value.copy(busy = false, statusMessage = err)
            return Result.failure(IllegalArgumentException(err))
        }

        _state.value = _state.value.copy(busy = true, statusMessage = "Pairing with Wireless Debugging…")
        val manager = createAdbManager(appCtx)
        try {
            val paired = manager.pair(host.ifBlank { "127.0.0.1" }, port, cleanCode)
            if (!paired) {
                val err = "Pairing rejected — check the 6-digit code and try again"
                _state.value = _state.value.copy(busy = false, statusMessage = err)
                return Result.failure(IllegalStateException(err))
            }
            setPaired(appCtx, true)
            AppLog.i("Wireless ADB paired successfully with $host:$port")
            _state.value = _state.value.copy(
                paired = true,
                statusMessage = "Paired! Starting All-App Audio helper…",
            )
        } catch (t: Throwable) {
            val detail = friendlyError(t, "Pairing failed")
            AppLog.w("Wireless ADB pairing failed: $detail", t)
            _state.value = _state.value.copy(busy = false, statusMessage = detail)
            return Result.failure(t)
        } finally {
            runCatching { manager.disconnect() }
        }

        // Brief settle delay so adbd registers the newly paired key before TLS connect.
        Thread.sleep(450L)
        return startHelperBlocking(appCtx)
    }

    /** Connects to Wireless Debugging (via mDNS or optional manual port) and starts `ShellAudioHelper`. */
    fun startHelperAsync(
        context: Context,
        manualHost: String = "127.0.0.1",
        manualPort: Int? = null,
        onComplete: (Result<String>) -> Unit = {},
    ) {
        val appCtx = context.applicationContext
        executor.execute {
            val result = startHelperBlocking(appCtx, manualHost, manualPort)
            onComplete(result)
        }
    }

    fun startHelperBlocking(
        context: Context,
        manualHost: String = "127.0.0.1",
        manualPort: Int? = null,
    ): Result<String> {
        val appCtx = context.applicationContext
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.R) {
            val msg = "All-App USB Audio requires Android 11+"
            _state.value = _state.value.copy(busy = false, helperRunning = false, statusMessage = msg)
            return Result.failure(UnsupportedOperationException(msg))
        }

        val token = getOrCreateToken(appCtx)
        if (SubmixSocketPcmSource.ping(token)?.ok == true) {
            val msg = "All-App USB Audio helper already running"
            _state.value = _state.value.copy(
                paired = true,
                helperRunning = true,
                busy = false,
                statusMessage = msg,
            )
            ProjectionService.refreshAudioOutputMode(appCtx)
            return Result.success(msg)
        }

        _state.value = _state.value.copy(busy = true, statusMessage = "Connecting to Wireless Debugging…")
        val manager = createAdbManager(appCtx)
        try {
            val connected = if (manualPort != null && manualPort in 1..65535) {
                manager.connect(manualHost.ifBlank { "127.0.0.1" }, manualPort)
            } else {
                manager.connectTls(appCtx, 8_000L)
            }
            if (!connected) {
                val msg = "Could not connect — ensure Wireless Debugging is ON (connected to Wi-Fi)"
                _state.value = _state.value.copy(busy = false, helperRunning = false, statusMessage = msg)
                return Result.failure(IllegalStateException(msg))
            }

            setPaired(appCtx, true)
            _state.value = _state.value.copy(paired = true, statusMessage = "Launching All-App Audio helper…")

            val apkPath = appCtx.applicationInfo.sourceDir
            val cmd = SubmixProtocol.buildLaunchCommand(apkPath = apkPath, token = token)
            AppLog.i("Wireless ADB launching ShellAudioHelper from $apkPath")
            manager.openStream("shell:$cmd").use { stream ->
                // Drain briefly so the detached `setsid ... &` shell exits cleanly.
                val start = System.currentTimeMillis()
                while (!stream.isClosed && System.currentTimeMillis() - start < 2_000L) {
                    Thread.sleep(60L)
                }
            }
        } catch (e: AdbPairingRequiredException) {
            setPaired(appCtx, false)
            val msg = "Pairing required — tap Pair Wireless Debugging first"
            AppLog.w("Wireless ADB requires pairing: ${e.message}")
            _state.value = _state.value.copy(paired = false, busy = false, helperRunning = false, statusMessage = msg)
            return Result.failure(e)
        } catch (t: Throwable) {
            val msg = friendlyError(t, "Could not start helper (is Wireless Debugging ON?)")
            AppLog.w("Wireless ADB startHelper failed: $msg", t)
            _state.value = _state.value.copy(busy = false, helperRunning = false, statusMessage = msg)
            return Result.failure(t)
        } finally {
            runCatching { manager.disconnect() }
        }

        // Wait up to 3 seconds for ShellAudioHelper to bind @carclock-audio-submix and answer CMD_PING.
        repeat(20) {
            val ping = SubmixSocketPcmSource.ping(token)
            if (ping?.ok == true) {
                val msg = "All-App USB Audio ready! Works with Spotify & all apps."
                AppLog.i("ShellAudioHelper verified alive (${ping.message})")
                _state.value = _state.value.copy(
                    paired = true,
                    helperRunning = true,
                    busy = false,
                    statusMessage = msg,
                )
                ProjectionService.refreshAudioOutputMode(appCtx)
                return Result.success(msg)
            }
            Thread.sleep(150L)
        }

        val timeoutMsg = "Helper launched but did not respond — retry or check Wireless Debugging"
        AppLog.w(timeoutMsg)
        _state.value = _state.value.copy(busy = false, helperRunning = false, statusMessage = timeoutMsg)
        return Result.failure(IllegalStateException(timeoutMsg))
    }

    /** Stops the running `ShellAudioHelper` cleanly over the local socket (no ADB required). */
    fun stopHelperAsync(context: Context) {
        val appCtx = context.applicationContext
        executor.execute {
            SubmixSocketPcmSource.requestShutdown(getOrCreateToken(appCtx))
            Thread.sleep(150L)
            refreshStatus(appCtx)
            ProjectionService.refreshAudioOutputMode(appCtx)
        }
    }

    /** Returns a copyable 1-line PC `adb shell` fallback command for starting `ShellAudioHelper`. */
    fun buildManualPcCommand(context: Context): String =
        SubmixProtocol.buildManualPcAdbCommand(
            packageName = context.packageName,
            token = getOrCreateToken(context),
        )

    private fun createAdbManager(context: Context): CarClockAdbConnectionManager {
        val (cert, key) = loadOrCreateAdbIdentity(context)
        return CarClockAdbConnectionManager(cert, key)
    }

    @Synchronized
    private fun loadOrCreateAdbIdentity(context: Context): Pair<X509Certificate, PrivateKey> {
        val dir = File(context.filesDir, "adb_identity").apply { mkdirs() }
        val certFile = File(dir, "adb_cert.pem")
        val keyFile = File(dir, "adb_key.pem")
        if (certFile.exists() && keyFile.exists()) {
            val loaded = runCatching {
                val certs = CertificateStore.parseCertificates(certFile.readBytes())
                val key = CertificateStore.parsePrivateKey(keyFile.readBytes())
                certs.first() to key
            }.getOrNull()
            if (loaded != null) return loaded
        }
        val generated = SelfSignedCertificate.generate("CarClock Auto")
        certFile.writeText(CertificateStore.pem("CERTIFICATE", generated.certificate.encoded))
        keyFile.writeText(CertificateStore.pem("PRIVATE KEY", generated.keyPair.private.encoded))
        return generated.certificate to generated.keyPair.private
    }

    private fun friendlyError(t: Throwable, fallback: String): String {
        val raw = t.message?.trim().orEmpty()
        return when {
            raw.contains("Timed out", ignoreCase = true) ->
                "Timed out finding Wireless Debugging — make sure Wi-Fi & Wireless Debugging are ON"
            raw.contains("Connection refused", ignoreCase = true) ->
                "Connection refused — check that Wireless Debugging is ON and port matches"
            raw.contains("EPERM", ignoreCase = true) || raw.contains("permission", ignoreCase = true) ->
                "Permission denied — ensure Wireless Debugging is allowed on this Wi-Fi network"
            raw.isNotBlank() -> "$fallback: $raw"
            else -> fallback
        }
    }

    private fun prefs(context: Context): SharedPreferences =
        context.applicationContext.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)

    private class CarClockAdbConnectionManager(
        private val cert: X509Certificate,
        private val key: PrivateKey,
    ) : AbsAdbConnectionManager() {
        init {
            setApi(Build.VERSION.SDK_INT)
            setTimeout(10, TimeUnit.SECONDS)
        }

        override fun getPrivateKey(): PrivateKey = key
        override fun getCertificate(): Certificate = cert
        override fun getDeviceName(): String = "CarClockAuto"
    }
}
