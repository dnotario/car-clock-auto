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
import java.text.Normalizer
import kotlin.math.max
import kotlin.math.min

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

        // Enrich contacts with nicknames, organizations, relations, and phonetic names.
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
        val mimeSelection = "${ContactsContract.Data.MIMETYPE} IN (?, ?, ?, ?)"
        val mimeArgs = arrayOf(
            ContactsContract.CommonDataKinds.Nickname.CONTENT_ITEM_TYPE,
            ContactsContract.CommonDataKinds.Organization.CONTENT_ITEM_TYPE,
            ContactsContract.CommonDataKinds.StructuredName.CONTENT_ITEM_TYPE,
            ContactsContract.CommonDataKinds.Relation.CONTENT_ITEM_TYPE,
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
            addProperty("version", 1)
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
                starred = o.bool("starred"),
                timesContacted = o.intVal("timesContacted"),
                lastTimeContacted = o.longVal("lastTimeContacted"),
            )
        }
        SyncState(contacts = contacts, syncedAtMs = syncedAtMs, syncing = false, lastError = null)
    }.getOrNull()

    // ---- Pure JVM-testable fuzzy + phonetic + nickname retrieval & scoring ----

    /**
     * Ranks [contacts] against [query] using exact, prefix, nickname/relationship synonym,
     * phonetic-key, and Damerau-Levenshtein edit-similarity matching.
     */
    internal fun rankContacts(
        contacts: List<SyncedContact>,
        query: String,
        limit: Int = 5,
        minScore: Int = DEFAULT_MIN_FUZZY_SCORE,
    ): List<ScoredContact> {
        val normQuery = normalizeText(query)
        if (normQuery.isEmpty() || contacts.isEmpty()) return emptyList()
        val queryTokens = normQuery.split(' ').filter { it.isNotEmpty() }

        val scored = ArrayList<ScoredContact>()
        for (c in contacts) {
            val base = scoreContactAgainstTokens(c, normQuery, queryTokens)
            if (base < minScore) continue
            val importanceBonus = (if (c.starred) 4 else 0) + min(c.timesContacted / 5, 3)
            scored += ScoredContact(contact = c, score = base + importanceBonus)
        }

        return scored
            .sortedWith(
                compareByDescending<ScoredContact> { it.score }
                    .thenByDescending { it.contact.starred }
                    .thenByDescending { it.contact.timesContacted }
                    .thenBy { it.contact.displayName.length }
                    .thenBy { it.contact.displayName.lowercase() },
            )
            .take(limit)
    }

    /**
     * Selects the best compact contact roster to inject into an LLM prompt for a raw spoken
     * [transcript].
     *
     * - When total contacts <= [maxCount] (e.g. <= 250 for Cloud Gemini), returns the ENTIRE
     *   contact book so the LLM has 100% visibility.
     * - When total contacts > [maxCount] (e.g. Gemini Nano's smaller context window or very large
     *   address books), extracts candidate n-grams from [transcript], runs fuzzy + phonetic
     *   retrieval to pull the most relevant contacts first, and fills remaining slots with
     *   starred and frequently contacted people.
     */
    internal fun buildCandidatesForTranscript(
        contacts: List<SyncedContact>,
        transcript: String,
        maxCount: Int,
        activeSenders: List<String> = emptyList(),
    ): List<SyncedContact> {
        if (contacts.isEmpty() || maxCount <= 0) return emptyList()
        if (contacts.size <= maxCount) return contacts

        val norm = normalizeText(transcript)
        val rawTokens = norm.split(' ').filter { it.isNotEmpty() }
        val filteredTokens = rawTokens.filter { it.length >= 2 && it !in TRANSCRIPT_STOP_WORDS }

        val windows = LinkedHashSet<String>()
        for (t in filteredTokens) windows += t
        for (i in 0 until filteredTokens.size - 1) {
            windows += "${filteredTokens[i]} ${filteredTokens[i + 1]}"
        }
        // Also include raw adjacent bigrams in case a short name token was adjacent
        for (i in 0 until rawTokens.size - 1) {
            val a = rawTokens[i]
            val b = rawTokens[i + 1]
            if (a !in TRANSCRIPT_STOP_WORDS || b !in TRANSCRIPT_STOP_WORDS) {
                windows += "$a $b"
            }
        }
        for (sender in activeSenders) {
            val ns = normalizeText(sender)
            if (ns.isNotEmpty()) windows += ns
        }

        val bestScoreById = HashMap<String, Int>()
        for (w in windows) {
            val wTokens = w.split(' ').filter { it.isNotEmpty() }
            if (wTokens.isEmpty()) continue
            for (c in contacts) {
                val s = scoreContactAgainstTokens(c, w, wTokens)
                if (s >= 48) {
                    val prev = bestScoreById[c.id] ?: 0
                    if (s > prev) bestScoreById[c.id] = s
                }
            }
        }

        val chosen = LinkedHashMap<String, SyncedContact>(maxCount)
        val rankedByTranscript = contacts
            .mapNotNull { c -> bestScoreById[c.id]?.let { ScoredContact(c, it) } }
            .sortedWith(
                compareByDescending<ScoredContact> { it.score }
                    .thenByDescending { it.contact.starred }
                    .thenByDescending { it.contact.timesContacted },
            )
        for (sc in rankedByTranscript) {
            if (chosen.size >= maxCount) break
            chosen[sc.contact.id] = sc.contact
        }
        // Fill remaining slots with starred / most-contacted contacts
        for (c in contacts) {
            if (chosen.size >= maxCount) break
            chosen.putIfAbsent(c.id, c)
        }
        return chosen.values.toList()
    }

    /**
     * Selects the best candidate list for a dedicated Stage-2 LLM contact lookup given an
     * already-extracted [recipientQuery].
     */
    internal fun buildCandidatesForRecipient(
        contacts: List<SyncedContact>,
        recipientQuery: String,
        maxCount: Int,
    ): List<SyncedContact> {
        if (contacts.isEmpty() || maxCount <= 0) return emptyList()
        if (contacts.size <= maxCount) return contacts

        val chosen = LinkedHashMap<String, SyncedContact>(maxCount)
        val fuzzyHits = rankContacts(contacts, recipientQuery, limit = maxCount, minScore = 38)
        for (hit in fuzzyHits) {
            if (chosen.size >= maxCount) break
            chosen[hit.contact.id] = hit.contact
        }
        for (c in contacts) {
            if (chosen.size >= maxCount) break
            chosen.putIfAbsent(c.id, c)
        }
        return chosen.values.toList()
    }

    /**
     * Fuzzy + phonetic + nickname score between a query and a single display string (also reused
     * by [CarSmsSender.findMatchingThread] for active WhatsApp/SMS notifications).
     */
    internal fun scoreNameFuzzy(candidateName: String, rawQuery: String): Int {
        val normQuery = normalizeText(rawQuery)
        if (normQuery.isEmpty()) return 0
        val qTokens = normQuery.split(' ').filter { it.isNotEmpty() }
        return scoreFieldAgainstQuery(candidateName, normQuery, qTokens)
    }

    private fun scoreContactAgainstTokens(
        contact: SyncedContact,
        normQuery: String,
        queryTokens: List<String>,
    ): Int {
        var best = scoreFieldAgainstQuery(contact.displayName, normQuery, queryTokens)

        for (nick in contact.nicknames) {
            val s = scoreFieldAgainstQuery(nick, normQuery, queryTokens)
            if (s > best) best = s
        }
        if (contact.phoneticName.isNotEmpty()) {
            val s = scoreFieldAgainstQuery(contact.phoneticName, normQuery, queryTokens)
            if (s > best) best = s
        }
        for (rel in contact.relations) {
            val s = scoreFieldAgainstQuery(rel, normQuery, queryTokens)
            if (s > best) best = s
        }
        if (contact.organization.isNotEmpty()) {
            // Slight discount on organization-only matches so direct person names still win ties
            val s = (scoreFieldAgainstQuery(contact.organization, normQuery, queryTokens) - 6).coerceAtLeast(0)
            if (s > best) best = s
        }

        // Cross-field multi-token support: e.g. "John Acme" (first name + company) or "Mom Maria"
        if (queryTokens.size >= 2 && best < 86) {
            val combinedFields = buildString {
                append(contact.displayName)
                if (contact.nicknames.isNotEmpty()) append(' ').append(contact.nicknames.joinToString(" "))
                if (contact.relations.isNotEmpty()) append(' ').append(contact.relations.joinToString(" "))
                if (contact.organization.isNotEmpty()) append(' ').append(contact.organization)
                if (contact.phoneticName.isNotEmpty()) append(' ').append(contact.phoneticName)
            }
            val cross = (scoreFieldAgainstQuery(combinedFields, normQuery, queryTokens) - 4).coerceAtLeast(0)
            if (cross > best) best = cross
        }

        return best
    }

    private fun scoreFieldAgainstQuery(
        rawCandidate: String,
        normQuery: String,
        queryTokens: List<String>,
    ): Int {
        val name = normalizeText(rawCandidate)
        if (name.isEmpty() || normQuery.isEmpty() || queryTokens.isEmpty()) return 0
        if (name == normQuery) return 100
        if (name.startsWith("$normQuery ")) return 94

        val nameTokens = name.split(' ').filter { it.isNotEmpty() }
        if (nameTokens.isEmpty()) return 0

        if (queryTokens.size == 1) {
            val qt = queryTokens[0]
            var bestTokenScore = 0
            for (i in nameTokens.indices) {
                val nt = nameTokens[i]
                val rawScore = scoreTokenPair(qt, nt)
                // Prefer matching the first name / primary token slightly over surname/middle token
                val adjusted = if (i == 0 || rawScore == 0) rawScore else (rawScore - 2).coerceAtLeast(0)
                if (adjusted > bestTokenScore) bestTokenScore = adjusted
            }
            // Also compare against concatenated name without spaces (e.g. "MaryAnn" vs "Mary Ann")
            val compactName = name.replace(" ", "")
            if (qt.length >= 4 && compactName.length >= 4) {
                val compactScore = scoreTokenPair(qt, compactName)
                if (compactScore > bestTokenScore) bestTokenScore = compactScore
            }
            return bestTokenScore
        }

        // Multi-token query (e.g. "Jon Smith", "Jose Garcia", "my wife"):
        val significantQueryTokens = queryTokens.filter { it !in RELATION_FILLERS }.ifEmpty { queryTokens }
        val tokenScores = significantQueryTokens.map { qt ->
            nameTokens.maxOfOrNull { nt -> scoreTokenPair(qt, nt) } ?: 0
        }

        val minTokenScore = tokenScores.minOrNull() ?: 0
        val avgTokenScore = tokenScores.sum() / tokenScores.size

        // Full-string edit / phonetic comparison catches spacing mismatches ("Ana Maria" vs "Anamaria")
        val fullStringScore = scoreTokenPair(normQuery.replace(" ", ""), name.replace(" ", ""))

        return when {
            minTokenScore >= 60 -> max(avgTokenScore, fullStringScore)
            minTokenScore >= 45 -> max((avgTokenScore * 0.90).toInt(), fullStringScore)
            name.contains(normQuery) -> max(68, fullStringScore)
            else -> fullStringScore
        }
    }

    internal fun scoreTokenPair(queryToken: String, candidateToken: String): Int {
        if (queryToken.isEmpty() || candidateToken.isEmpty()) return 0
        if (queryToken == candidateToken) return 96

        // 1. Built-in nickname / diminutive / relationship synonym cluster
        if (areNicknameSynonyms(queryToken, candidateToken)) return 88

        // 2. Prefix match (e.g. "Alex" -> "Alexander", "Rob" -> "Robert")
        if (queryToken.length >= 2 && candidateToken.startsWith(queryToken)) {
            val coverage = queryToken.length.toDouble() / candidateToken.length.toDouble()
            return (74 + (coverage * 14).toInt()).coerceAtMost(88)
        }
        if (candidateToken.length >= 3 && queryToken.startsWith(candidateToken)) {
            val coverage = candidateToken.length.toDouble() / queryToken.length.toDouble()
            return (70 + (coverage * 12).toInt()).coerceAtMost(84)
        }

        val dist = damerauLevenshtein(queryToken, candidateToken)
        val maxLen = max(queryToken.length, candidateToken.length)
        val similarity = 1.0 - (dist.toDouble() / maxLen.toDouble())

        // 3. Phonetic key match (catches Stephen/Steven, Cathy/Kathy, Geoff/Jeff, Caitlin/Kaitlyn, etc.)
        val qPhon = phoneticKey(queryToken)
        val cPhon = phoneticKey(candidateToken)
        if (qPhon.isNotEmpty() && qPhon == cPhon) {
            if (qPhon.length >= 3 || (qPhon.length >= 2 && similarity >= 0.45)) {
                return (80 + (similarity * 10).toInt()).coerceAtMost(90)
            }
        }
        if (qPhon.length >= 3 && cPhon.length >= 3 && damerauLevenshtein(qPhon, cPhon) == 1 && similarity >= 0.55) {
            return (70 + (similarity * 10).toInt()).coerceAtMost(80)
        }

        // 4. Damerau-Levenshtein edit similarity (catches Jon/John, Micheal/Michael, Kirsten/Kristen, Sara/Sarah)
        if (dist == 1 && min(queryToken.length, candidateToken.length) >= 3) {
            return (76 + (similarity * 10).toInt()).coerceAtMost(86)
        }
        if (dist == 2 && min(queryToken.length, candidateToken.length) >= 5 && similarity >= 0.65) {
            return (62 + (similarity * 14).toInt()).coerceAtMost(76)
        }
        if (similarity >= 0.72 && min(queryToken.length, candidateToken.length) >= 4) {
            return (similarity * 82).toInt()
        }

        // 5. Substring fallback for >= 3 chars
        if (queryToken.length >= 3 && candidateToken.contains(queryToken)) {
            return 56
        }

        return 0
    }

    /**
     * Compact phonetic encoder designed for ASR name mistakes across English & European names.
     * Examples:
     * - `"Stephen"` / `"Steven"` -> `"stfn"`
     * - `"Cathy"` / `"Kathy"` -> `"kt"`
     * - `"Geoff"` / `"Jeff"` -> `"gf"`
     * - `"Caitlin"` / `"Kaitlyn"` / `"Katelyn"` -> `"ktln"`
     * - `"Jon"` / `"John"` -> `"gn"`
     * - `"Sara"` / `"Sarah"` -> `"sr"`
     */
    internal fun phoneticKey(rawToken: String): String {
        var s = normalizeText(rawToken).replace(" ", "")
        if (s.isEmpty()) return ""

        // Leading silent consonant clusters
        s = when {
            s.startsWith("kn") || s.startsWith("gn") || s.startsWith("pn") -> s.substring(1)
            s.startsWith("wr") -> s.substring(1)
            s.startsWith("wh") -> "w" + s.substring(2)
            s.startsWith("ps") -> s.substring(1)
            else -> s
        }

        // Common multi-character phonetic substitutions
        s = s
            .replace("sch", "x")
            .replace("sh", "x")
            .replace("ch", "x")
            .replace("zh", "x")
            .replace("ph", "f")
            .replace("gh", "")
            .replace("ck", "k")
            .replace("qu", "k")
            .replace("dg", "g")
            .replace("th", "t")
            .replace("ll", "l")

        val out = StringBuilder(s.length)
        var i = 0
        while (i < s.length) {
            val ch = s[i]
            val next = s.getOrNull(i + 1)
            val mapped: Char? = when (ch) {
                'c' -> if (next == 'e' || next == 'i' || next == 'y') 's' else 'k'
                'q' -> 'k'
                'z' -> 's'
                'j' -> 'g'
                'v' -> 'f'
                'h' -> null // silent in most positions after digraph replacements
                'a', 'e', 'i', 'o', 'u', 'y' -> if (i == 0) 'a' else null
                else -> if (ch in 'a'..'z' || ch in '0'..'9') ch else null
            }
            if (mapped != null && (out.isEmpty() || out[out.length - 1] != mapped)) {
                out.append(mapped)
            }
            i++
        }
        return out.toString()
    }

    /** Optimal String Alignment (Damerau-Levenshtein) distance handling adjacent transpositions as cost 1. */
    internal fun damerauLevenshtein(a: String, b: String): Int {
        val m = a.length
        val n = b.length
        if (m == 0) return n
        if (n == 0) return m

        val dp = Array(m + 1) { IntArray(n + 1) }
        for (i in 0..m) dp[i][0] = i
        for (j in 0..n) dp[0][j] = j

        for (i in 1..m) {
            for (j in 1..n) {
                val cost = if (a[i - 1] == b[j - 1]) 0 else 1
                var best = min(
                    min(dp[i - 1][j] + 1, dp[i][j - 1] + 1),
                    dp[i - 1][j - 1] + cost,
                )
                if (i > 1 && j > 1 && a[i - 1] == b[j - 2] && a[i - 2] == b[j - 1]) {
                    best = min(best, dp[i - 2][j - 2] + 1)
                }
                dp[i][j] = best
            }
        }
        return dp[m][n]
    }

    internal fun normalizeText(raw: String): String {
        val decomposed = Normalizer.normalize(raw.trim(), Normalizer.Form.NFD)
        val noMarks = decomposed.replace(Regex("\\p{InCombiningDiacriticalMarks}+"), "")
        return noMarks
            .lowercase()
            .replace(Regex("[^a-z0-9 ]+"), " ")
            .replace(Regex("\\s+"), " ")
            .trim()
    }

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

    private fun areNicknameSynonyms(a: String, b: String): Boolean {
        val groupsA = NICKNAME_LOOKUP[a] ?: return false
        val groupsB = NICKNAME_LOOKUP[b] ?: return false
        return groupsA.any { it in groupsB }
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

    private val RELATION_FILLERS = setOf("my", "the", "our")

    private val TRANSCRIPT_STOP_WORDS = setOf(
        "hey", "ok", "okay", "car", "auto", "cielo", "assistant",
        "please", "can", "you", "could", "would", "will",
        "text", "message", "messages", "send", "whatsapp", "sms", "reply",
        "call", "phone", "dial", "ring", "give", "read", "check", "new", "unread", "latest",
        "to", "from", "a", "an", "the", "my", "our", "your",
        "saying", "that", "say", "tell", "ask", "with", "about",
        "at", "on", "in", "for", "me", "us", "him", "her", "them",
        "im", "am", "is", "are", "be", "been", "going", "just", "now", "soon",
        "and", "or", "of", "by", "it", "this", "there", "here",
        "minutes", "minute", "mins", "min", "away", "late", "early",
        "mobile", "cell", "work", "home", "office", "number",
    )

    private val NICKNAME_CLUSTERS: List<Set<String>> = listOf(
        // Family & relationships
        setOf("mom", "mommy", "mama", "mum", "mummy", "mother", "madre", "mami"),
        setOf("dad", "daddy", "papa", "father", "padre", "papi"),
        setOf("wife", "husband", "hubby", "spouse", "partner"),
        setOf("bro", "brother", "hermano"),
        setOf("sis", "sister", "hermana"),
        setOf("grandma", "nana", "abuela", "grandmother"),
        setOf("grandpa", "abuelo", "grandfather"),
        setOf("boss", "manager"),
        // Common names, nicknames, and phonetic equivalents
        setOf("alex", "alexander", "alexandra", "alejandro", "alejandra"),
        setOf("andy", "andrew", "andres", "drew"),
        setOf("anthony", "tony", "antonio"),
        setOf("ben", "benny", "benjamin"),
        setOf("bill", "billy", "will", "willy", "liam", "william", "guillermo"),
        setOf("bob", "bobby", "rob", "robbie", "robert", "roberto"),
        setOf("charlie", "chuck", "charles", "carlos"),
        setOf("chris", "kris", "christopher", "christian", "christina", "kristina"),
        setOf("dan", "danny", "daniel", "dani", "daniela"),
        setOf("dave", "davy", "david"),
        setOf("ed", "eddie", "edward", "eduardo"),
        setOf("elizabeth", "liz", "lizzy", "beth", "betty", "eliza"),
        setOf("emily", "em", "emma"),
        setOf("francisco", "paco", "frank", "frankie"),
        setOf("gabriel", "gabe", "gabriela", "gaby", "gabby"),
        setOf("geoff", "jeff", "geoffrey", "jeffrey"),
        setOf("greg", "gregory"),
        setOf("isabella", "isabel", "izzy", "bella"),
        setOf("jacob", "jake"),
        setOf("james", "jim", "jimmy", "jamie", "jaime"),
        setOf("jennifer", "jen", "jenny"),
        setOf("jessica", "jess", "jessie"),
        setOf("john", "jon", "johnny", "jonathan", "juan"),
        setOf("jose", "pepe", "joseph", "joe", "joey"),
        setOf("josh", "joshua"),
        setOf("julia", "julie", "julian"),
        setOf("katherine", "catherine", "kate", "katie", "kathy", "cathy", "kat"),
        setOf("kim", "kimberly"),
        setOf("leo", "leonardo", "leon"),
        setOf("luke", "lucas"),
        setOf("madeline", "maddie", "maddy"),
        setOf("margaret", "maggie", "meg", "peggy"),
        setOf("maria", "mary", "marie"),
        setOf("matt", "matthew", "mateo"),
        setOf("max", "maxwell", "maximiliano"),
        setOf("melissa", "mel"),
        setOf("michael", "mike", "mikey", "miguel"),
        setOf("nate", "nathan", "nathaniel"),
        setOf("nicholas", "nicolas", "nick", "nicky", "nico"),
        setOf("olivia", "liv"),
        setOf("patrick", "pat", "patricia", "patty"),
        setOf("peter", "pete", "pedro"),
        setOf("philip", "phillip", "phil", "felipe"),
        setOf("rebecca", "becca", "becky"),
        setOf("richard", "rick", "ricky", "rich", "ricardo"),
        setOf("ronald", "ron", "ronnie"),
        setOf("samuel", "samantha", "sam", "sammy"),
        setOf("sarah", "sara"),
        setOf("sean", "shawn", "shaun"),
        setOf("sophia", "sofia", "sophie"),
        setOf("stephen", "steven", "steve", "stevie", "esteban"),
        setOf("stephanie", "steph"),
        setOf("susan", "sue", "susie"),
        setOf("thomas", "tom", "tommy", "tomas"),
        setOf("timothy", "tim", "timmy"),
        setOf("valerie", "valeria", "val"),
        setOf("victor", "victoria", "vic", "vicky"),
        setOf("zachary", "zach", "zack"),
    )

    private val NICKNAME_LOOKUP: Map<String, Set<Int>> = buildMap<String, MutableSet<Int>> {
        NICKNAME_CLUSTERS.forEachIndexed { idx, cluster ->
            for (word in cluster) {
                getOrPut(word) { HashSet() }.add(idx)
            }
        }
    }
}
