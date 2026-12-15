package com.carclock.auto.messaging

import android.Manifest
import android.annotation.SuppressLint
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.net.Uri
import android.os.Bundle
import android.telecom.TelecomManager
import androidx.core.content.ContextCompat
import com.carclock.auto.AppLog

/**
 * Places outgoing hands-free phone calls for voice-initiated call commands
 * (e.g. "Call Mom", "Phone Alex at work") after explicit driver confirmation on the car screen.
 *
 * Prefers [TelecomManager.placeCall] so outgoing calls can start cleanly over the car's
 * Bluetooth HFP hands-free profile even while projection is running in the background, with
 * an [Intent.ACTION_CALL] fallback.
 */
object CarPhoneCaller {

    fun hasCallPhonePermission(context: Context): Boolean =
        ContextCompat.checkSelfPermission(context, Manifest.permission.CALL_PHONE) == PackageManager.PERMISSION_GRANTED

    /**
     * Places an outgoing call to [phoneNumber]. Requires [Manifest.permission.CALL_PHONE].
     */
    @SuppressLint("MissingPermission")
    fun placeCall(context: Context, phoneNumber: String): Result<Unit> {
        val dialable = normalizeDialableNumber(phoneNumber)
        if (dialable.isEmpty()) {
            return Result.failure(IllegalArgumentException("Recipient phone number is empty"))
        }
        if (!hasCallPhonePermission(context)) {
            return Result.failure(SecurityException("Grant Phone Call permission in CarClock Auto first"))
        }

        val appCtx = context.applicationContext
        val uri = Uri.fromParts("tel", dialable, null)

        return runCatching {
            val telecom = appCtx.getSystemService(TelecomManager::class.java)
            val placedViaTelecom = if (telecom != null) {
                runCatching {
                    telecom.placeCall(uri, Bundle())
                    true
                }.onFailure { e ->
                    AppLog.w("TelecomManager.placeCall failed (${e.message}), trying ACTION_CALL")
                }.getOrDefault(false)
            } else {
                false
            }

            if (!placedViaTelecom) {
                val intent = Intent(Intent.ACTION_CALL, uri).apply {
                    addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                }
                appCtx.startActivity(intent)
            }
            AppLog.i("Placed voice phone call to ${CarSmsSender.maskPhoneForLog(dialable)}")
        }.onFailure { e ->
            AppLog.w("Voice phone call failed: ${e.message}", e)
        }
    }

    /** Strips formatting spaces/dashes/parens while preserving valid dialer characters. */
    internal fun normalizeDialableNumber(raw: String): String {
        val trimmed = raw.trim()
        if (trimmed.isEmpty()) return ""
        val sb = StringBuilder(trimmed.length)
        for (ch in trimmed) {
            when {
                ch.isDigit() -> sb.append(ch)
                ch == '+' && sb.isEmpty() -> sb.append(ch)
                ch == '*' || ch == '#' || ch == ',' || ch == ';' -> sb.append(ch)
            }
        }
        val cleaned = sb.toString()
        return if (cleaned.any { it.isDigit() }) cleaned else ""
    }
}
