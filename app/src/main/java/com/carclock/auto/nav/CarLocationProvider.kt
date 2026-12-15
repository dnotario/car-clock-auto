package com.carclock.auto.nav

import aap_protobuf.service.sensorsource.message.LocationDataOuterClass.LocationData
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
 * Normalized GPS fix forwarded from the car head unit's AAP `SENSOR_LOCATION` or Android's
 * [LocationManager] to Drive3D's `window.NavBridge.setGps`.
 */
data class CarGpsFix(
    val lat: Double,
    val lon: Double,
    val headingDeg: Double? = null,
    val speedMps: Double? = null,
    val accuracyM: Float? = null,
    val timestampMs: Long = System.currentTimeMillis(),
    val source: Source = Source.PHONE_FUSED,
) {
    enum class Source(val label: String, val priority: Int) {
        CAR_HEAD_UNIT("Car GPS", 3),
        PHONE_GPS("Phone GPS", 2),
        PHONE_FUSED("Phone Fused", 2),
        PHONE_NETWORK("Network", 1),
    }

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
        if (timestampMs > 0L) {
            sb.append(",ts:")
            sb.append(timestampMs)
        }
        sb.append("});")
        return sb.toString()
    }

    companion object {
        /**
         * Decodes an AAP head-unit [LocationData] sensor sample into a [CarGpsFix].
         * Rejects unset/zero `(0, 0)` or out-of-range coordinates that some cars emit before GPS lock.
         */
        fun fromAapLocation(
            loc: LocationData,
            nowMs: Long = System.currentTimeMillis(),
        ): CarGpsFix? {
            if (!loc.hasLatitudeE7() || !loc.hasLongitudeE7()) return null
            val lat = loc.latitudeE7 / 1e7
            val lon = loc.longitudeE7 / 1e7
            if (!lat.isFinite() || !lon.isFinite()) return null
            if (lat !in -90.0..90.0 || lon !in -180.0..180.0) return null
            if (kotlin.math.abs(lat) < 1e-5 && kotlin.math.abs(lon) < 1e-5) return null

            val heading = if (loc.hasBearingE6()) {
                val deg = loc.bearingE6 / 1_000_000.0
                if (deg.isFinite()) ((deg % 360.0) + 360.0) % 360.0 else null
            } else {
                null
            }
            val speed = if (loc.hasSpeedE3() && loc.speedE3 >= 0) {
                loc.speedE3 / 1_000.0
            } else {
                null
            }
            val accuracy = if (loc.hasAccuracyE3() && loc.accuracyE3 > 0) {
                loc.accuracyE3 / 1_000f
            } else {
                null
            }
            return CarGpsFix(
                lat = lat,
                lon = lon,
                headingDeg = heading,
                speedMps = speed,
                accuracyM = accuracy,
                timestampMs = nowMs,
                source = Source.CAR_HEAD_UNIT,
            )
        }
    }
}

/**
 * Lightweight Android [LocationManager] wrapper (no Play Services dependency) that streams
 * live phone GPS fixes into [CarNavHub] for the projected 3D Navigation view.
 */
class CarLocationProvider(
    context: Context,
    private val onFix: (CarGpsFix) -> Unit,
) {
    private val appContext = context.applicationContext
    private var locationManager: LocationManager? = null
    private var started = false
    private var loggedFirstFix = false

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
        val subscribedNames = ArrayList<String>()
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
            if (ok) {
                subscribed++
                subscribedNames += provider
            }
        }

        if (subscribed > 0) {
            started = true
            AppLog.i("CarLocationProvider started across ${subscribedNames.joinToString(", ")}")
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
        loggedFirstFix = false
        runCatching { locationManager?.removeUpdates(listener) }
        locationManager = null
    }

    private fun dispatchLocation(loc: Location) {
        val source = when (loc.provider) {
            LocationManager.GPS_PROVIDER -> CarGpsFix.Source.PHONE_GPS
            LocationManager.NETWORK_PROVIDER -> CarGpsFix.Source.PHONE_NETWORK
            else -> CarGpsFix.Source.PHONE_FUSED
        }
        val nowMs = System.currentTimeMillis()
        val fix = CarGpsFix(
            lat = loc.latitude,
            lon = loc.longitude,
            headingDeg = if (loc.hasBearing()) loc.bearing.toDouble() else null,
            speedMps = if (loc.hasSpeed()) loc.speed.toDouble() else null,
            accuracyM = if (loc.hasAccuracy()) loc.accuracy else null,
            timestampMs = resolveFixTimestampMs(loc.time, nowMs),
            source = source,
        )
        if (!loggedFirstFix) {
            loggedFirstFix = true
            AppLog.i(
                String.format(
                    Locale.US,
                    "GPS fix (%s): %.5f, %.5f (±%.0fm)",
                    source.label,
                    fix.lat,
                    fix.lon,
                    fix.accuracyM ?: 0f,
                ),
            )
        }
        onFix(fix)
    }

    companion object {
        private const val UPDATE_INTERVAL_MS = 500L
        private const val MIN_DISTANCE_M = 0f
        private const val MAX_LAST_KNOWN_AGE_MS = 5 * 60 * 1000L
        private const val HIGH_PRIORITY_STALE_MS = 12_000L
        private const val MAX_FIX_TIMESTAMP_AGE_MS = 10_000L
        private const val MAX_FUTURE_SKEW_MS = 500L

        /**
         * Preserves the real GPS hardware fix timestamp when it falls within a sane window around
         * [nowMs] so Drive3D can project fixes forward by true receiver/IPC latency, while guarding
         * against broken OEM GPS clocks or stale `getLastKnownLocation` timestamps.
         */
        fun resolveFixTimestampMs(rawLocationTimeMs: Long, nowMs: Long = System.currentTimeMillis()): Long {
            if (rawLocationTimeMs <= 0L) return nowMs
            val deltaMs = nowMs - rawLocationTimeMs
            return if (deltaMs in -MAX_FUTURE_SKEW_MS..MAX_FIX_TIMESTAMP_AGE_MS) {
                rawLocationTimeMs.coerceAtMost(nowMs)
            } else {
                nowMs
            }
        }

        /**
         * Pure arbitration helper deciding whether [candidate] should replace [current].
         *
         * Prevents noisy cell-tower `PHONE_NETWORK` fixes from clobbering fresh `CAR_HEAD_UNIT`,
         * `PHONE_GPS`, or `PHONE_FUSED` fixes while still allowing rapid cold-start lock and
         * automatic fallback if the higher-priority source goes stale (> 12 s).
         */
        fun shouldAcceptFix(
            current: CarGpsFix?,
            candidate: CarGpsFix,
            nowMs: Long = candidate.timestampMs,
        ): Boolean {
            if (!candidate.lat.isFinite() || !candidate.lon.isFinite()) return false
            if (current == null) return true

            val currentAgeMs = (nowMs - current.timestampMs).coerceAtLeast(0L)
            if (currentAgeMs >= HIGH_PRIORITY_STALE_MS) return true

            // Higher-priority source (e.g., Car roof GPS over phone network/GPS) always wins unless far worse accuracy.
            if (candidate.source.priority > current.source.priority) {
                val candAcc = candidate.accuracyM
                val curAcc = current.accuracyM
                if (candAcc != null && curAcc != null && candAcc > curAcc * 4f && candAcc > 80f) {
                    return false
                }
                return true
            }

            // Lower-priority source (e.g., cell-tower NETWORK) must NOT overwrite a fresh GPS/Fused/Car fix.
            if (candidate.source.priority < current.source.priority) {
                return false
            }

            // Same priority tier: reject dramatically degraded accuracy bursts (> 100m when we had < 25m recently)
            val candAcc = candidate.accuracyM
            val curAcc = current.accuracyM
            if (candAcc != null && curAcc != null && curAcc <= 25f && candAcc > 100f && currentAgeMs < 5_000L) {
                return false
            }
            return candidate.timestampMs >= current.timestampMs
        }

        fun hasLocationPermission(context: Context): Boolean {
            val fine = ContextCompat.checkSelfPermission(context, Manifest.permission.ACCESS_FINE_LOCATION) ==
                PackageManager.PERMISSION_GRANTED
            val coarse = ContextCompat.checkSelfPermission(context, Manifest.permission.ACCESS_COARSE_LOCATION) ==
                PackageManager.PERMISSION_GRANTED
            return fine || coarse
        }
    }
}
