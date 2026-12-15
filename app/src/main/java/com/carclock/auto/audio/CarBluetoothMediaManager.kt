package com.carclock.auto.audio

import android.Manifest
import android.annotation.SuppressLint
import android.bluetooth.BluetoothA2dp
import android.bluetooth.BluetoothAdapter
import android.bluetooth.BluetoothClass
import android.bluetooth.BluetoothDevice
import android.bluetooth.BluetoothManager
import android.bluetooth.BluetoothProfile
import android.companion.CompanionDeviceManager
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.content.SharedPreferences
import android.content.pm.PackageManager
import android.os.Build
import android.os.Handler
import android.os.Looper
import androidx.core.content.ContextCompat
import androidx.core.content.IntentCompat
import com.carclock.auto.AppLog
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow

/**
 * Stops car Bluetooth A2DP media routing while AAP projection is active (leaving HFP hands-free
 * phone calls untouched) and restores it when projection ends.
 *
 * Why this matters: when a phone stays connected to the car over Bluetooth A2DP during USB AAP
 * projection, Android routes music apps over Bluetooth A2DP (often hardware-offloaded, which
 * bypasses `AudioPlaybackCapture`) while the car mutes its own Bluetooth input in Android Auto mode.
 * Stopping A2DP forces media playback onto the phone's local software mixer so `CarAudioStreamer`
 * captures it cleanly and streams it to the car speakers over AAP.
 */
class CarBluetoothMediaManager(
    context: Context,
    private val onA2dpRouteChanged: () -> Unit = {},
) {
    data class BtCandidate(
        val address: String,
        val name: String,
        val deviceClass: Int,
    )

    private val appContext = context.applicationContext
    private val main = Handler(Looper.getMainLooper())
    private val adapter: BluetoothAdapter? =
        appContext.getSystemService(BluetoothManager::class.java)?.adapter

    private var active = false
    private var carAddress: String? = null
    private var headUnitName: String = ""
    private var a2dpProxy: BluetoothA2dp? = null
    private var proxyRequested = false
    private var stoppedDevice: BluetoothDevice? = null
    private var disconnectedByUs = false
    private var deactivatedByUs = false
    private var receiverRegistered = false

    private val a2dpReceiver = object : BroadcastReceiver() {
        @SuppressLint("MissingPermission")
        override fun onReceive(ctx: Context, intent: Intent) {
            if (intent.action != BluetoothA2dp.ACTION_CONNECTION_STATE_CHANGED) return
            val state = intent.getIntExtra(BluetoothProfile.EXTRA_STATE, BluetoothProfile.STATE_DISCONNECTED)
            val device = IntentCompat.getParcelableExtra(intent, BluetoothDevice.EXTRA_DEVICE, BluetoothDevice::class.java)
            onA2dpRouteChanged()
            if (!active) return
            val mode = CarAudioRoutingPrefs.getOutputMode(appContext)
            if (mode == CarAudioOutputMode.BLUETOOTH) {
                if (state == BluetoothProfile.STATE_CONNECTED && device != null) {
                    val label = safeName(device).ifBlank { device.address }
                    updateStatus("Connected to $label (A2DP)")
                } else if (state == BluetoothProfile.STATE_DISCONNECTED) {
                    updateStatus("Bluetooth audio active — connect car BT")
                }
                return
            }
            if (!CarAudioRoutingPrefs.shouldSuppressCarBluetoothA2dp(mode, isStopBtMediaEnabled(appContext))) return
            if (state == BluetoothProfile.STATE_CONNECTED && device != null) {
                val proxy = a2dpProxy ?: return
                if (matchesTargetCar(device)) {
                    AppLog.i("Car BT media: head unit reconnected A2DP (${safeName(device)}) — stopping A2DP again")
                    stopA2dpForDevice(proxy, device)
                }
            }
        }
    }

    private val profileListener = object : BluetoothProfile.ServiceListener {
        override fun onServiceConnected(profile: Int, proxy: BluetoothProfile) {
            if (profile != BluetoothProfile.A2DP) return
            val a2dp = proxy as? BluetoothA2dp ?: return
            main.post {
                if (!active) {
                    runCatching { adapter?.closeProfileProxy(BluetoothProfile.A2DP, a2dp) }
                    return@post
                }
                a2dpProxy = a2dp
                if (CarAudioRoutingPrefs.getOutputMode(appContext) == CarAudioOutputMode.BLUETOOTH) {
                    ensureCarBluetoothA2dpConnected()
                } else {
                    enforceStopA2dpIfEnabled()
                }
            }
        }

        override fun onServiceDisconnected(profile: Int) {
            if (profile == BluetoothProfile.A2DP) {
                main.post { a2dpProxy = null }
            }
        }
    }

    /** Called when an AAP projection session starts (or discovers the car's BT MAC address). Main thread. */
    fun onProjectionStarted(carBtAddress: String?, headUnitName: String) {
        active = true
        if (!carBtAddress.isNullOrBlank()) {
            this.carAddress = carBtAddress.trim().uppercase()
        }
        if (headUnitName.isNotBlank()) {
            this.headUnitName = headUnitName.trim()
        }

        val mode = CarAudioRoutingPrefs.getOutputMode(appContext)
        if (mode == CarAudioOutputMode.BLUETOOTH) {
            onBluetoothModeActive(this.carAddress, this.headUnitName)
            return
        }
        if (!isStopBtMediaEnabled(appContext)) {
            updateStatus("Auto-stop car BT media is off")
            return
        }
        if (!hasBluetoothConnectPermission(appContext)) {
            updateStatus("Grant Nearby Devices permission to stop car BT media")
            AppLog.w("Car BT media: missing BLUETOOTH_CONNECT permission; cannot stop car A2DP automatically")
            return
        }
        val bt = adapter
        if (bt == null || !bt.isEnabled) {
            updateStatus("Bluetooth is off (USB car audio ready)")
            return
        }

        registerReceiverIfNeeded()
        val existingProxy = a2dpProxy
        if (existingProxy != null) {
            enforceStopA2dpIfEnabled()
        } else if (!proxyRequested) {
            proxyRequested = true
            val ok = runCatching {
                bt.getProfileProxy(appContext, profileListener, BluetoothProfile.A2DP)
            }.getOrDefault(false)
            if (!ok) {
                proxyRequested = false
                updateStatus("Could not bind Bluetooth A2DP profile")
            }
        }
    }

    /**
     * Keeps car Bluetooth A2DP active (and restores/reconnects it if we previously stopped it
     * during USB audio mode). Called when [CarAudioOutputMode.BLUETOOTH] is active. Main thread.
     */
    fun onBluetoothModeActive(carBtAddress: String?, headUnitName: String) {
        active = true
        if (!carBtAddress.isNullOrBlank()) {
            this.carAddress = carBtAddress.trim().uppercase()
        }
        if (headUnitName.isNotBlank()) {
            this.headUnitName = headUnitName.trim()
        }
        if (stoppedDevice != null) {
            restoreA2dpIfNeeded()
            main.postDelayed({ onA2dpRouteChanged() }, 400L)
        }
        val bt = adapter
        if (bt == null || !bt.isEnabled) {
            updateStatus("Bluetooth is off — turn on Bluetooth for car audio")
            return
        }
        if (!hasBluetoothConnectPermission(appContext)) {
            updateStatus("Bluetooth audio active (Car A2DP)")
            return
        }
        registerReceiverIfNeeded()
        val existingProxy = a2dpProxy
        if (existingProxy != null) {
            ensureCarBluetoothA2dpConnected()
        } else if (!proxyRequested) {
            proxyRequested = true
            val ok = runCatching {
                bt.getProfileProxy(appContext, profileListener, BluetoothProfile.A2DP)
            }.getOrDefault(false)
            if (!ok) {
                proxyRequested = false
                updateStatus("Bluetooth audio active (Car A2DP)")
            }
        }
    }

    /** Re-evaluates after user toggles the setting or grants Bluetooth permission mid-session. Main thread. */
    fun refreshPolicy() {
        if (!active) return
        val mode = CarAudioRoutingPrefs.getOutputMode(appContext)
        if (mode == CarAudioOutputMode.BLUETOOTH) {
            onBluetoothModeActive(carAddress, headUnitName)
        } else if (isStopBtMediaEnabled(appContext)) {
            onProjectionStarted(carAddress, headUnitName)
        } else {
            restoreA2dpIfNeeded()
            updateStatus("Auto-stop car BT media is off")
        }
    }

    /**
     * Temporarily restores car Bluetooth A2DP when USB playback capture is unavailable or blocked
     * by a DRM/AAudio media app (e.g. Spotify), preventing audio from falling back to phone speakers.
     */
    fun restoreForBlockedCapture(reason: String) {
        if (stoppedDevice != null) {
            restoreA2dpIfNeeded()
            main.postDelayed({ onA2dpRouteChanged() }, 400L)
        }
        updateStatus(reason)
    }

    /** Called when AAP projection ends: restores car A2DP if we stopped it and cleans up. Main thread. */
    fun onProjectionStopped() {
        active = false
        unregisterReceiverIfNeeded()
        restoreA2dpIfNeeded()
        val proxy = a2dpProxy
        a2dpProxy = null
        proxyRequested = false
        if (proxy != null) {
            runCatching { adapter?.closeProfileProxy(BluetoothProfile.A2DP, proxy) }
        }
        carAddress = null
        headUnitName = ""
        updateStatus("Idle")
    }

    @SuppressLint("MissingPermission")
    private fun ensureCarBluetoothA2dpConnected() {
        if (!active || !hasBluetoothConnectPermission(appContext)) return
        val proxy = a2dpProxy ?: return
        val connected = runCatching { proxy.connectedDevices }.getOrDefault(emptyList())
        val associated = associatedMacAddresses(appContext)
        if (connected.isNotEmpty()) {
            val candidates = connected.map { dev ->
                BtCandidate(
                    address = dev.address.orEmpty().uppercase(),
                    name = safeName(dev),
                    deviceClass = runCatching { dev.bluetoothClass?.deviceClass ?: 0 }.getOrDefault(0),
                )
            }
            val chosen = selectCarA2dpDevice(
                connected = candidates,
                carBtAddress = carAddress,
                headUnitName = headUnitName,
                associatedAddresses = associated,
            ) ?: candidates.first()
            val label = chosen.name.ifBlank { chosen.address }
            updateStatus("Connected to $label (A2DP)")
            return
        }

        // Not connected yet: best-effort reconnect to paired car device if bonded.
        val bonded = runCatching { adapter?.bondedDevices?.toList() }.getOrNull().orEmpty()
        if (bonded.isNotEmpty()) {
            val bondedCandidates = bonded.map { dev ->
                BtCandidate(
                    address = dev.address.orEmpty().uppercase(),
                    name = safeName(dev),
                    deviceClass = runCatching { dev.bluetoothClass?.deviceClass ?: 0 }.getOrDefault(0),
                )
            }
            val carCandidate = selectCarA2dpDevice(
                connected = bondedCandidates,
                carBtAddress = carAddress,
                headUnitName = headUnitName,
                associatedAddresses = associated,
            )
            val targetDevice = carCandidate?.let { c ->
                bonded.firstOrNull { it.address.equals(c.address, ignoreCase = true) }
            }
            if (targetDevice != null) {
                val label = safeName(targetDevice).ifBlank { targetDevice.address }
                val ok = invokeBooleanMethod(proxy, "connect", BluetoothDevice::class.java, targetDevice)
                AppLog.i("Car BT media: Bluetooth mode connect A2DP on $label -> $ok")
                updateStatus(if (ok) "Connecting to $label (A2DP)…" else "Ready — connect $label in Bluetooth settings")
                return
            }
        }
        updateStatus("Ready — connect phone to car Bluetooth")
    }

    @SuppressLint("MissingPermission")
    private fun enforceStopA2dpIfEnabled() {
        val mode = CarAudioRoutingPrefs.getOutputMode(appContext)
        if (!active || !CarAudioRoutingPrefs.shouldSuppressCarBluetoothA2dp(mode, isStopBtMediaEnabled(appContext)) || !hasBluetoothConnectPermission(appContext)) return
        val proxy = a2dpProxy ?: return
        val connected = runCatching { proxy.connectedDevices }.getOrDefault(emptyList())
        if (connected.isEmpty()) {
            updateStatus("No car Bluetooth A2DP active (USB audio ready)")
            return
        }

        val candidates = connected.map { dev ->
            BtCandidate(
                address = dev.address.orEmpty().uppercase(),
                name = safeName(dev),
                deviceClass = runCatching { dev.bluetoothClass?.deviceClass ?: 0 }.getOrDefault(0),
            )
        }
        val associated = associatedMacAddresses(appContext)
        val chosen = selectCarA2dpDevice(
            connected = candidates,
            carBtAddress = carAddress,
            headUnitName = headUnitName,
            associatedAddresses = associated,
        )
        if (chosen == null) {
            updateStatus("Connected BT media device does not look like car — left unchanged")
            return
        }
        val targetDevice = connected.firstOrNull { it.address.equals(chosen.address, ignoreCase = true) } ?: return
        stopA2dpForDevice(proxy, targetDevice)
    }

    @SuppressLint("MissingPermission", "PrivateApi", "DiscouragedPrivateApi")
    private fun stopA2dpForDevice(proxy: BluetoothA2dp, device: BluetoothDevice) {
        val label = safeName(device).ifBlank { device.address }
        var stopped = false

        // 1. Remove active A2DP audio device (keeps HFP calls intact and moves media back to local mixer).
        val removedActive = tryRemoveActiveAudioDevice(proxy)
        if (removedActive) {
            deactivatedByUs = true
            stoppedDevice = device
            stopped = true
            AppLog.i("Car BT media: cleared active Bluetooth A2DP audio device ($label)")
        }

        // 2. Disconnect A2DP media profile specifically (leaving HFP hands-free calls connected).
        val disconnectedA2dp = invokeBooleanMethod(proxy, "disconnect", BluetoothDevice::class.java, device)
        if (disconnectedA2dp) {
            disconnectedByUs = true
            stoppedDevice = device
            stopped = true
            AppLog.i("Car BT media: disconnected Bluetooth A2DP media profile on $label (HFP calls kept)")
        }

        if (stopped) {
            updateStatus("Stopped car BT media ($label) — routing via USB AAP")
            main.postDelayed({ onA2dpRouteChanged() }, 400L)
        } else {
            AppLog.w("Car BT media: Android blocked programmatic A2DP stop for $label — disable 'Media audio' in car BT settings")
            updateStatus("Android blocked auto BT stop for $label — turn off Media audio in car BT settings")
        }
    }

    @SuppressLint("MissingPermission", "PrivateApi", "DiscouragedPrivateApi")
    private fun restoreA2dpIfNeeded() {
        val dev = stoppedDevice ?: return
        val proxy = a2dpProxy
        val label = safeName(dev).ifBlank { dev.address }
        if (proxy != null && hasBluetoothConnectPermission(appContext)) {
            if (disconnectedByUs) {
                val ok = invokeBooleanMethod(proxy, "connect", BluetoothDevice::class.java, dev)
                AppLog.i("Car BT media: reconnect A2DP on $label -> $ok")
            } else if (deactivatedByUs) {
                val ok = invokeBooleanMethod(proxy, "setActiveDevice", BluetoothDevice::class.java, dev)
                AppLog.i("Car BT media: restore active A2DP on $label -> $ok")
            }
        }
        stoppedDevice = null
        disconnectedByUs = false
        deactivatedByUs = false
    }

    @SuppressLint("PrivateApi", "DiscouragedPrivateApi")
    private fun tryRemoveActiveAudioDevice(proxy: BluetoothA2dp): Boolean {
        // Try BluetoothAdapter.removeActiveDevice(ACTIVE_DEVICE_AUDIO = 0) on Android 13+
        val bt = adapter
        if (bt != null) {
            val ok = runCatching {
                val m = BluetoothAdapter::class.java.getMethod("removeActiveDevice", Int::class.javaPrimitiveType)
                m.invoke(bt, ACTIVE_DEVICE_AUDIO) as? Boolean ?: false
            }.getOrDefault(false)
            if (ok) return true
        }
        // Fallback: BluetoothA2dp.setActiveDevice(null)
        return runCatching {
            val m = BluetoothA2dp::class.java.getMethod("setActiveDevice", BluetoothDevice::class.java)
            m.invoke(proxy, null) as? Boolean ?: false
        }.getOrDefault(false)
    }

    @SuppressLint("PrivateApi", "DiscouragedPrivateApi")
    private fun invokeBooleanMethod(target: Any, methodName: String, paramType: Class<*>, arg: Any?): Boolean =
        runCatching {
            val m = target.javaClass.getMethod(methodName, paramType)
            m.invoke(target, arg) as? Boolean ?: false
        }.getOrDefault(false)

    @SuppressLint("MissingPermission")
    private fun matchesTargetCar(device: BluetoothDevice): Boolean {
        val candidate = BtCandidate(
            address = device.address.orEmpty().uppercase(),
            name = safeName(device),
            deviceClass = runCatching { device.bluetoothClass?.deviceClass ?: 0 }.getOrDefault(0),
        )
        return selectCarA2dpDevice(
            connected = listOf(candidate),
            carBtAddress = carAddress,
            headUnitName = headUnitName,
            associatedAddresses = associatedMacAddresses(appContext),
        ) != null
    }

    @SuppressLint("MissingPermission")
    private fun safeName(device: BluetoothDevice): String =
        runCatching { device.name.orEmpty().trim() }.getOrDefault("")

    private fun registerReceiverIfNeeded() {
        if (receiverRegistered) return
        val filter = IntentFilter(BluetoothA2dp.ACTION_CONNECTION_STATE_CHANGED)
        runCatching {
            ContextCompat.registerReceiver(appContext, a2dpReceiver, filter, ContextCompat.RECEIVER_EXPORTED)
            receiverRegistered = true
        }
    }

    private fun unregisterReceiverIfNeeded() {
        if (!receiverRegistered) return
        receiverRegistered = false
        runCatching { appContext.unregisterReceiver(a2dpReceiver) }
    }

    private fun updateStatus(text: String) {
        _status.value = text
    }

    companion object {
        private const val PREFS_NAME = "carclock_bt_media"
        private const val KEY_STOP_BT_MEDIA = "stop_car_bt_media_enabled"
        private const val ACTIVE_DEVICE_AUDIO = 0 // BluetoothAdapter.ACTIVE_DEVICE_AUDIO

        private val _status = MutableStateFlow("Idle")
        val status: StateFlow<String> = _status.asStateFlow()

        fun isStopBtMediaEnabled(context: Context): Boolean =
            prefs(context).getBoolean(KEY_STOP_BT_MEDIA, true)

        fun setStopBtMediaEnabled(context: Context, enabled: Boolean) {
            prefs(context).edit().putBoolean(KEY_STOP_BT_MEDIA, enabled).apply()
        }

        fun hasBluetoothConnectPermission(context: Context): Boolean =
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
                ContextCompat.checkSelfPermission(context, Manifest.permission.BLUETOOTH_CONNECT) ==
                    PackageManager.PERMISSION_GRANTED
            } else {
                true
            }

        fun associatedMacAddresses(context: Context): Set<String> {
            val cdm = context.getSystemService(CompanionDeviceManager::class.java) ?: return emptySet()
            return if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
                runCatching {
                    cdm.myAssociations.mapNotNull { it.deviceMacAddress?.toString()?.uppercase() }.toSet()
                }.getOrDefault(emptySet())
            } else {
                @Suppress("DEPRECATION")
                runCatching { cdm.associations.map { it.uppercase() }.toSet() }.getOrDefault(emptySet())
            }
        }

        /**
         * Pure selection helper: chooses the connected A2DP device that belongs to the car head unit.
         *
         * Priority:
         * 1. Exact Bluetooth MAC match with the car's AAP `BluetoothService.carAddress`,
         * 2. Exact MAC match with a `CompanionDeviceManager`-associated device,
         * 3. Name token match against the discovered `headUnitName`,
         * 4. Car audio / hands-free Bluetooth device class (`AUDIO_VIDEO_CAR_AUDIO` / `AUDIO_VIDEO_HANDSFREE`),
         *    or single connected device when `carBtAddress` is unknown and name hints at a vehicle.
         */
        fun selectCarA2dpDevice(
            connected: List<BtCandidate>,
            carBtAddress: String?,
            headUnitName: String,
            associatedAddresses: Set<String> = emptySet(),
        ): BtCandidate? {
            if (connected.isEmpty()) return null

            val normalizedCarMac = carBtAddress?.trim()?.uppercase()?.takeIf { it.isNotEmpty() }
            if (normalizedCarMac != null) {
                connected.firstOrNull { it.address.equals(normalizedCarMac, ignoreCase = true) }?.let { return it }
            }

            if (associatedAddresses.isNotEmpty()) {
                connected.firstOrNull { it.address.uppercase() in associatedAddresses }?.let { return it }
            }

            val tokens = headUnitName
                .lowercase()
                .split(Regex("[^a-z0-9]+"))
                .filter { it.length >= 3 && it !in GENERIC_HU_WORDS }
            if (tokens.isNotEmpty()) {
                connected.firstOrNull { dev ->
                    val n = dev.name.lowercase()
                    tokens.any { tok -> n.contains(tok) }
                }?.let { return it }
            }

            return connected.firstOrNull { dev ->
                dev.deviceClass == BluetoothClass.Device.AUDIO_VIDEO_CAR_AUDIO ||
                    dev.deviceClass == BluetoothClass.Device.AUDIO_VIDEO_HANDSFREE
            }
        }

        private val GENERIC_HU_WORDS = setOf(
            "head", "unit", "auto", "android", "car", "audio", "system", "display", "screen", "unknown",
        )

        private fun prefs(context: Context): SharedPreferences =
            context.applicationContext.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
    }
}
