package com.carclock.auto.messaging

import android.content.Context
import android.provider.ContactsContract
import com.carclock.auto.AppLog
import com.google.gson.JsonArray
import com.google.gson.JsonObject
import com.google.gson.JsonParser
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import kotlinx.coroutines.sync.Mutex
import kotlinx.coroutines.sync.withLock
import kotlinx.coroutines.withContext
import java.io.File

/**
 * Downloads, caches, and indexes Android contacts locally so the voice assistant can pass
 * compact contact context into Gemini (on-device Nano or Cloud) and fall back to fuzzy,
 * phonetic, and nickname-aware matching offline when sending messages or placing phone calls.
 */
object CarContactsStore {

    private const val CACHE_FILE_NAME = "contacts_cache.json"
    private const val STALE_SYNC_MS = 6L * 60L * 60L * 1000L // 6 hours
    internal const val DEFAULT_MIN_FUZZY_SCORE = 50

    data class PhoneEntry(
        val number: String,
        val label: String = "",
        val isPrimary: Boolean = false,
    )

    data class SyncedContact(
        val id: String,
        val displayName: String,
        val phones: List<PhoneEntry>,
        val nicknames: List<String> = emptyList(),
        val organization: String = "",
        val relations: List<String> = emptyList(),
        val phoneticName: String = "",
        val note: String = "",
        val starred: Boolean = false,
        val timesContacted: Int = 0,
        val lastTimeContacted: Long = 0L,
    ) {
        /** Selects the best phone entry, optionally honoring a spoken label hint ("work", "home", "mobile"). */
        fun preferredPhone(labelHint: String? = null): PhoneEntry? {
            if (phones.isEmpty()) return null
            val hint = normalizePhoneLabelHint(labelHint)
            if (hint.isNotEmpty()) {
                phones.firstOrNull { normalizePhoneLabelHint(it.label) == hint }?.let { return it }
                phones.firstOrNull { it.label.contains(hint, ignoreCase = true) }?.let { return it }
            }
            return phones.firstOrNull { it.isPrimary }
                ?: phones.firstOrNull { it.label.equals("Mobile", ignoreCase = true) }
                ?: phones.first()
        }

        fun toContactMatch(labelHint: String? = null): CarSmsSender.ContactMatch? {
            val phone = preferredPhone(labelHint) ?: return null
            return CarSmsSender.ContactMatch(
                displayName = displayName,
                phoneNumber = phone.number,
                label = phone.label,
                contactId = id,
            )
        }

        /**
         * Privacy-friendly, token-compact single-line summary for LLM prompts (never includes raw phone digits).
         * Example: `c42|John Smith (aka Johnny; Spouse; Acme) [Mobile, Work]`
         */
        fun promptLine(promptId: String = id): String {
            val meta = buildList {
                if (nicknames.isNotEmpty()) {
                    add("aka ${nicknames.joinToString("/")}")
                }
                if (relations.isNotEmpty()) {
                    add(relations.joinToString("/"))
                }
                if (organization.isNotBlank()) {
                    add(organization)
                }
                if (phoneticName.isNotBlank() && !phoneticName.equals(displayName, ignoreCase = true)) {
                    add("phonetic:$phoneticName")
                }
                if (note.isNotBlank()) {
                    add(note.take(48))
                }
            }
            val labels = phones.map { it.label.trim() }.filter { it.isNotEmpty() }.distinct()
            return buildString {
                append(promptId).append('|').append(displayName)
                if (meta.isNotEmpty()) {
                    append(" (").append(meta.joinToString("; ")).append(')')
                }
                if (labels.size > 1) {
                    append(" [").append(labels.joinToString(", ")).append(']')
                }
            }
        }
    }

    data class ScoredContact(
        val contact: SyncedContact,
        val score: Int,
    )

    data class SyncState(
        val contacts: List<SyncedContact> = emptyList(),
        val syncedAtMs: Long = 0L,
        val syncing: Boolean = false,
        val lastError: String? = null,
    ) {
        val totalPhoneNumbers: Int get() = contacts.sumOf { it.phones.size }
        val isSynced: Boolean get() = contacts.isNotEmpty() || syncedAtMs > 0L
    }

    private val scope = CoroutineScope(SupervisorJob() + Dispatchers.IO)
    private val syncMutex = Mutex()

    @Volatile
    private var diskLoaded = false

    private val _state = MutableStateFlow(SyncState())
    val state: StateFlow<SyncState> = _state.asStateFlow()

    /**
     * Loads the cached contacts directory from local disk if not yet loaded, and triggers a
     * background sync from Android Contacts if permission is granted and the cache is empty or stale.
     */
    fun ensureLoaded(context: Context) {
        val appCtx = context.applicationContext
        if (!diskLoaded) {
            synchronized(this) {
                if (!diskLoaded) {
                    val cached = loadCacheFromDisk(appCtx)
                    if (cached != null) {
                        _state.value = cached
                    }
                    diskLoaded = true
                }
            }
        }

        if (CarSmsSender.hasContactsPermission(appCtx)) {
            val cur = _state.value
            val isStale = cur.syncedAtMs <= 0L || (System.currentTimeMillis() - cur.syncedAtMs) > STALE_SYNC_MS
            if ((cur.contacts.isEmpty() || isStale) && !cur.syncing) {
                syncContactsAsync(appCtx, force = false)
            }
        }
    }

    /** Launches an asynchronous contacts download/sync on [Dispatchers.IO]. */
    fun syncContactsAsync(context: Context, force: Boolean = true) {
        val appCtx = context.applicationContext
        scope.launch {
            syncContacts(appCtx, force = force)
        }
    }

    /**
     * Returns the synced contact list, loading from disk and syncing on demand if needed and permitted.
     */
    suspend fun getContactsForMatching(context: Context): List<SyncedContact> {
        val appCtx = context.applicationContext
        ensureLoaded(appCtx)
        val existing = _state.value.contacts
        if (existing.isNotEmpty()) return existing
        if (!CarSmsSender.hasContactsPermission(appCtx)) return emptyList()
        return syncContacts(appCtx, force = true).contacts
    }

    /**
     * Downloads all contacts with phone numbers from Android's [ContactsContract], enriches them
     * with nicknames, organizations, relationships, and phonetic names, and persists them to local
     * app storage (`contacts_cache.json`).
     */
    suspend fun syncContacts(context: Context, force: Boolean = true): SyncState = withContext(Dispatchers.IO) {
        val appCtx = context.applicationContext
        syncMutex.withLock {
            if (!diskLoaded) {
                loadCacheFromDisk(appCtx)?.let { _state.value = it }
                diskLoaded = true
            }

            if (!CarSmsSender.hasContactsPermission(appCtx)) {
                val next = _state.value.copy(
                    syncing = false,
                    lastError = "Contacts permission not granted",
                )
                _state.value = next
                return@withLock next
            }

            val cur = _state.value
            if (!force && cur.contacts.isNotEmpty() &&
                cur.syncedAtMs > 0L &&
                (System.currentTimeMillis() - cur.syncedAtMs) <= STALE_SYNC_MS
            ) {
                return@withLock cur
            }

            _state.value = cur.copy(syncing = true, lastError = null)

            val result = runCatching { queryAndroidContacts(appCtx) }
            if (result.isFailure) {
                val msg = result.exceptionOrNull()?.message ?: "Contacts sync failed"
                AppLog.w("Contacts sync failed: $msg", result.exceptionOrNull())
                val failed = _state.value.copy(syncing = false, lastError = msg)
                _state.value = failed
                return@withLock failed
            }

            val contacts = result.getOrThrow()
            val nowMs = System.currentTimeMillis()
            val updated = SyncState(
                contacts = contacts,
                syncedAtMs = nowMs,
                syncing = false,
                lastError = null,
            )
            saveCacheToDisk(appCtx, updated)
            _state.value = updated
            AppLog.i("Synced ${contacts.size} contacts (${updated.totalPhoneNumbers} phone numbers) for LLM matching")
            updated
        }
    }

    /** Clears the locally downloaded contacts cache. */
    fun clearCache(context: Context) {
        val appCtx = context.applicationContext
        try {
            File(appCtx.filesDir, CACHE_FILE_NAME).delete()
        } catch (_: Exception) {
        }
        _state.value = SyncState()
        diskLoaded = true
    }

    @Suppress("DEPRECATION")
    private fun queryAndroidContacts(context: Context): List<SyncedContact> {
        class MutableContact(
            val contactId: Long,
            var displayName: String,
            var starred: Boolean,
            var timesContacted: Int,
            var lastTimeContacted: Long,
        ) {
            val phones = ArrayList<PhoneEntry>()
            val seenPhoneDigits = HashSet<String>()
            val nicknames = LinkedHashSet<String>()
            val relations = LinkedHashSet<String>()
            var organization: String = ""
            var phoneticName: String = ""
            var note: String = ""
        }

        val byId = LinkedHashMap<Long, MutableContact>()
        val phoneProjection = arrayOf(
            ContactsContract.CommonDataKinds.Phone.CONTACT_ID,
            ContactsContract.CommonDataKinds.Phone.DISPLAY_NAME,
            ContactsContract.CommonDataKinds.Phone.NUMBER,
            ContactsContract.CommonDataKinds.Phone.TYPE,
            ContactsContract.CommonDataKinds.Phone.LABEL,
            ContactsContract.CommonDataKinds.Phone.STARRED,
            ContactsContract.CommonDataKinds.Phone.TIMES_CONTACTED,
            ContactsContract.CommonDataKinds.Phone.LAST_TIME_CONTACTED,
            ContactsContract.CommonDataKinds.Phone.IS_SUPER_PRIMARY,
            ContactsContract.CommonDataKinds.Phone.IS_PRIMARY,
        )

        context.contentResolver.query(
            ContactsContract.CommonDataKinds.Phone.CONTENT_URI,
            phoneProjection,
            null,
            null,
            "${ContactsContract.CommonDataKinds.Phone.STARRED} DESC, ${ContactsContract.CommonDataKinds.Phone.DISPLAY_NAME} ASC",
        )?.use { cursor ->
            val idIdx = cursor.getColumnIndex(ContactsContract.CommonDataKinds.Phone.CONTACT_ID)
            val nameIdx = cursor.getColumnIndex(ContactsContract.CommonDataKinds.Phone.DISPLAY_NAME)
            val numIdx = cursor.getColumnIndex(ContactsContract.CommonDataKinds.Phone.NUMBER)
            val typeIdx = cursor.getColumnIndex(ContactsContract.CommonDataKinds.Phone.TYPE)
            val labelIdx = cursor.getColumnIndex(ContactsContract.CommonDataKinds.Phone.LABEL)
            val starredIdx = cursor.getColumnIndex(ContactsContract.CommonDataKinds.Phone.STARRED)
            val timesIdx = cursor.getColumnIndex(ContactsContract.CommonDataKinds.Phone.TIMES_CONTACTED)
            val lastIdx = cursor.getColumnIndex(ContactsContract.CommonDataKinds.Phone.LAST_TIME_CONTACTED)
            val superPrimaryIdx = cursor.getColumnIndex(ContactsContract.CommonDataKinds.Phone.IS_SUPER_PRIMARY)
            val primaryIdx = cursor.getColumnIndex(ContactsContract.CommonDataKinds.Phone.IS_PRIMARY)

            while (cursor.moveToNext()) {
                val contactId = if (idIdx >= 0) cursor.getLong(idIdx) else continue
                val name = if (nameIdx >= 0) cursor.getString(nameIdx)?.trim().orEmpty() else ""
                val number = if (numIdx >= 0) cursor.getString(numIdx)?.trim().orEmpty() else ""
                if (name.isEmpty() || number.isEmpty()) continue

                val starred = starredIdx >= 0 && cursor.getInt(starredIdx) != 0
                val times = if (timesIdx >= 0) cursor.getInt(timesIdx) else 0
                val last = if (lastIdx >= 0) cursor.getLong(lastIdx) else 0L
                val isPrimary = (superPrimaryIdx >= 0 && cursor.getInt(superPrimaryIdx) != 0) ||
                    (primaryIdx >= 0 && cursor.getInt(primaryIdx) != 0)
                val type = if (typeIdx >= 0) cursor.getInt(typeIdx) else ContactsContract.CommonDataKinds.Phone.TYPE_OTHER
                val customLabel = if (labelIdx >= 0) cursor.getString(labelIdx) else null
                val label = ContactsContract.CommonDataKinds.Phone
                    .getTypeLabel(context.resources, type, customLabel)
                    ?.toString()
                    ?.trim()
                    .orEmpty()

                val entry = byId.getOrPut(contactId) {
                    MutableContact(
                        contactId = contactId,
                        displayName = name,
                        starred = starred,
                        timesContacted = times,
                        lastTimeContacted = last,
                    )
                }
                if (starred) entry.starred = true
                if (times > entry.timesContacted) entry.timesContacted = times
                if (last > entry.lastTimeContacted) entry.lastTimeContacted = last

                val normDigits = CarSmsSender.normalizePhoneDigits(number)
                if (normDigits.isNotEmpty() && entry.seenPhoneDigits.add(normDigits)) {
                    entry.phones += PhoneEntry(number = number, label = label, isPrimary = isPrimary)
                }
            }
        }

        if (byId.isEmpty()) return emptyList()

        // Enrich contacts with nicknames, organizations, relations, phonetic names, and short notes.
        val dataProjection = arrayOf(
            ContactsContract.Data.CONTACT_ID,
            ContactsContract.Data.MIMETYPE,
            ContactsContract.Data.DATA1,
            ContactsContract.Data.DATA2,
            ContactsContract.Data.DATA3,
            ContactsContract.Data.DATA4,
            ContactsContract.Data.DATA7,
            ContactsContract.Data.DATA8,
            ContactsContract.Data.DATA9,
        )
        val mimeSelection = "${ContactsContract.Data.MIMETYPE} IN (?, ?, ?, ?, ?)"
        val mimeArgs = arrayOf(
            ContactsContract.CommonDataKinds.Nickname.CONTENT_ITEM_TYPE,
            ContactsContract.CommonDataKinds.Organization.CONTENT_ITEM_TYPE,
            ContactsContract.CommonDataKinds.StructuredName.CONTENT_ITEM_TYPE,
            ContactsContract.CommonDataKinds.Relation.CONTENT_ITEM_TYPE,
            ContactsContract.CommonDataKinds.Note.CONTENT_ITEM_TYPE,
        )

        runCatching {
            context.contentResolver.query(
                ContactsContract.Data.CONTENT_URI,
                dataProjection,
                mimeSelection,
                mimeArgs,
                null,
            )?.use { cursor ->
                val idIdx = cursor.getColumnIndex(ContactsContract.Data.CONTACT_ID)
                val mimeIdx = cursor.getColumnIndex(ContactsContract.Data.MIMETYPE)
                val d1Idx = cursor.getColumnIndex(ContactsContract.Data.DATA1)
                val d2Idx = cursor.getColumnIndex(ContactsContract.Data.DATA2)
                val d3Idx = cursor.getColumnIndex(ContactsContract.Data.DATA3)
                val d4Idx = cursor.getColumnIndex(ContactsContract.Data.DATA4)
                val d7Idx = cursor.getColumnIndex(ContactsContract.Data.DATA7)
                val d8Idx = cursor.getColumnIndex(ContactsContract.Data.DATA8)
                val d9Idx = cursor.getColumnIndex(ContactsContract.Data.DATA9)

                while (cursor.moveToNext()) {
                    val contactId = if (idIdx >= 0) cursor.getLong(idIdx) else continue
                    val target = byId[contactId] ?: continue
                    val mime = if (mimeIdx >= 0) cursor.getString(mimeIdx).orEmpty() else continue

                    when (mime) {
                        ContactsContract.CommonDataKinds.Nickname.CONTENT_ITEM_TYPE -> {
                            val nick = if (d1Idx >= 0) cursor.getString(d1Idx)?.trim().orEmpty() else ""
                            if (nick.isNotEmpty() && !nick.equals(target.displayName, ignoreCase = true)) {
                                target.nicknames += nick
                            }
                        }

                        ContactsContract.CommonDataKinds.Organization.CONTENT_ITEM_TYPE -> {
                            if (target.organization.isEmpty()) {
                                val company = if (d1Idx >= 0) cursor.getString(d1Idx)?.trim().orEmpty() else ""
                                val title = if (d4Idx >= 0) cursor.getString(d4Idx)?.trim().orEmpty() else ""
                                target.organization = listOf(company, title)
                                    .filter { it.isNotEmpty() }
                                    .joinToString(" - ")
                            }
                        }

                        ContactsContract.CommonDataKinds.StructuredName.CONTENT_ITEM_TYPE -> {
                            if (target.phoneticName.isEmpty()) {
                                val given = if (d7Idx >= 0) cursor.getString(d7Idx)?.trim().orEmpty() else ""
                                val middle = if (d8Idx >= 0) cursor.getString(d8Idx)?.trim().orEmpty() else ""
                                val family = if (d9Idx >= 0) cursor.getString(d9Idx)?.trim().orEmpty() else ""
                                target.phoneticName = listOf(given, middle, family)
                                    .filter { it.isNotEmpty() }
                                    .joinToString(" ")
                            }
                        }

                        ContactsContract.CommonDataKinds.Relation.CONTENT_ITEM_TYPE -> {
                            val relName = if (d1Idx >= 0) cursor.getString(d1Idx)?.trim().orEmpty() else ""
                            val relType = if (d2Idx >= 0) cursor.getInt(d2Idx) else ContactsContract.CommonDataKinds.Relation.TYPE_CUSTOM
                            val relCustomLabel = if (d3Idx >= 0) cursor.getString(d3Idx) else null
                            val relTypeLabel = ContactsContract.CommonDataKinds.Relation
                                .getTypeLabel(context.resources, relType, relCustomLabel)
                                ?.toString()
                                ?.trim()
                                .orEmpty()
                            if (relTypeLabel.isNotEmpty() && !relTypeLabel.equals("Custom", ignoreCase = true)) {
                                target.relations += relTypeLabel
                            }
                            if (relName.isNotEmpty() && !relName.equals(target.displayName, ignoreCase = true)) {
                                target.relations += relName
                            }
                        }

                        ContactsContract.CommonDataKinds.Note.CONTENT_ITEM_TYPE -> {
                            if (target.note.isEmpty()) {
                                val rawNote = if (d1Idx >= 0) cursor.getString(d1Idx).orEmpty() else ""
                                val singleLine = rawNote
                                    .replace('\n', ' ')
                                    .replace('\r', ' ')
                                    .replace(Regex("\\s+"), " ")
                                    .trim()
                                    .take(60)
                                if (singleLine.isNotEmpty()) {
                                    target.note = singleLine
                                }
                            }
                        }
                    }
                }
            }
        }.onFailure { e ->
            AppLog.w("Contacts metadata enrichment skipped: ${e.message}")
        }

        return byId.values
            .filter { it.phones.isNotEmpty() }
            .map { mc ->
                val sortedPhones = mc.phones.sortedWith(
                    compareByDescending<PhoneEntry> { it.isPrimary }
                        .thenByDescending { it.label.equals("Mobile", ignoreCase = true) },
                )
                SyncedContact(
                    id = "c${mc.contactId}",
                    displayName = mc.displayName,
                    phones = sortedPhones,
                    nicknames = mc.nicknames.toList(),
                    organization = mc.organization,
                    relations = mc.relations.toList(),
                    phoneticName = mc.phoneticName,
                    note = mc.note,
                    starred = mc.starred,
                    timesContacted = mc.timesContacted,
                    lastTimeContacted = mc.lastTimeContacted,
                )
            }
            .sortedWith(
                compareByDescending<SyncedContact> { it.starred }
                    .thenByDescending { it.timesContacted }
                    .thenByDescending { it.lastTimeContacted }
                    .thenBy { it.displayName.lowercase() },
            )
    }

    private fun loadCacheFromDisk(context: Context): SyncState? {
        val file = File(context.filesDir, CACHE_FILE_NAME)
        if (!file.isFile) return null
        return runCatching {
            parseCacheJson(file.readText(Charsets.UTF_8))
        }.onFailure { e ->
            AppLog.w("Failed to read cached contacts: ${e.message}")
        }.getOrNull()
    }

    private fun saveCacheToDisk(context: Context, state: SyncState) {
        val target = File(context.filesDir, CACHE_FILE_NAME)
        val tmp = File(context.filesDir, "$CACHE_FILE_NAME.tmp")
        runCatching {
            tmp.writeText(serializeCacheJson(state), Charsets.UTF_8)
            if (!tmp.renameTo(target)) {
                target.writeText(tmp.readText(Charsets.UTF_8), Charsets.UTF_8)
                tmp.delete()
            }
        }.onFailure { e ->
            AppLog.w("Failed to persist cached contacts: ${e.message}")
        }
    }

    // ---- Pure JVM-testable JSON cache serialization (R8-safe explicit JsonObject/JsonArray) ----

    internal fun serializeCacheJson(state: SyncState): String {
        val contactsArr = JsonArray()
        for (c in state.contacts) {
            val obj = JsonObject().apply {
                addProperty("id", c.id)
                addProperty("displayName", c.displayName)
                addProperty("organization", c.organization)
                addProperty("phoneticName", c.phoneticName)
                addProperty("note", c.note)
                addProperty("starred", c.starred)
                addProperty("timesContacted", c.timesContacted)
                addProperty("lastTimeContacted", c.lastTimeContacted)
                add(
                    "phones",
                    JsonArray().apply {
                        for (p in c.phones) {
                            add(
                                JsonObject().apply {
                                    addProperty("number", p.number)
                                    addProperty("label", p.label)
                                    addProperty("isPrimary", p.isPrimary)
                                },
                            )
                        }
                    },
                )
                add(
                    "nicknames",
                    JsonArray().apply {
                        for (n in c.nicknames) add(n)
                    },
                )
                add(
                    "relations",
                    JsonArray().apply {
                        for (r in c.relations) add(r)
                    },
                )
            }
            contactsArr.add(obj)
        }
        val root = JsonObject().apply {
            addProperty("version", 2)
            addProperty("syncedAtMs", state.syncedAtMs)
            add("contacts", contactsArr)
        }
        return root.toString()
    }

    internal fun parseCacheJson(rawJson: String): SyncState? = runCatching {
        val root = JsonParser.parseString(rawJson).asJsonObject
        val syncedAtMs = root.get("syncedAtMs")?.takeIf { it.isJsonPrimitive }?.asLong ?: 0L
        val arr = root.getAsJsonArray("contacts") ?: JsonArray()
        val contacts = ArrayList<SyncedContact>(arr.size())
        for (el in arr) {
            val o = el.asJsonObject ?: continue
            val id = o.str("id")
            val name = o.str("displayName")
            if (id.isEmpty() || name.isEmpty()) continue
            val phones = ArrayList<PhoneEntry>()
            o.getAsJsonArray("phones")?.forEach { pe ->
                val po = pe.asJsonObject ?: return@forEach
                val num = po.str("number")
                if (num.isNotEmpty()) {
                    phones += PhoneEntry(
                        number = num,
                        label = po.str("label"),
                        isPrimary = po.bool("isPrimary"),
                    )
                }
            }
            if (phones.isEmpty()) continue
            val nicknames = o.stringList("nicknames")
            val relations = o.stringList("relations")
            contacts += SyncedContact(
                id = id,
                displayName = name,
                phones = phones,
                nicknames = nicknames,
                organization = o.str("organization"),
                relations = relations,
                phoneticName = o.str("phoneticName"),
                note = o.str("note"),
                starred = o.bool("starred"),
                timesContacted = o.intVal("timesContacted"),
                lastTimeContacted = o.longVal("lastTimeContacted"),
            )
        }
        SyncState(contacts = contacts, syncedAtMs = syncedAtMs, syncing = false, lastError = null)
    }.getOrNull()

    // ---- Pure JVM-testable matching & retrieval facades (delegating to ContactMatcher) ----

    internal fun rankContacts(
        contacts: List<SyncedContact>,
        query: String,
        limit: Int = 5,
        minScore: Int = DEFAULT_MIN_FUZZY_SCORE,
        alternativeQueries: List<String> = emptyList(),
    ): List<ScoredContact> = ContactMatcher.rankContacts(
        contacts = contacts,
        query = query,
        alternativeQueries = alternativeQueries,
        limit = limit,
        minScore = minScore,
    )

    internal fun buildCandidatesForTranscript(
        contacts: List<SyncedContact>,
        transcript: String,
        maxCount: Int,
        activeSenders: List<String> = emptyList(),
    ): List<SyncedContact> = ContactMatcher.buildCandidatesForTranscripts(
        contacts = contacts,
        transcripts = listOf(transcript),
        maxCount = maxCount,
        activeSenders = activeSenders,
    )

    internal fun buildCandidatesForTranscripts(
        contacts: List<SyncedContact>,
        transcripts: List<String>,
        maxCount: Int,
        activeSenders: List<String> = emptyList(),
    ): List<SyncedContact> = ContactMatcher.buildCandidatesForTranscripts(
        contacts = contacts,
        transcripts = transcripts,
        maxCount = maxCount,
        activeSenders = activeSenders,
    )

    internal fun buildCandidatesForRecipient(
        contacts: List<SyncedContact>,
        recipientQuery: String,
        maxCount: Int,
        alternativeRecipients: List<String> = emptyList(),
    ): List<SyncedContact> = ContactMatcher.buildCandidatesForRecipient(
        contacts = contacts,
        recipientQuery = recipientQuery,
        alternativeRecipients = alternativeRecipients,
        maxCount = maxCount,
    )

    internal fun scoreNameFuzzy(candidateName: String, rawQuery: String): Int =
        ContactMatcher.scoreNameFuzzy(candidateName, rawQuery)

    internal fun normalizeText(raw: String): String = ContactMatcher.normalizeText(raw)

    internal fun normalizePhoneLabelHint(raw: String?): String {
        val lower = raw?.trim()?.lowercase().orEmpty()
        return when {
            lower.isEmpty() -> ""
            lower in setOf("mobile", "cell", "cellphone", "cellular", "iphone", "main") -> "mobile"
            lower in setOf("work", "office", "business", "company") -> "work"
            lower in setOf("home", "house", "landline") -> "home"
            else -> lower
        }
    }

    private fun JsonObject.str(key: String): String =
        get(key)?.takeIf { it.isJsonPrimitive }?.asString?.trim().orEmpty()

    private fun JsonObject.bool(key: String): Boolean =
        runCatching { get(key)?.takeIf { it.isJsonPrimitive }?.asBoolean ?: false }.getOrDefault(false)

    private fun JsonObject.intVal(key: String): Int =
        runCatching { get(key)?.takeIf { it.isJsonPrimitive }?.asInt ?: 0 }.getOrDefault(0)

    private fun JsonObject.longVal(key: String): Long =
        runCatching { get(key)?.takeIf { it.isJsonPrimitive }?.asLong ?: 0L }.getOrDefault(0L)

    private fun JsonObject.stringList(key: String): List<String> {
        val arr = getAsJsonArray(key) ?: return emptyList()
        val out = ArrayList<String>(arr.size())
        for (el in arr) {
            val s = el?.takeIf { it.isJsonPrimitive }?.asString?.trim().orEmpty()
            if (s.isNotEmpty()) out += s
        }
        return out
    }
}
