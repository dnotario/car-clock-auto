package com.carclock.auto.audio.adb

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.app.Service
import android.content.Context
import android.content.Intent
import android.content.pm.ServiceInfo
import android.os.Build
import android.os.Handler
import android.os.IBinder
import android.os.Looper
import androidx.core.app.NotificationCompat
import androidx.core.app.RemoteInput
import androidx.core.content.ContextCompat
import com.carclock.auto.AppLog
import com.carclock.auto.R
import com.carclock.auto.ui.MainActivity
import io.github.muntashirakon.adb.android.AdbMdns

/**
 * Short-lived foreground service providing Shizuku-style Wireless Debugging notification pairing:
 *
 * 1. Watches local mDNS for `_adb-tls-pairing._tcp` while the user opens Android's
 *    **Developer Options → Wireless debugging → Pair device with pairing code**.
 * 2. The moment Android opens the pairing dialog, posts an inline **Direct Reply (`RemoteInput`)**
 *    notification so the user can enter the 6-digit code straight from the notification shade
 *    without leaving/closing the pairing dialog.
 * 3. Runs [WirelessAdbAudioManager.pairAndStartAsync] and posts the final Ready/Error result.
 */
class WirelessAdbPairingService : Service() {

    private val main = Handler(Looper.getMainLooper())
    private var pairingMdns: AdbMdns? = null
    @Volatile private var discoveredHost: String = "127.0.0.1"
    @Volatile private var discoveredPort: Int = -1

    private val autoTimeoutRunnable = Runnable {
        AppLog.i("Wireless ADB pairing search timed out")
        WirelessAdbAudioManager.setPairingUiActive(false, "Pairing search timed out — tap Pair to try again")
        stopSelf()
    }

    override fun onBind(intent: Intent?): IBinder? = null

    override fun onCreate() {
        super.onCreate()
        ensureChannel()
    }

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        when (intent?.action) {
            ACTION_START_SEARCH -> startSearching()
            ACTION_SUBMIT_CODE -> handleSubmittedCode(intent)
            ACTION_CANCEL -> {
                WirelessAdbAudioManager.setPairingUiActive(false, "Pairing canceled")
                stopSelf()
            }
            else -> startSearching()
        }
        return START_NOT_STICKY
    }

    private fun startSearching() {
        discoveredPort = -1
        WirelessAdbAudioManager.setPairingUiActive(
            active = true,
            message = "Searching for pairing dialog… Open Developer Options → Wireless debugging → Pair with code",
        )
        startForegroundSafe(buildSearchingNotification())

        main.removeCallbacks(autoTimeoutRunnable)
        main.postDelayed(autoTimeoutRunnable, SEARCH_TIMEOUT_MS)

        stopMdns()
        pairingMdns = AdbMdns(this, AdbMdns.SERVICE_TYPE_TLS_PAIRING) { hostAddress, port ->
            if (hostAddress == null || port <= 0) return@AdbMdns
            val host = hostAddress.hostAddress ?: "127.0.0.1"
            if (port != discoveredPort || host != discoveredHost) {
                discoveredHost = host
                discoveredPort = port
                AppLog.i("Discovered local Wireless Debugging pairing service at $host:$port")
                main.post {
                    WirelessAdbAudioManager.setPairingUiActive(
                        active = true,
                        message = "Pairing service found ($host:$port) — enter 6-digit code in notification!",
                    )
                    val nm = getSystemService(NotificationManager::class.java)
                    nm.notify(NOTIF_ID, buildEnterCodeNotification(port))
                }
            }
        }.also { mdns ->
            runCatching { mdns.start() }
                .onFailure { e -> AppLog.w("Could not start AdbMdns pairing search: ${e.message}") }
        }
    }

    private fun handleSubmittedCode(intent: Intent) {
        val code = RemoteInput.getResultsFromIntent(intent)
            ?.getCharSequence(KEY_PAIRING_CODE)
            ?.toString()
            ?.filter(Char::isDigit)
            .orEmpty()
        val port = intent.getIntExtra(EXTRA_PORT, discoveredPort)
        val host = intent.getStringExtra(EXTRA_HOST) ?: discoveredHost

        if (code.length != 6 || port <= 0) {
            val nm = getSystemService(NotificationManager::class.java)
            nm.notify(NOTIF_ID, buildEnterCodeNotification(port, errorHint = "Please enter the 6-digit code"))
            return
        }

        main.removeCallbacks(autoTimeoutRunnable)
        stopMdns()
        val nm = getSystemService(NotificationManager::class.java)
        nm.notify(NOTIF_ID, buildWorkingNotification("Pairing and starting All-App Audio…"))

        WirelessAdbAudioManager.pairAndStartAsync(this, host, port, code) { result ->
            main.post {
                WirelessAdbAudioManager.setPairingUiActive(false)
                val title = if (result.isSuccess) "All-App USB Audio Ready" else "Wireless Pairing Failed"
                val text = result.getOrElse { it.message ?: "Check the 6-digit code and try again" }
                postResultNotification(title, text)
                stopSelf()
            }
        }
    }

    private fun startForegroundSafe(notification: Notification) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.UPSIDE_DOWN_CAKE) {
            startForeground(NOTIF_ID, notification, ServiceInfo.FOREGROUND_SERVICE_TYPE_SHORT_SERVICE)
        } else {
            startForeground(NOTIF_ID, notification)
        }
    }

    private fun ensureChannel() {
        val nm = getSystemService(NotificationManager::class.java)
        val channel = NotificationChannel(
            CHANNEL_ID,
            "Wireless Debugging Audio Setup",
            NotificationManager.IMPORTANCE_HIGH,
        ).apply {
            description = "Enter the 6-digit Wireless Debugging pairing code for All-App USB Audio"
        }
        nm.createNotificationChannel(channel)
    }

    private fun buildSearchingNotification(): Notification {
        val cancelIntent = PendingIntent.getService(
            this,
            10,
            Intent(this, WirelessAdbPairingService::class.java).setAction(ACTION_CANCEL),
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE,
        )
        return NotificationCompat.Builder(this, CHANNEL_ID)
            .setSmallIcon(R.drawable.ic_launcher_foreground)
            .setContentTitle("Searching for pairing service…")
            .setContentText("Go to Developer Options → Wireless debugging → Pair device with pairing code")
            .setStyle(
                NotificationCompat.BigTextStyle().bigText(
                    "Open Wireless debugging → tap 'Pair device with pairing code'. " +
                        "This notification will immediately ask for the 6-digit code.",
                ),
            )
            .setOngoing(true)
            .setPriority(NotificationCompat.PRIORITY_HIGH)
            .addAction(0, "Cancel", cancelIntent)
            .build()
    }

    private fun buildEnterCodeNotification(port: Int, errorHint: String? = null): Notification {
        val remoteInput = RemoteInput.Builder(KEY_PAIRING_CODE)
            .setLabel("6-digit pairing code")
            .build()
        val replyIntent = Intent(this, WirelessAdbPairingService::class.java)
            .setAction(ACTION_SUBMIT_CODE)
            .putExtra(EXTRA_HOST, discoveredHost)
            .putExtra(EXTRA_PORT, port)
        val mutability = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_MUTABLE
        } else {
            PendingIntent.FLAG_UPDATE_CURRENT
        }
        val replyPendingIntent = PendingIntent.getService(this, 11, replyIntent, mutability)
        val replyAction = NotificationCompat.Action.Builder(
            0,
            "Enter pairing code",
            replyPendingIntent,
        ).addRemoteInput(remoteInput).build()

        val cancelIntent = PendingIntent.getService(
            this,
            10,
            Intent(this, WirelessAdbPairingService::class.java).setAction(ACTION_CANCEL),
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE,
        )

        return NotificationCompat.Builder(this, CHANNEL_ID)
            .setSmallIcon(R.drawable.ic_launcher_foreground)
            .setContentTitle("Pairing service found (port $port)")
            .setContentText(errorHint ?: "Tap 'Enter pairing code' and type the 6-digit code shown on screen")
            .setOngoing(true)
            .setPriority(NotificationCompat.PRIORITY_HIGH)
            .addAction(replyAction)
            .addAction(0, "Cancel", cancelIntent)
            .build()
    }

    private fun buildWorkingNotification(message: String): Notification =
        NotificationCompat.Builder(this, CHANNEL_ID)
            .setSmallIcon(R.drawable.ic_launcher_foreground)
            .setContentTitle("CarClock Auto Audio Setup")
            .setContentText(message)
            .setOngoing(true)
            .setProgress(0, 0, true)
            .build()

    private fun postResultNotification(title: String, text: String) {
        val openApp = PendingIntent.getActivity(
            this,
            12,
            Intent(this, MainActivity::class.java),
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE,
        )
        val notif = NotificationCompat.Builder(this, CHANNEL_ID)
            .setSmallIcon(R.drawable.ic_launcher_foreground)
            .setContentTitle(title)
            .setContentText(text)
            .setStyle(NotificationCompat.BigTextStyle().bigText(text))
            .setAutoCancel(true)
            .setContentIntent(openApp)
            .setPriority(NotificationCompat.PRIORITY_HIGH)
            .build()
        getSystemService(NotificationManager::class.java).notify(RESULT_NOTIF_ID, notif)
    }

    private fun stopMdns() {
        val m = pairingMdns
        pairingMdns = null
        if (m != null) {
            runCatching { m.stop() }
        }
    }

    override fun onDestroy() {
        main.removeCallbacks(autoTimeoutRunnable)
        stopMdns()
        WirelessAdbAudioManager.setPairingUiActive(false)
        super.onDestroy()
    }

    companion object {
        private const val CHANNEL_ID = "carclock_wireless_adb_pairing"
        private const val NOTIF_ID = 1002
        private const val RESULT_NOTIF_ID = 1003
        private const val SEARCH_TIMEOUT_MS = 150_000L

        private const val ACTION_START_SEARCH = "com.carclock.auto.ADB_PAIR_START"
        private const val ACTION_SUBMIT_CODE = "com.carclock.auto.ADB_PAIR_SUBMIT"
        private const val ACTION_CANCEL = "com.carclock.auto.ADB_PAIR_CANCEL"
        private const val KEY_PAIRING_CODE = "pairing_code"
        private const val EXTRA_HOST = "host"
        private const val EXTRA_PORT = "port"

        fun startPairing(context: Context) {
            val intent = Intent(context, WirelessAdbPairingService::class.java).setAction(ACTION_START_SEARCH)
            ContextCompat.startForegroundService(context, intent)
        }

        fun cancelPairing(context: Context) {
            runCatching {
                context.startService(Intent(context, WirelessAdbPairingService::class.java).setAction(ACTION_CANCEL))
            }
        }
    }
}
