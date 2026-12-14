package com.carclock.auto.nav

import android.Manifest
import android.annotation.SuppressLint
import android.content.Context
import android.content.pm.PackageManager
import android.location.Location
import android.location.LocationListener
import android.location.LocationManager
import android.os.Build
import android.os.Bundle
import android.os.Looper
import androidx.core.content.ContextCompat
import com.carclock.auto.AppLog
import java.util.Locale

/**
 * Normalized GPS fix forwarded from Android's [LocationManager] to Drive3D's `window.NavBridge.setGps`.
 */
data class CarGpsFix(
    val lat: Double,
    val lon: Double,
    val headingDeg: Double? = null,
    val speedMps: Double? = null,
    val accuracyM: Float? = null,
    val timestampMs: Long = System.currentTimeMillis(),
) {
    /** Formats a safe JavaScript call for `window.NavBridge.setGps(...)` using Locale.US decimals. */
    fun toBridgeScript(): String? {
        if (!lat.isFinite() || !lon.isFinite()) return null
        val sb = StringBuilder(128)
        sb.append("window.NavBridge&&window.NavBridge.setGps({lat:")
        sb.append(String.format(Locale.US, "%.7f", lat))
        sb.append(",lon:")
        sb.append(String.format(Locale.US, "%.7f", lon))
        if (headingDeg != null && headingDeg.isFinite()) {
            sb.append(",heading:")
            sb.append(String.format(Locale.US, "%.2f", headingDeg))
        }
        if (speedMps != null && speedMps.isFinite() && speedMps >= 0.0) {
            sb.append(",speedMps:")
            sb.append(String.format(Locale.US, "%.2f", speedMps))
        }
        if (accuracyM != null && accuracyM.isFinite() && accuracyM >= 0f) {
            sb.append(",accuracy:")
            sb.append(String.format(Locale.US, "%.1f", accuracyM))
        }
        sb.append("});")
        return sb.toString()
    }
}

/**
 * Lightweight Android [LocationManager] wrapper (no Play Services dependency) that streams
 * live phone GPS fixes into [CarNavHub] for the projected 3D Navigation tab.
 */
class CarLocationProvider(
    private val context: Context,
    private val onFix: (CarGpsFix) -> Unit,
) {
    private val appContext = context.applicationContext
    private var locationManager: LocationManager? = null
    private var started = false

    private val listener = object : LocationListener {
        override fun onLocationChanged(location: Location) {
            dispatchLocation(location)
        }

        @Deprecated("Deprecated in Android API 29")
        override fun onStatusChanged(provider: String?, status: Int, extras: Bundle?) {}
        override fun onProviderEnabled(provider: String) {}
        override fun onProviderDisabled(provider: String) {}
    }

    @SuppressLint("MissingPermission")
    fun start(): Boolean {
        if (started) return true
        if (!hasLocationPermission(appContext)) return false
        val lm = appContext.getSystemService(LocationManager::class.java) ?: return false
        locationManager = lm

        val candidates = buildList {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
                add(LocationManager.FUSED_PROVIDER)
            }
            add(LocationManager.GPS_PROVIDER)
            add(LocationManager.NETWORK_PROVIDER)
        }.filter { provider ->
            runCatching { lm.allProviders.contains(provider) }.getOrDefault(false)
        }

        var bestLast: Location? = null
        var subscribed = 0
        for (provider in candidates) {
            runCatching {
                val last = lm.getLastKnownLocation(provider)
                val currentBest = bestLast
                if (last != null && (currentBest == null || last.time > currentBest.time)) {
                    bestLast = last
                }
            }.let { }
            val ok = runCatching {
                lm.requestLocationUpdates(
                    provider,
                    UPDATE_INTERVAL_MS,
                    MIN_DISTANCE_M,
                    listener,
                    Looper.getMainLooper(),
                )
            }.isSuccess
            if (ok) subscribed++
        }

        if (subscribed > 0) {
            started = true
            AppLog.i("CarLocationProvider started across $subscribed provider(s)")
            bestLast?.let { loc ->
                val ageMs = System.currentTimeMillis() - loc.time
                if (ageMs in 0..MAX_LAST_KNOWN_AGE_MS) {
                    dispatchLocation(loc)
                }
            }
            return true
        }
        return false
    }

    fun stop() {
        if (!started) return
        started = false
        runCatching { locationManager?.removeUpdates(listener) }
        locationManager = null
    }

    private fun dispatchLocation(loc: Location) {
        val fix = CarGpsFix(
            lat = loc.latitude,
            lon = loc.longitude,
            headingDeg = if (loc.hasBearing()) loc.bearing.toDouble() else null,
            speedMps = if (loc.hasSpeed()) loc.speed.toDouble() else null,
            accuracyM = if (loc.hasAccuracy()) loc.accuracy else null,
            timestampMs = loc.time,
        )
        onFix(fix)
    }

    companion object {
        private const val UPDATE_INTERVAL_MS = 500L
        private const val MIN_DISTANCE_M = 1f
        private const val MAX_LAST_KNOWN_AGE_MS = 5 * 60 * 1000L

        fun hasLocationPermission(context: Context): Boolean {
            val fine = ContextCompat.checkSelfPermission(context, Manifest.permission.ACCESS_FINE_LOCATION) ==
                PackageManager.PERMISSION_GRANTED
            val coarse = ContextCompat.checkSelfPermission(context, Manifest.permission.ACCESS_COARSE_LOCATION) ==
                PackageManager.PERMISSION_GRANTED
            return fine || coarse
        }
    }
}
