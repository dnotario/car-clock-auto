package com.carclock.auto.messaging

import android.Manifest
import android.content.Context
import android.content.pm.PackageManager
import android.os.Build
import android.provider.ContactsContract
import android.telephony.SmsManager
import androidx.core.content.ContextCompat
import com.carclock.auto.AppLog
import java.text.Normalizer

/**
 * Contact lookup and direct SMS sending helper for voice-initiated text messages
 * (e.g. "Text Alex I'm 5 minutes away").
 *
 * Works alongside [CarMessageStore] so active WhatsApp / SMS notifications use
 * zero-permission [androidx.core.app.RemoteInput] direct replies first, while brand-new
 * SMS messages look up the recipient in Android Contacts (`READ_CONTACTS`) and send via
 * [SmsManager] (`SEND_SMS`) only after explicit driver confirmation on the car screen.
 */
object CarSmsSender {

    data class ContactMatch(
        val displayName: String,
        val phoneNumber: String,
        val label: String = "",
        val contactId: String = "",
    )

    fun hasContactsPermission(context: Context): Boolean =
        ContextCompat.checkSelfPermission(context, Manifest.permission.READ_CONTACTS) == PackageManager.PERMISSION_GRANTED

    fun hasSendSmsPermission(context: Context): Boolean =
        ContextCompat.checkSelfPermission(context, Manifest.permission.SEND_SMS) == PackageManager.PERMISSION_GRANTED

    /**
     * Looks up phone numbers matching [recipientQuery] (name or phone digits), preferring the
     * locally downloaded [CarContactsStore] cache and falling back to a direct Android Contacts
     * query if needed, ranked by fuzzy/phonetic/nickname relevance and mobile-number preference.
     */
    fun findMatchingContacts(
        context: Context,
        recipientQuery: String,
        limit: Int = 3,
        phoneLabelHint: String? = null,
    ): List<ContactMatch> {
        val cleanQuery = recipientQuery.trim()
        if (cleanQuery.isEmpty()) return emptyList()

        // Allow direct spoken phone numbers even if Contacts isn't matched
        val digitsOnly = cleanQuery.filter { it.isDigit() || it == '+' }
        if (digitsOnly.count { it.isDigit() } >= 7 && cleanQuery.none { it.isLetter() }) {
            return listOf(ContactMatch(displayName = digitsOnly, phoneNumber = digitsOnly, label = "Phone"))
        }

        // First check the locally downloaded & enriched contacts store (includes nicknames, orgs, relations).
        CarContactsStore.ensureLoaded(context)
        val synced = CarContactsStore.state.value.contacts
        if (synced.isNotEmpty()) {
            val ranked = CarContactsStore.rankContacts(synced, cleanQuery, limit = limit)
            val fromSynced = ranked.mapNotNull { it.contact.toContactMatch(phoneLabelHint) }
            if (fromSynced.isNotEmpty()) return fromSynced
        }

        if (!hasContactsPermission(context)) return emptyList()

        val candidates = ArrayList<ContactMatch>()
        val projection = arrayOf(
            ContactsContract.CommonDataKinds.Phone.DISPLAY_NAME,
            ContactsContract.CommonDataKinds.Phone.NUMBER,
            ContactsContract.CommonDataKinds.Phone.TYPE,
            ContactsContract.CommonDataKinds.Phone.LABEL,
        )

        runCatching {
            context.contentResolver.query(
                ContactsContract.CommonDataKinds.Phone.CONTENT_URI,
                projection,
                null,
                null,
                "${ContactsContract.CommonDataKinds.Phone.STARRED} DESC, ${ContactsContract.CommonDataKinds.Phone.DISPLAY_NAME} ASC",
            )?.use { cursor ->
                val nameIdx = cursor.getColumnIndex(ContactsContract.CommonDataKinds.Phone.DISPLAY_NAME)
                val numIdx = cursor.getColumnIndex(ContactsContract.CommonDataKinds.Phone.NUMBER)
                val typeIdx = cursor.getColumnIndex(ContactsContract.CommonDataKinds.Phone.TYPE)
                val labelIdx = cursor.getColumnIndex(ContactsContract.CommonDataKinds.Phone.LABEL)
                while (cursor.moveToNext()) {
                    val name = if (nameIdx >= 0) cursor.getString(nameIdx)?.trim().orEmpty() else ""
                    val number = if (numIdx >= 0) cursor.getString(numIdx)?.trim().orEmpty() else ""
                    if (name.isEmpty() || number.isEmpty()) continue
                    val type = if (typeIdx >= 0) cursor.getInt(typeIdx) else ContactsContract.CommonDataKinds.Phone.TYPE_OTHER
                    val customLabel = if (labelIdx >= 0) cursor.getString(labelIdx) else null
                    val label = ContactsContract.CommonDataKinds.Phone
                        .getTypeLabel(context.resources, type, customLabel)
                        ?.toString()
                        .orEmpty()
                    candidates += ContactMatch(displayName = name, phoneNumber = number, label = label)
                }
            }
        }.onFailure { e ->
            AppLog.w("Contacts lookup failed: ${e.message}")
        }

        return matchContactsPure(candidates, cleanQuery, limit)
    }

    /** Sends an SMS (automatically splitting long messages into multipart SMS) via [SmsManager]. */
    fun sendSms(context: Context, phoneNumber: String, body: String): Result<Unit> {
        val number = phoneNumber.trim()
        val message = body.trim()
        if (number.isEmpty()) return Result.failure(IllegalArgumentException("Recipient phone number is empty"))
        if (message.isEmpty()) return Result.failure(IllegalArgumentException("Message text is empty"))
        if (!hasSendSmsPermission(context)) {
            return Result.failure(SecurityException("Grant Send SMS permission in CarClock Auto first"))
        }

        return runCatching {
            val smsManager = resolveSmsManager(context)
                ?: throw IllegalStateException("SMS service is unavailable on this device")
            val parts = smsManager.divideMessage(message)
            if (parts != null && parts.size > 1) {
                smsManager.sendMultipartTextMessage(number, null, parts, null, null)
            } else {
                smsManager.sendTextMessage(number, null, message, null, null)
            }
            AppLog.i("Sent voice SMS (${message.length} chars) to ${maskPhoneForLog(number)}")
        }.onFailure { e ->
            AppLog.w("Voice SMS send failed: ${e.message}", e)
        }
    }

    @Suppress("DEPRECATION")
    private fun resolveSmsManager(context: Context): SmsManager? =
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            context.getSystemService(SmsManager::class.java)
        } else {
            SmsManager.getDefault()
        }

    // ---- Pure JVM-testable matching helpers ----

    /**
     * Ranks [candidates] against [recipientQuery] using fuzzy, phonetic, nickname, prefix, and
     * token scoring, deduplicating identical phone numbers and preferring Mobile numbers.
     */
    internal fun matchContactsPure(
        candidates: List<ContactMatch>,
        recipientQuery: String,
        limit: Int = 3,
    ): List<ContactMatch> {
        val q = normalizeName(recipientQuery)
        if (q.isEmpty()) return emptyList()

        val scored = ArrayList<Pair<Int, ContactMatch>>()
        val seenNumbers = HashSet<String>()

        for (c in candidates) {
            val score = CarContactsStore.scoreNameFuzzy(c.displayName, recipientQuery)
            if (score < CarContactsStore.DEFAULT_MIN_FUZZY_SCORE) continue
            val mobileBonus = if (c.label.equals("Mobile", ignoreCase = true)) 4 else 0
            scored += (score + mobileBonus) to c
        }

        val sorted = scored.sortedWith(
            compareByDescending<Pair<Int, ContactMatch>> { it.first }
                .thenBy { it.second.displayName.length },
        )

        val out = ArrayList<ContactMatch>(limit)
        for ((_, match) in sorted) {
            val normNum = normalizePhoneDigits(match.phoneNumber)
            if (normNum.isEmpty() || !seenNumbers.add(normNum)) continue
            out += match
            if (out.size >= limit) break
        }
        return out
    }

    /**
     * Finds the best matching active notification thread (WhatsApp or SMS) for [recipientQuery],
     * using fuzzy/phonetic/nickname matching and optionally respecting [channelHint]
     * (`"whatsapp"` or `"sms"`).
     */
    internal fun findMatchingThread(
        threads: List<CarMessageStore.ConversationThread>,
        recipientQuery: String,
        channelHint: String? = null,
    ): CarMessageStore.ConversationThread? {
        val q = normalizeName(recipientQuery)
        if (q.isEmpty()) return null
        val normalizedHint = channelHint?.trim()?.lowercase().orEmpty()

        var best: CarMessageStore.ConversationThread? = null
        var bestScore = 0
        for (thread in threads) {
            if (normalizedHint == "whatsapp" && thread.channel != CarMessageStore.ChannelType.WHATSAPP) continue
            if (normalizedHint == "sms" && thread.channel != CarMessageStore.ChannelType.SMS) continue

            val titleScore = CarContactsStore.scoreNameFuzzy(thread.title, recipientQuery)
            val senderScore = thread.messages
                .asReversed()
                .filter { !it.fromUser && it.sender.isNotBlank() }
                .maxOfOrNull { CarContactsStore.scoreNameFuzzy(it.sender, recipientQuery) } ?: 0
            val baseScore = maxOf(titleScore, senderScore)
            if (baseScore < CarContactsStore.DEFAULT_MIN_FUZZY_SCORE) continue
            val replyBonus = if (thread.canReply) 5 else 0
            val total = baseScore + replyBonus
            if (total > bestScore || (total == bestScore && best != null && thread.lastTimeMs > best.lastTimeMs)) {
                bestScore = total
                best = thread
            }
        }
        return best
    }

    internal fun scoreNameMatch(candidateName: String, normalizedQuery: String, queryTokens: List<String>): Int {
        val fuzzy = CarContactsStore.scoreNameFuzzy(candidateName, normalizedQuery)
        if (fuzzy >= CarContactsStore.DEFAULT_MIN_FUZZY_SCORE) return fuzzy
        val name = normalizeName(candidateName)
        if (name.isEmpty() || normalizedQuery.isEmpty()) return 0
        if (queryTokens.size == 1 && queryTokens[0].length >= 3 && name.contains(queryTokens[0])) return 52
        return 0
    }

    internal fun normalizeName(raw: String): String {
        val decomposed = Normalizer.normalize(raw.trim(), Normalizer.Form.NFD)
        val noMarks = decomposed.replace(Regex("\\p{InCombiningDiacriticalMarks}+"), "")
        return noMarks
            .lowercase()
            .replace(Regex("[^a-z0-9 ]+"), " ")
            .replace(Regex("\\s+"), " ")
            .trim()
    }

    internal fun normalizePhoneDigits(raw: String): String {
        val digits = raw.filter { it.isDigit() }
        return if (digits.length > 10) digits.takeLast(10) else digits
    }

    internal fun maskPhoneForLog(number: String): String {
        val digits = number.filter { it.isDigit() }
        return if (digits.length <= 4) "***" else "***${digits.takeLast(4)}"
    }
}
