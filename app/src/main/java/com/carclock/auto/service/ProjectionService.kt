package com.carclock.auto.service

import android.Manifest
import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.app.Service
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.content.pm.PackageManager
import android.content.pm.ServiceInfo
import android.hardware.usb.UsbAccessory
import android.hardware.usb.UsbManager
import android.media.projection.MediaProjectionManager
import android.os.Build
import android.os.IBinder
import androidx.core.app.NotificationCompat
import androidx.core.content.ContextCompat
import androidx.core.content.IntentCompat
import com.carclock.auto.AppLog
import com.carclock.auto.R
import com.carclock.auto.audio.AudioCapturePromptActivity
import com.carclock.auto.audio.AudioProjectionHolder
import com.carclock.auto.audio.CarAudioRoutingPrefs
import com.carclock.auto.audio.PhoneAudioMuter
import com.carclock.auto.car.CarClockSession
import com.carclock.auto.car.CarUiState
import com.carclock.auto.cert.CertificateStore
import com.carclock.auto.nav.CarLocationProvider
import com.carclock.auto.nav.CarNavHub
import com.carclock.auto.transport.HeadUnitServer
import com.carclock.auto.transport.UsbAccessoryTransport
import com.carclock.auto.ui.MainActivity
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import net.prototux.aare.aap.Transport

/**
 * Foreground service owning the active [CarClockSession], background [CarLocationProvider]
 * (with `FOREGROUND_SERVICE_TYPE_LOCATION` so GPS keeps updating while the phone screen is off
 * in the car), optional [HeadUnitServer], and optional user-authorized [AudioProjectionHolder]
 * (`MediaProjection` for USB car speaker audio).
 */
class ProjectionService : Service() {

    data class ServiceState(
        val status: String = "Idle",
        val connected: Boolean = false,
        val serverRunning: Boolean = false,
        val serverLan: Boolean = false,
        val audioCaptureAuthorized: Boolean = false,
        val audioStatus: String = "Not connected",
        val carUi: CarUiState = CarUiState(),
    )

    private lateinit var certs: CertificateStore
    private val audioProjection = AudioProjectionHolder()
    private var locationProvider: CarLocationProvider? = null
    private var server: HeadUnitServer? = null
    private var session: CarClockSession? = null
    private var activeUsbAccessory: UsbAccessory? = null
    private var hasMediaProjectionFgs = false

    private val usbDetachReceiver = object : BroadcastReceiver() {
        override fun onReceive(context: Context, intent: Intent) {
            if (intent.action != UsbManager.ACTION_USB_ACCESSORY_DETACHED) return
            val detached = IntentCompat.getParcelableExtra(intent, UsbManager.EXTRA_ACCESSORY, UsbAccessory::class.java)
            if (detached != null && detached == activeUsbAccessory) {
                AppLog.i("USB accessory detached")
                stopSession()
            }
        }
    }

    override fun onCreate() {
        super.onCreate()
        PhoneAudioMuter.recover(this)
        certs = CertificateStore(this)
        ensureNotificationChannel()
        startForegroundWithText(_state.value.status)
        ContextCompat.registerReceiver(
            this,
            usbDetachReceiver,
            IntentFilter(UsbManager.ACTION_USB_ACCESSORY_DETACHED),
            ContextCompat.RECEIVER_NOT_EXPORTED,
        )
    }

    override fun onBind(intent: Intent?): IBinder? = null

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        startForegroundWithText(_state.value.status)

        when (intent?.action) {
            ACTION_START_USB -> {
                val accessory = IntentCompat.getParcelableExtra(intent, EXTRA_ACCESSORY, UsbAccessory::class.java)
                if (accessory != null) connectUsb(accessory)
            }

            ACTION_START_SERVER -> {
                val lan = intent.getBooleanExtra(EXTRA_LAN, false)
                startServer(lan)
            }

            ACTION_STOP_SERVER -> {
                stopServer()
                maybeStopSelf()
            }

            ACTION_DISCONNECT -> {
                stopSession()
                maybeStopSelf()
            }

            ACTION_SET_AUDIO_CAPTURE -> {
                val resultCode = intent.getIntExtra(EXTRA_RESULT_CODE, 0)
                val data = IntentCompat.getParcelableExtra(intent, EXTRA_PROJECTION_DATA, Intent::class.java)
                if (data != null) {
                    enableAudioCapture(resultCode, data)
                }
            }

            ACTION_CLEAR_AUDIO_CAPTURE -> {
                disableAudioCapture()
                maybeStopSelf()
            }

            ACTION_REFRESH_AUDIO -> {
                startForegroundWithText(_state.value.status)
                session?.onAudioPermissionChanged()
                maybeStopSelf()
            }

            ACTION_REFRESH_MUTE_POLICY -> {
                session?.onPhoneMutePolicyChanged()
                session?.onBluetoothMediaPolicyChanged()
                maybeStopSelf()
            }

            ACTION_REFRESH_AUDIO_OUTPUT -> {
                session?.onAudioOutputModeChanged()
                updateState { it }
                maybeStopSelf()
            }

            ACTION_REFRESH_LOCATION -> {
                startForegroundWithText(_state.value.status)
                syncLocationProvider()
                maybeStopSelf()
            }

            ACTION_TEST_CAR_AUDIO -> {
                session?.playTestTone()
            }

            ACTION_TEST_CAR_MIC -> {
                session?.testCarMic()
            }

            ACTION_REQUEST_AUDIO_CAPTURE -> {
                runCatching {
                    startActivity(AudioCapturePromptActivity.createIntent(this))
                }.onFailure { e ->
                    AppLog.w("Could not open audio capture prompt from background: ${e.message}")
                }
                updateState {
                    it.copy(audioStatus = "Tap 'Enable Car Audio' notification on phone")
                }
            }
        }
        return START_NOT_STICKY
    }

    private fun syncLocationProvider() {
        val shouldRun = session != null && CarLocationProvider.hasLocationPermission(this)
        if (shouldRun) {
            val existing = locationProvider ?: CarLocationProvider(this) { fix ->
                CarNavHub.updateGpsFix(fix)
            }.also { locationProvider = it }
            existing.start()
        } else {
            locationProvider?.stop()
            locationProvider = null
        }
    }

    private fun enableAudioCapture(resultCode: Int, data: Intent) {
        try {
            // Android 14+ requires promoting the foreground service to MEDIA_PROJECTION
            // *before* calling MediaProjectionManager.getMediaProjection().
            hasMediaProjectionFgs = true
            startForegroundWithText(_state.value.status)

            val mpm = getSystemService(MediaProjectionManager::class.java)
            val mp = mpm.getMediaProjection(resultCode, data)
            if (mp == null) {
                hasMediaProjectionFgs = false
                startForegroundWithText(_state.value.status)
                AppLog.w("MediaProjectionManager returned null")
                return
            }

            audioProjection.setProjection(mp) {
                hasMediaProjectionFgs = false
                session?.onAudioCaptureAuthorizationChanged(false)
                updateState { it.copy(audioCaptureAuthorized = false) }
                startForegroundWithText(_state.value.status)
                maybeStopSelf()
            }
            session?.onAudioCaptureAuthorizationChanged(true)
            updateState { it.copy(audioCaptureAuthorized = true) }
        } catch (e: Exception) {
            AppLog.e("Failed to enable audio capture projection", e)
            hasMediaProjectionFgs = false
            startForegroundWithText(_state.value.status)
            updateState { it.copy(audioCaptureAuthorized = false) }
        }
    }

    private fun disableAudioCapture() {
        session?.onAudioCaptureAuthorizationChanged(false)
        audioProjection.release()
        hasMediaProjectionFgs = false
        updateState { it.copy(audioCaptureAuthorized = false) }
        startForegroundWithText(_state.value.status)
    }

    private fun connectUsb(accessory: UsbAccessory) {
        if (!UsbAccessoryTransport.isAndroidAuto(accessory)) {
            AppLog.w("Ignoring non-AA USB accessory: ${accessory.manufacturer} / ${accessory.model}")
            return
        }
        val usb = getSystemService(UsbManager::class.java)
        try {
            val transport = UsbAccessoryTransport(usb, accessory)
            activeUsbAccessory = accessory
            Thread({ startSession(transport) }, "carclock-usb-start").start()
        } catch (e: Exception) {
            AppLog.e("Failed to open USB accessory", e)
            updateState { it.copy(status = "USB error: ${e.message}", connected = false) }
            maybeStopSelf()
        }
    }

    private fun startServer(lan: Boolean) {
        if (server != null && _state.value.serverLan == lan) return
        stopServer()
        try {
            val s = HeadUnitServer(lan = lan) { transport ->
                activeUsbAccessory = null
                startSession(transport)
            }
            s.start()
            server = s
            val status = if (session == null) {
                if (lan) "Listening on @${HeadUnitServer.LOCAL_NAME} & LAN :${HeadUnitServer.PORT}"
                else "Listening on @${HeadUnitServer.LOCAL_NAME} (ADB)"
            } else {
                _state.value.status
            }
            updateState { it.copy(serverRunning = true, serverLan = lan, status = status) }
        } catch (e: Exception) {
            AppLog.e("Failed to start head unit server", e)
            updateState { it.copy(serverRunning = false, status = "Server error: ${e.message}") }
            maybeStopSelf()
        }
    }

    private fun stopServer() {
        server?.stop()
        server = null
        updateState {
            it.copy(
                serverRunning = false,
                serverLan = false,
                status = if (session == null) "Idle" else it.status,
            )
        }
    }

    @Synchronized
    private fun startSession(transport: Transport) {
        session?.stop()
        session = null

        val identity = certs.activeIdentity()
        val next = CarClockSession(
            context = this,
            transport = transport,
            identity = identity,
            audioProjection = audioProjection,
            listener = object : CarClockSession.Listener {
                override fun onStatus(status: String) {
                    updateState { it.copy(status = status, connected = true) }
                }

                override fun onUiStateChanged(state: CarUiState) {
                    updateState { it.copy(carUi = state) }
                }

                override fun onAudioStatusChanged(status: String) {
                    updateState { it.copy(audioStatus = status) }
                }

                override fun onEnded(reason: String, error: Throwable?) {
                    synchronized(this@ProjectionService) {
                        if (session != null) {
                            session = null
                            activeUsbAccessory = null
                        }
                    }
                    syncLocationProvider()
                    val nextStatus = when {
                        server != null -> "Waiting for head unit ($reason)"
                        else -> "Disconnected ($reason)"
                    }
                    updateState {
                        it.copy(
                            status = nextStatus,
                            connected = false,
                            audioStatus = "Not connected",
                            carUi = CarUiState(),
                        )
                    }
                    maybeStopSelf()
                }
            },
        )
        session = next
        startForegroundWithText(_state.value.status)
        syncLocationProvider()
        next.start()
    }

    private fun stopSession() {
        session?.stop()
        session = null
        activeUsbAccessory = null
        syncLocationProvider()
        updateState {
            it.copy(
                connected = false,
                audioStatus = "Not connected",
                status = if (server != null) "Waiting for head unit" else "Idle",
                carUi = CarUiState(),
            )
        }
    }

    private fun maybeStopSelf() {
        if (session == null && server == null && !audioProjection.isAuthorized) {
            stopForeground(STOP_FOREGROUND_REMOVE)
            stopSelf()
        }
    }

    private fun updateState(transform: (ServiceState) -> ServiceState) {
        val next = transform(_state.value)
        _state.value = next
        val nm = getSystemService(NotificationManager::class.java)
        nm.notify(NOTIF_ID, buildNotification(next.status))
    }

    private fun startForegroundWithText(text: String) {
        val notif = buildNotification(text)
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            val baseType = ServiceInfo.FOREGROUND_SERVICE_TYPE_CONNECTED_DEVICE or
                (if (hasMediaProjectionFgs) ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PROJECTION else 0)
            val wantsLocation = CarLocationProvider.hasLocationPermission(this)
            val wantsMic = Build.VERSION.SDK_INT >= Build.VERSION_CODES.R &&
                ContextCompat.checkSelfPermission(this, Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED
            val fullType = baseType or
                (if (wantsLocation) ServiceInfo.FOREGROUND_SERVICE_TYPE_LOCATION else 0) or
                (if (wantsMic) ServiceInfo.FOREGROUND_SERVICE_TYPE_MICROPHONE else 0)
            try {
                startForeground(NOTIF_ID, notif, fullType)
            } catch (e: SecurityException) {
                // Retry progressively without restricted background FGS types (microphone, then location)
                val withoutMic = baseType or (if (wantsLocation) ServiceInfo.FOREGROUND_SERVICE_TYPE_LOCATION else 0)
                if (wantsMic && withoutMic != fullType) {
                    try {
                        AppLog.w("Foreground service microphone promotion deferred (${e.message})")
                        startForeground(NOTIF_ID, notif, withoutMic)
                        return
                    } catch (e2: SecurityException) {
                        AppLog.w("Foreground service location promotion deferred (${e2.message})")
                        startForeground(NOTIF_ID, notif, baseType)
                        return
                    }
                }
                AppLog.w("Foreground service location promotion deferred (${e.message})")
                startForeground(NOTIF_ID, notif, baseType)
            }
        } else {
            startForeground(NOTIF_ID, notif)
        }
    }

    private fun ensureNotificationChannel() {
        val nm = getSystemService(NotificationManager::class.java)
        val channel = NotificationChannel(
            CHANNEL_ID,
            "CarClock Auto Projection",
            NotificationManager.IMPORTANCE_LOW,
        )
        nm.createNotificationChannel(channel)
    }

    private fun buildNotification(status: String): Notification {
        val openIntent = PendingIntent.getActivity(
            this,
            0,
            Intent(this, MainActivity::class.java),
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE,
        )
        val builder = NotificationCompat.Builder(this, CHANNEL_ID)
            .setSmallIcon(R.drawable.ic_launcher_foreground)
            .setContentTitle(getString(R.string.app_name))
            .setContentText(status)
            .setOngoing(true)
            .setContentIntent(openIntent)
        val current = _state.value
        if (CarAudioRoutingPrefs.shouldShowCaptureNotificationAction(
                mode = CarAudioRoutingPrefs.getOutputMode(this),
                connected = current.connected,
                audioCaptureAuthorized = current.audioCaptureAuthorized,
            )
        ) {
            val enableAudioIntent = PendingIntent.getActivity(
                this,
                1,
                AudioCapturePromptActivity.createIntent(this),
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE,
            )
            builder.addAction(0, "Enable Car Audio", enableAudioIntent)
        }
        return builder.build()
    }

    override fun onDestroy() {
        runCatching { unregisterReceiver(usbDetachReceiver) }
        locationProvider?.stop()
        locationProvider = null
        stopSession()
        stopServer()
        audioProjection.release()
        hasMediaProjectionFgs = false
        _state.value = _state.value.copy(audioCaptureAuthorized = false)
        super.onDestroy()
    }

    companion object {
        private const val CHANNEL_ID = "carclock_projection"
        private const val NOTIF_ID = 1001

        private const val ACTION_START_USB = "com.carclock.auto.START_USB"
        private const val ACTION_START_SERVER = "com.carclock.auto.START_SERVER"
        private const val ACTION_STOP_SERVER = "com.carclock.auto.STOP_SERVER"
        private const val ACTION_DISCONNECT = "com.carclock.auto.DISCONNECT"
        private const val ACTION_SET_AUDIO_CAPTURE = "com.carclock.auto.SET_AUDIO_CAPTURE"
        private const val ACTION_CLEAR_AUDIO_CAPTURE = "com.carclock.auto.CLEAR_AUDIO_CAPTURE"
        private const val ACTION_REFRESH_AUDIO = "com.carclock.auto.REFRESH_AUDIO"
        private const val ACTION_REFRESH_MUTE_POLICY = "com.carclock.auto.REFRESH_MUTE_POLICY"
        private const val ACTION_REFRESH_AUDIO_OUTPUT = "com.carclock.auto.REFRESH_AUDIO_OUTPUT"
        private const val ACTION_REFRESH_LOCATION = "com.carclock.auto.REFRESH_LOCATION"
        private const val ACTION_TEST_CAR_AUDIO = "com.carclock.auto.TEST_CAR_AUDIO"
        private const val ACTION_TEST_CAR_MIC = "com.carclock.auto.TEST_CAR_MIC"
        private const val ACTION_REQUEST_AUDIO_CAPTURE = "com.carclock.auto.REQUEST_AUDIO_CAPTURE"
        private const val EXTRA_ACCESSORY = "accessory"
        private const val EXTRA_LAN = "lan"
        private const val EXTRA_RESULT_CODE = "result_code"
        private const val EXTRA_PROJECTION_DATA = "projection_data"

        private val _state = MutableStateFlow(ServiceState())
        val state: StateFlow<ServiceState> = _state.asStateFlow()

        fun startUsb(context: Context, accessory: UsbAccessory) {
            val i = Intent(context, ProjectionService::class.java)
                .setAction(ACTION_START_USB)
                .putExtra(EXTRA_ACCESSORY, accessory)
            ContextCompat.startForegroundService(context, i)
        }

        fun startServer(context: Context, lan: Boolean) {
            val i = Intent(context, ProjectionService::class.java)
                .setAction(ACTION_START_SERVER)
                .putExtra(EXTRA_LAN, lan)
            context.startService(i)
        }

        fun stopServer(context: Context) {
            context.startService(Intent(context, ProjectionService::class.java).setAction(ACTION_STOP_SERVER))
        }

        fun disconnect(context: Context) {
            context.startService(Intent(context, ProjectionService::class.java).setAction(ACTION_DISCONNECT))
        }

        fun setAudioCapture(context: Context, resultCode: Int, data: Intent) {
            val i = Intent(context, ProjectionService::class.java)
                .setAction(ACTION_SET_AUDIO_CAPTURE)
                .putExtra(EXTRA_RESULT_CODE, resultCode)
                .putExtra(EXTRA_PROJECTION_DATA, data)
            context.startService(i)
        }

        fun clearAudioCapture(context: Context) {
            context.startService(Intent(context, ProjectionService::class.java).setAction(ACTION_CLEAR_AUDIO_CAPTURE))
        }

        fun refreshAudioCapture(context: Context) {
            if (_state.value.connected) {
                context.startService(Intent(context, ProjectionService::class.java).setAction(ACTION_REFRESH_AUDIO))
            }
        }

        fun refreshPhoneMutePolicy(context: Context) {
            if (_state.value.connected) {
                context.startService(Intent(context, ProjectionService::class.java).setAction(ACTION_REFRESH_MUTE_POLICY))
            }
        }

        fun refreshAudioOutputMode(context: Context) {
            if (_state.value.connected) {
                context.startService(Intent(context, ProjectionService::class.java).setAction(ACTION_REFRESH_AUDIO_OUTPUT))
            }
        }

        fun refreshLocationPermission(context: Context) {
            if (_state.value.connected) {
                context.startService(Intent(context, ProjectionService::class.java).setAction(ACTION_REFRESH_LOCATION))
            }
        }

        fun playTestCarAudio(context: Context) {
            if (_state.value.connected) {
                context.startService(Intent(context, ProjectionService::class.java).setAction(ACTION_TEST_CAR_AUDIO))
            }
        }

        fun testCarMic(context: Context) {
            if (_state.value.connected) {
                context.startService(Intent(context, ProjectionService::class.java).setAction(ACTION_TEST_CAR_MIC))
            }
        }

        fun requestAudioCapturePrompt(context: Context) {
            if (_state.value.connected) {
                context.startService(Intent(context, ProjectionService::class.java).setAction(ACTION_REQUEST_AUDIO_CAPTURE))
            } else {
                runCatching { context.startActivity(AudioCapturePromptActivity.createIntent(context)) }
            }
        }
    }
}
