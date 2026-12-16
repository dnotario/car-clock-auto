package com.carclock.auto.messaging

import com.carclock.auto.messaging.CarContactsStore.ScoredContact
import com.carclock.auto.messaging.CarContactsStore.SyncedContact
import java.text.Normalizer
import kotlin.math.max
import kotlin.math.min

/**
 * High-speed, multi-signal speech-to-contact retrieval & ranking engine designed for noisy
 * in-car ASR transcripts across English, Spanish, European, South Asian, East Asian, and Arabic
 * names.
 *
 * Pre-indexes normalized tokens and dual phonetic keys per contact so scanning 500–1,000 contacts
 * across multiple N-best ASR hypotheses completes in a few milliseconds on mobile hardware.
 *
 * Combines 6 complementary lexical & phonetic signals:
 * 1. Exact / prefix / token alignment across display name, nicknames, relations, org, phonetic name & notes
 * 2. Dual phonetic encoders (English/Celtic Metaphone + Spanish/Multilingual key) + coarse voice-collapsed key
 * 3. Phonetic-weighted Damerau-Levenshtein edit similarity (low cost for confusable sounds: t/d, b/p/v, s/z/c, j/h/x)
 * 4. Character bigram Dice similarity (resilient to insertions/deletions & syllable mangling)
 * 5. Split/merge-resilient contiguous n-gram folding ("No Dario" -> "Notario", "Be a trees" -> "Beatriz", "Have ear" -> "Javier")
 * 6. Bidirectional multilingual nickname / diminutive / relationship expansion + N-best ASR hypothesis fusion
 */
object ContactMatcher {

    internal const val DEFAULT_MIN_SCORE = 52

    private class PreparedToken(
        val text: String,
        val primPhon: String,
        val multiPhon: String,
        val coarsePhon: String,
        val nickGroups: Set<Int>?,
        val charMask: Int,
    )

    private class PreparedField(
        val text: String,
        val compact: PreparedToken,
        val tokens: List<PreparedToken>,
        val mergedTokens2: List<PreparedToken>,
        val mergedTokens3: List<PreparedToken>,
    )

    private class PreparedContact(
        val contact: SyncedContact,
        val displayField: PreparedField,
        val extraFields: List<Pair<PreparedField, Int>>, // field + score penalty
        val nicknameAliases: List<PreparedToken>,
        val combinedField: PreparedField?,
    )

    private class PreparedQuery(
        val norm: String,
        val compact: PreparedToken,
        val tokens: List<PreparedToken>,
        val significantTokens: List<PreparedToken>,
        val folded2Variants: List<List<PreparedToken>>,
        val folded3Variants: List<List<PreparedToken>>,
    )

    /**
     * Ranks [contacts] against a primary [query] plus optional N-best [alternativeQueries]
     * returned by the speech recognizer.
     */
    fun rankContacts(
        contacts: List<SyncedContact>,
        query: String,
        alternativeQueries: List<String> = emptyList(),
        limit: Int = 5,
        minScore: Int = DEFAULT_MIN_SCORE,
    ): List<ScoredContact> {
        if (contacts.isEmpty()) return emptyList()
        val queries = buildList {
            val primary = normalizeText(query)
            if (primary.isNotEmpty()) add(prepareQuery(primary) to 1.0)
            alternativeQueries.forEachIndexed { idx, alt ->
                val na = normalizeText(alt)
                if (na.isNotEmpty() && none { it.first.norm == na }) {
                    val weight = (0.97 - idx * 0.025).coerceAtLeast(0.85)
                    add(prepareQuery(na) to weight)
                }
            }
        }
        if (queries.isEmpty()) return emptyList()

        val preparedContacts = contacts.map { prepareContact(it) }
        val scored = ArrayList<ScoredContact>()

        for (pc in preparedContacts) {
            var bestBase = 0
            for ((pq, weight) in queries) {
                val rawScore = scorePreparedContact(pc, pq)
                val weighted = (rawScore * weight).toInt()
                if (weighted > bestBase) bestBase = weighted
            }
            if (bestBase < minScore) continue
            val importanceBonus = (if (pc.contact.starred) 4 else 0) + min(pc.contact.timesContacted / 5, 3)
            scored += ScoredContact(contact = pc.contact, score = bestBase + importanceBonus)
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
     * Selects the highest-recall compact contact shortlist to inject into an LLM prompt from one
     * or more N-best ASR [transcripts].
     */
    fun buildCandidatesForTranscripts(
        contacts: List<SyncedContact>,
        transcripts: List<String>,
        maxCount: Int,
        activeSenders: List<String> = emptyList(),
    ): List<SyncedContact> {
        if (contacts.isEmpty() || maxCount <= 0) return emptyList()
        if (contacts.size <= maxCount) return contacts

        val windows = LinkedHashMap<String, Double>()

        transcripts.forEachIndexed { tIdx, rawTranscript ->
            val hypWeight = (1.0 - tIdx * 0.03).coerceAtLeast(0.88)
            val norm = normalizeText(rawTranscript)
            if (norm.isEmpty()) return@forEachIndexed

            // 1. High-priority recipient prefix right after command verb ("call <X>", "text <X> ...")
            val afterCommand = stripLeadingCommandPrefix(norm)
            if (afterCommand.isNotEmpty()) {
                val cmdTokens = splitWords(afterCommand)
                for (len in 1..min(4, cmdTokens.size)) {
                    val slice = cmdTokens.subList(0, len)
                    if (!isAllStopWords(slice)) {
                        windows.merge(slice.joinToString(" "), hypWeight * 1.05, ::max)
                    }
                }
            }

            // 2. Raw sliding 1/2/3-word windows (preserving short syllables inside multi-word spans!)
            val rawTokens = splitWords(norm)
            for (i in rawTokens.indices) {
                val t1 = rawTokens[i]
                if (t1.length >= 2 && t1 !in SINGLE_TOKEN_STOP_WORDS) {
                    windows.merge(t1, hypWeight, ::max)
                }
                if (i + 1 < rawTokens.size) {
                    val pair = listOf(rawTokens[i], rawTokens[i + 1])
                    if (!isAllStopWords(pair)) {
                        windows.merge(pair.joinToString(" "), hypWeight, ::max)
                    }
                }
                if (i + 2 < rawTokens.size) {
                    val triple = listOf(rawTokens[i], rawTokens[i + 1], rawTokens[i + 2])
                    if (!isAllStopWords(triple)) {
                        windows.merge(triple.joinToString(" "), hypWeight * 0.98, ::max)
                    }
                }
            }
        }

        for (sender in activeSenders) {
            val ns = normalizeText(sender)
            if (ns.isNotEmpty()) windows.merge(ns, 0.95, ::max)
        }

        // Pre-index contacts and windows ONCE for fast scoring
        val preparedWindows = windows.entries.map { (w, weight) -> prepareQuery(w) to weight }
        val preparedContacts = contacts.map { prepareContact(it) }

        val bestScoreById = HashMap<String, Int>(contacts.size)
        for (pc in preparedContacts) {
            var bestForContact = 0
            for ((pq, weight) in preparedWindows) {
                val rawScore = scorePreparedContact(pc, pq)
                if (rawScore >= 44) {
                    val weighted = (rawScore * weight).toInt()
                    if (weighted > bestForContact) bestForContact = weighted
                }
            }
            if (bestForContact > 0) {
                bestScoreById[pc.contact.id] = bestForContact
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
        for (c in contacts) {
            if (chosen.size >= maxCount) break
            chosen.putIfAbsent(c.id, c)
        }
        return chosen.values.toList()
    }

    /**
     * Selects candidate contacts for a dedicated Stage-2 LLM contact-matching pass.
     */
    fun buildCandidatesForRecipient(
        contacts: List<SyncedContact>,
        recipientQuery: String,
        alternativeRecipients: List<String> = emptyList(),
        maxCount: Int,
    ): List<SyncedContact> {
        if (contacts.isEmpty() || maxCount <= 0) return emptyList()
        if (contacts.size <= maxCount) return contacts

        val chosen = LinkedHashMap<String, SyncedContact>(maxCount)
        val hits = rankContacts(
            contacts = contacts,
            query = recipientQuery,
            alternativeQueries = alternativeRecipients,
            limit = maxCount,
            minScore = 36,
        )
        for (h in hits) {
            if (chosen.size >= maxCount) break
            chosen[h.contact.id] = h.contact
        }
        for (c in contacts) {
            if (chosen.size >= maxCount) break
            chosen.putIfAbsent(c.id, c)
        }
        return chosen.values.toList()
    }

    /** Scores a single contact against a raw/normalized query (also used to verify LLM selections). */
    fun scoreContact(contact: SyncedContact, rawQuery: String): Int {
        val norm = normalizeText(rawQuery)
        if (norm.isEmpty()) return 0
        return scorePreparedContact(prepareContact(contact), prepareQuery(norm))
    }

    /** Public fuzzy score between a query and a single display name string (also used for notification threads). */
    fun scoreNameFuzzy(candidateName: String, rawQuery: String): Int {
        val normQ = normalizeText(rawQuery)
        val normC = normalizeText(candidateName)
        if (normQ.isEmpty() || normC.isEmpty()) return 0
        return scorePreparedField(prepareField(normC), prepareQuery(normQ))
    }

    /**
     * Extracts a fuzzy recipient prefix match from the start of a spoken message body
     * (e.g. `"Jon Smith I'm 5 minutes away"` -> `Pair(John Smith, "I'm 5 minutes away")`).
     */
    fun matchLeadingContactInUtterance(
        utteranceAfterVerb: String,
        contacts: List<SyncedContact>,
        minScore: Int = 78,
    ): Pair<SyncedContact, String>? {
        val trimmed = utteranceAfterVerb.trim()
        if (trimmed.isEmpty() || contacts.isEmpty()) return null
        val words = trimmed.split(Regex("\\s+")).filter { it.isNotEmpty() }
        if (words.size < 2) return null

        val maxSpan = min(3, words.size - 1)
        val preparedContacts = contacts.map { prepareContact(it) }

        var bestContact: SyncedContact? = null
        var bestBody = ""
        var bestScore = 0
        var bestSpanLen = 0

        for (spanLen in maxSpan downTo 1) {
            val prefix = words.take(spanLen).joinToString(" ").trimEnd(',', ':')
            val normPrefix = normalizeText(prefix)
            if (normPrefix.isEmpty()) continue
            val prefixWords = splitWords(normPrefix)
            if (isAllStopWords(prefixWords)) continue
            val pq = prepareQuery(normPrefix)

            for (pc in preparedContacts) {
                val s = scorePreparedContact(pc, pq)
                val adjusted = s + if (spanLen >= 2 && s >= 82) 4 else 0
                if (s >= minScore && (adjusted > bestScore || (adjusted == bestScore && spanLen > bestSpanLen))) {
                    bestScore = adjusted
                    bestContact = pc.contact
                    bestSpanLen = spanLen
                    bestBody = words.drop(spanLen).joinToString(" ").trim()
                }
            }
        }
        val matched = bestContact ?: return null
        return if (bestBody.isNotEmpty()) matched to bestBody else null
    }

    // ---- Pre-indexing helpers ----

    private fun prepareToken(token: String): PreparedToken = PreparedToken(
        text = token,
        primPhon = primaryPhoneticKey(token),
        multiPhon = multilingualPhoneticKey(token),
        coarsePhon = coarsePhoneticKey(token),
        nickGroups = NICKNAME_LOOKUP[token],
        charMask = asciiLetterMask(token),
    )

    private fun prepareField(normText: String): PreparedField {
        val words = splitWords(normText)
        val tokens = words.map { prepareToken(it) }
        val compactStr = normText.replace(" ", "")
        val compact = if (tokens.size == 1) tokens[0] else prepareToken(compactStr)
        val m2 = if (words.size >= 2) {
            (0 until words.size - 1).map { i -> prepareToken(words[i] + words[i + 1]) }
        } else {
            emptyList()
        }
        val m3 = if (words.size >= 3) {
            (0 until words.size - 2).map { i -> prepareToken(words[i] + words[i + 1] + words[i + 2]) }
        } else {
            emptyList()
        }
        return PreparedField(normText, compact, tokens, m2, m3)
    }

    private fun prepareContact(c: SyncedContact): PreparedContact {
        val displayNorm = normalizeText(c.displayName)
        val displayField = prepareField(displayNorm)

        val extras = ArrayList<Pair<PreparedField, Int>>()
        for (nick in c.nicknames) {
            val n = normalizeText(nick)
            if (n.isNotEmpty()) extras += prepareField(n) to 0
        }
        if (c.phoneticName.isNotEmpty()) {
            val p = normalizeText(c.phoneticName)
            if (p.isNotEmpty()) extras += prepareField(p) to 0
        }
        for (rel in c.relations) {
            val r = normalizeText(rel)
            if (r.isNotEmpty()) extras += prepareField(r) to 0
        }
        if (c.organization.isNotEmpty()) {
            val o = normalizeText(c.organization)
            if (o.isNotEmpty()) extras += prepareField(o) to 5
        }
        if (c.note.isNotEmpty()) {
            val nt = normalizeText(c.note)
            if (nt.isNotEmpty()) extras += prepareField(nt) to 8
        }

        // Precompute nickname alias tokens for the first name token (e.g. "Ignacio" -> ["nacho"])
        val aliases = ArrayList<PreparedToken>()
        val firstTok = displayField.tokens.firstOrNull()
        val gids = firstTok?.nickGroups
        if (gids != null) {
            val seen = HashSet<String>().apply { add(firstTok.text) }
            for (gid in gids) {
                for (alias in PRECOMPUTED_NICK_TOKENS[gid]) {
                    if (seen.add(alias.text)) aliases += alias
                }
            }
        }

        val combinedField = if (extras.isNotEmpty()) {
            val combinedStr = buildString {
                append(displayNorm)
                for ((ef, _) in extras) {
                    if (ef.text.isNotEmpty()) append(' ').append(ef.text)
                }
            }
            prepareField(combinedStr)
        } else {
            null
        }

        return PreparedContact(c, displayField, extras, aliases, combinedField)
    }

    private fun prepareQuery(normQuery: String): PreparedQuery {
        val words = splitWords(normQuery)
        val tokens = words.map { prepareToken(it) }
        val sig = tokens.filter { it.text !in RELATION_FILLERS }.ifEmpty { tokens }
        val compact = if (tokens.size == 1) tokens[0] else prepareToken(normQuery.replace(" ", ""))

        val folded2 = if (words.size in 2..5) {
            (0 until words.size - 1).map { i ->
                buildList(words.size - 1) {
                    for (k in 0 until i) add(tokens[k])
                    add(prepareToken(words[i] + words[i + 1]))
                    for (k in i + 2 until words.size) add(tokens[k])
                }
            }
        } else {
            emptyList()
        }

        val folded3 = if (words.size in 3..5) {
            (0 until words.size - 2).map { i ->
                buildList(words.size - 2) {
                    for (k in 0 until i) add(tokens[k])
                    add(prepareToken(words[i] + words[i + 1] + words[i + 2]))
                    for (k in i + 3 until words.size) add(tokens[k])
                }
            }
        } else {
            emptyList()
        }

        return PreparedQuery(normQuery, compact, tokens, sig, folded2, folded3)
    }

    // ---- Fast Prepared Scoring ----

    private fun scorePreparedContact(pc: PreparedContact, pq: PreparedQuery): Int {
        var best = scorePreparedField(pc.displayField, pq)
        if (best >= 98) return best

        for ((field, penalty) in pc.extraFields) {
            val s = (scorePreparedField(field, pq) - penalty).coerceAtLeast(0)
            if (s > best) best = s
        }

        // Virtual nickname phonetic matching (e.g. ASR hears "not show" -> matches "nacho" -> "Ignacio";
        // "hobby" -> matches "javi" -> "Javier"). Discount by 9 so an actual contact's display name
        // always beats a starred contact's virtual nickname alias.
        if (best < 80 && pc.nicknameAliases.isNotEmpty()) {
            for (alias in pc.nicknameAliases) {
                val s = scorePreparedTokenPair(pq.compact, alias)
                if (s >= 64) {
                    val discounted = s - 9
                    if (discounted > best) best = discounted
                }
            }
        }

        // Cross-field multi-token support: e.g. "John Acme" or "Mom Maria"
        if (pq.tokens.size >= 2 && best < 86 && pc.combinedField != null) {
            val cross = (scorePreparedField(pc.combinedField, pq) - 4).coerceAtLeast(0)
            if (cross > best) best = cross
        }

        return best
    }

    private fun scorePreparedField(field: PreparedField, pq: PreparedQuery): Int {
        if (field.text.isEmpty() || pq.norm.isEmpty() || field.tokens.isEmpty()) return 0
        if (field.text == pq.norm) return 100
        if (field.text.startsWith("${pq.norm} ")) return 95
        if (field.compact.text == pq.compact.text && pq.compact.text.length >= 2) return 98

        if (pq.tokens.size == 1) {
            val qt = pq.tokens[0]
            var best = 0
            for (i in field.tokens.indices) {
                val raw = scorePreparedTokenPair(qt, field.tokens[i])
                val adjusted = if (i == 0 || raw == 0) raw else (raw - 2).coerceAtLeast(0)
                if (adjusted > best) best = adjusted
            }
            if (qt.text.length >= 4 && field.tokens.size >= 2) {
                val compactScore = scorePreparedTokenPair(qt, field.compact)
                if (compactScore > best) best = compactScore
                for (m2 in field.mergedTokens2) {
                    val s2 = scorePreparedTokenPair(qt, m2)
                    if (s2 > best) best = s2
                }
                for (m3 in field.mergedTokens3) {
                    val s3 = scorePreparedTokenPair(qt, m3)
                    if (s3 > best) best = s3
                }
            }
            return best
        }

        // Multi-token query
        var bestScore = scoreTokenListAlignment(pq.significantTokens, field.tokens)

        // Joined query against full compact name AND each individual candidate token
        // ("Be a trees" -> "beatrees" vs "beatriz", "Have ear" -> "haveear" vs "javier", "No Dario" -> "nodario" vs "notario")
        if (pq.compact.text.length >= 4) {
            val fullCompactScore = scorePreparedTokenPair(pq.compact, field.compact)
            if (fullCompactScore > bestScore) bestScore = fullCompactScore

            for (i in field.tokens.indices) {
                val nt = field.tokens[i]
                if (nt.text.length >= 3) {
                    val s = scorePreparedTokenPair(pq.compact, nt)
                    val adjusted = if (i == 0 || s == 0) s else (s - 2).coerceAtLeast(0)
                    if (adjusted > bestScore) bestScore = adjusted
                }
            }
        }

        // Contiguous 2-word and 3-word query folds ("Be a trees Gomez" -> ["beatrees", "gomez"])
        if (bestScore < 94) {
            for (folded in pq.folded2Variants) {
                val s = scoreTokenListAlignment(folded, field.tokens)
                if (s > bestScore) bestScore = s
            }
            for (folded in pq.folded3Variants) {
                val s = scoreTokenListAlignment(folded, field.tokens)
                if (s > bestScore) bestScore = s
            }
        }

        // Candidate multi-word merges ("Carlos Delacruz" vs "Carlos De La Cruz", "Shawn OConnor" vs "Shawn O'Connor")
        if (field.tokens.size >= 2 && bestScore < 92) {
            val allCandTokens = ArrayList<PreparedToken>(field.tokens.size + field.mergedTokens2.size + field.mergedTokens3.size)
            allCandTokens.addAll(field.tokens)
            allCandTokens.addAll(field.mergedTokens2)
            allCandTokens.addAll(field.mergedTokens3)
            val s = scoreTokenListAlignment(pq.significantTokens, allCandTokens)
            if (s > bestScore) bestScore = s
        }

        if (bestScore < 68 && field.text.contains(pq.norm)) {
            bestScore = 68
        }
        return bestScore
    }

    private fun scoreTokenListAlignment(queryTokens: List<PreparedToken>, nameTokens: List<PreparedToken>): Int {
        if (queryTokens.isEmpty() || nameTokens.isEmpty()) return 0
        if (queryTokens.size == 1) {
            var best = 0
            val qt = queryTokens[0]
            for (nt in nameTokens) {
                val s = scorePreparedTokenPair(qt, nt)
                if (s > best) best = s
            }
            return best
        }

        var minTok = Int.MAX_VALUE
        var sumTok = 0
        for (qt in queryTokens) {
            var bestForQ = 0
            for (nt in nameTokens) {
                val s = scorePreparedTokenPair(qt, nt)
                if (s > bestForQ) bestForQ = s
            }
            if (bestForQ < minTok) minTok = bestForQ
            // Fast abort: if any token completely misses, alignment fails
            if (minTok < 46) return 0
            sumTok += bestForQ
        }
        val avg = sumTok / queryTokens.size
        return if (minTok >= 60) avg else (avg * 0.90).toInt()
    }

    private fun scorePreparedTokenPair(q: PreparedToken, c: PreparedToken): Int {
        val qt = q.text
        val ct = c.text
        if (qt.isEmpty() || ct.isEmpty()) return 0
        if (qt == ct) return 96

        // 1. Bidirectional multilingual nickname / diminutive / relationship cluster
        val gq = q.nickGroups
        val gc = c.nickGroups
        if (gq != null && gc != null && gq.any { it in gc }) return 90

        // 2. Prefix match
        if (qt.length >= 2 && ct.startsWith(qt)) {
            val coverage = qt.length.toDouble() / ct.length.toDouble()
            return (74 + (coverage * 14).toInt()).coerceAtMost(88)
        }
        if (ct.length >= 3 && qt.startsWith(ct)) {
            val coverage = ct.length.toDouble() / qt.length.toDouble()
            return (70 + (coverage * 12).toInt()).coerceAtMost(84)
        }

        val minLen = min(qt.length, ct.length)
        val maxLen = max(qt.length, ct.length)
        if (minLen < 2 || maxLen > minLen * 2 + 3) return 0

        // Cheap phonetic equality checks BEFORE any DP allocation!
        val exactPhoneticHit = (q.primPhon.isNotEmpty() && (q.primPhon == c.primPhon || q.primPhon == c.multiPhon)) ||
            (q.multiPhon.isNotEmpty() && (q.multiPhon == c.multiPhon || q.multiPhon == c.primPhon))
        val exactCoarseHit = q.coarsePhon.length >= 2 && q.coarsePhon == c.coarsePhon

        // Fast bitmask reject: if no phonetic key matches AND fewer than 2 shared letters, skip DP completely!
        if (!exactPhoneticHit && !exactCoarseHit) {
            val sharedLetters = Integer.bitCount(q.charMask and c.charMask)
            if (sharedLetters < min(2, minLen)) return 0
            val lenDiff = maxLen - minLen
            if (lenDiff >= 4 && sharedLetters < 3) return 0
        }

        val phonEditSim = phoneticEditSimilarity(qt, ct)
        val bigramSim = charBigramDice(qt, ct)

        var best = 0

        // 3. Dual phonetic keys (English/Celtic Metaphone + Spanish/Multilingual)
        if (exactPhoneticHit) {
            val keyLen = max(min(q.primPhon.length, c.primPhon.length), min(q.multiPhon.length, c.multiPhon.length))
            val combinedLex = max(phonEditSim, bigramSim)
            if (keyLen >= 3 && combinedLex >= 0.35) {
                best = max(best, (80 + (combinedLex * 12).toInt()).coerceAtMost(92))
            } else if (keyLen >= 2 && combinedLex >= 0.45) {
                best = max(best, (76 + (combinedLex * 12).toInt()).coerceAtMost(88))
            }
        }

        // Near-phonetic match (1 edit in phonetic key) — only if phonEditSim is promising
        if (best < 82 && phonEditSim >= 0.58) {
            val dPrim = if (q.primPhon.length >= 3 && c.primPhon.length >= 3) damerauLevenshtein(q.primPhon, c.primPhon) else 99
            val dMulti = if (q.multiPhon.length >= 3 && c.multiPhon.length >= 3) damerauLevenshtein(q.multiPhon, c.multiPhon) else 99
            if (min(dPrim, dMulti) == 1) {
                best = max(best, (68 + (phonEditSim * 14).toInt()).coerceAtMost(82))
            }
        }

        // 4. Coarse voicing-collapsed phonetic skeleton
        if (exactCoarseHit) {
            val blended = phonEditSim * 0.70 + bigramSim * 0.30
            if (q.coarsePhon.length >= 3 && blended >= 0.42) {
                best = max(best, (72 + (blended * 16).toInt()).coerceAtMost(88))
            } else if (q.coarsePhon.length == 2 && blended >= 0.55) {
                best = max(best, (64 + (blended * 18).toInt()).coerceAtMost(82))
            }
        }

        // 5. Phonetic-weighted Damerau-Levenshtein similarity
        if (minLen >= 3 && phonEditSim >= 0.72) {
            best = max(best, (phonEditSim * 90).toInt().coerceAtMost(88))
        } else if (minLen >= 5 && phonEditSim >= 0.64 && bigramSim >= 0.35) {
            best = max(best, (phonEditSim * 84).toInt().coerceAtMost(80))
        }

        // 6. Standard Damerau-Levenshtein (only compute if phonEditSim >= 0.50)
        if (best < 86 && phonEditSim >= 0.50) {
            val rawDist = damerauLevenshtein(qt, ct)
            val rawSim = 1.0 - (rawDist.toDouble() / maxLen.toDouble())
            if (rawDist == 1 && minLen >= 3) {
                best = max(best, (76 + (rawSim * 10).toInt()).coerceAtMost(86))
            } else if (rawDist == 2 && minLen >= 5 && rawSim >= 0.65) {
                best = max(best, (62 + (rawSim * 14).toInt()).coerceAtMost(76))
            }
        }

        if (minLen >= 4 && bigramSim >= 0.62 && phonEditSim >= 0.58) {
            best = max(best, ((bigramSim * 0.5 + phonEditSim * 0.5) * 84).toInt())
        }

        // 7. Substring fallback for >= 3 chars
        if (best < 56 && qt.length >= 3 && ct.contains(qt)) {
            best = 56
        }

        return best
    }

    internal fun scoreTokenPair(queryToken: String, candidateToken: String): Int =
        scorePreparedTokenPair(prepareToken(queryToken), prepareToken(candidateToken))

    /**
     * Primary English + Celtic/European phonetic key (Metaphone-inspired).
     */
    internal fun primaryPhoneticKey(rawToken: String): String {
        var s = rawToken
        if (s.isEmpty()) return ""

        s = when {
            s.startsWith("kn") || s.startsWith("gn") || s.startsWith("pn") -> s.substring(1)
            s.startsWith("wr") -> s.substring(1)
            s.startsWith("wh") -> "w" + s.substring(2)
            s.startsWith("ps") -> s.substring(1)
            else -> s
        }

        if (s.endsWith("ng") && s.length >= 4) s = s.dropLast(1)

        s = s
            .replace("siobh", "xf")
            .replace("sch", "x")
            .replace("tch", "x")
            .replace("sh", "x")
            .replace("ch", "x")
            .replace("zh", "x")
            .replace("bh", "f")
            .replace("mh", "f")
            .replace("ph", "f")
            .replace("gh", "")
            .replace("ck", "k")
            .replace("qu", "k")
            .replace("dg", "j")
            .replace("th", "t")
            .replace("ll", "l")

        val out = StringBuilder(s.length)
        var i = 0
        while (i < s.length) {
            val ch = s[i]
            val next = s.getOrNull(i + 1)
            val mapped: Char? = when (ch) {
                'c' -> if (next == 'e' || next == 'i' || next == 'y') 's' else 'k'
                'g' -> if (next == 'e' || next == 'i' || next == 'y') 'j' else 'g'
                'q' -> 'k'
                'z' -> 's'
                'v' -> 'f'
                'h' -> null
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

    /**
     * Secondary Spanish / Romance / International phonetic key modeling how English ASR hears
     * multilingual names (`Javier`/`Have ear` -> `hfr`, `Joaquin`/`Walking` -> `wkn`,
     * `Guillermo`/`Gear mo` -> `grm`, `Ximena`/`Himena`/`Jimena` -> `hmn`,
     * `Alejandro`/`Al hand row` -> `alhndr`).
     */
    internal fun multilingualPhoneticKey(rawToken: String): String {
        var s = rawToken
        if (s.isEmpty()) return ""

        if (s.endsWith("ng") && s.length >= 4) s = s.dropLast(1)
        if ((s.endsWith("ow") || s.endsWith("oh")) && s.length >= 4) s = s.dropLast(1)

        s = s
            .replace("siobh", "xf")
            .replace("joa", "wa")
            .replace("jua", "wa")
            .replace("gua", "wa")
            .replace("hua", "wa")
            .replace("gue", "ge")
            .replace("gui", "gi")
            .replace("que", "ke")
            .replace("qui", "ki")
            .replace("ll", "y")
            .replace("sch", "x")
            .replace("sh", "x")
            .replace("ch", "x")
            .replace("ph", "f")
            .replace("bh", "f")
            .replace("mh", "f")
            .replace("ck", "k")
            .replace("qu", "k")
            .replace("th", "t")
            .replace("gh", "")

        if (s.startsWith("x")) s = "h" + s.substring(1)

        val out = StringBuilder(s.length)
        var i = 0
        while (i < s.length) {
            val ch = s[i]
            val next = s.getOrNull(i + 1)
            val mapped: Char? = when (ch) {
                'j' -> 'h'
                'g' -> if (next == 'e' || next == 'i') 'h' else 'g'
                'c' -> if (next == 'e' || next == 'i' || next == 'y') 's' else 'k'
                'q' -> 'k'
                'z' -> 's'
                'v' -> 'f'
                'b' -> 'f'
                'h' -> 'h'
                'a', 'e', 'i', 'o', 'u', 'y' -> if (i == 0) 'a' else null
                else -> if (ch in 'a'..'z' || ch in '0'..'9') ch else null
            }
            if (mapped != null && (out.isEmpty() || out[out.length - 1] != mapped)) {
                out.append(mapped)
            }
            i++
        }
        return out.toString().replace("wlk", "wk")
    }

    /**
     * Coarse voicing-collapsed consonant skeleton (`Notario`/`No Dario` -> `ntr`,
     * `Beatriz`/`Be a trees` -> `ptrs`, `Dario`/`Dairy oh` -> `tr`, `Nuria`/`New ria` -> `nr`).
     */
    internal fun coarsePhoneticKey(rawToken: String): String {
        var s = rawToken
        if (s.isEmpty()) return ""
        if (s.endsWith("ng") && s.length >= 4) s = s.dropLast(1)
        if ((s.endsWith("ow") || s.endsWith("oh")) && s.length >= 4) s = s.dropLast(1)

        s = s
            .replace("sh", "s")
            .replace("ch", "ts")
            .replace("ph", "p")
            .replace("bh", "p")
            .replace("mh", "p")
            .replace("th", "t")
            .replace("gh", "")
            .replace("new", "n")

        val out = StringBuilder(s.length)
        for (i in s.indices) {
            val ch = s[i]
            val mapped: Char? = when (ch) {
                'd', 't' -> 't'
                'b', 'p', 'f', 'v' -> 'p'
                'c', 'k', 'q', 'g' -> 'k'
                's', 'z', 'x' -> 's'
                'm', 'n' -> 'n'
                'l', 'r' -> 'r'
                else -> if (ch in '0'..'9') ch else null
            }
            if (mapped != null && (out.isEmpty() || out[out.length - 1] != mapped)) {
                out.append(mapped)
            }
        }
        return out.toString()
    }

    /** Phonetic-weighted Damerau-Levenshtein similarity in `[0.0, 1.0]`. */
    internal fun phoneticEditSimilarity(a: String, b: String): Double {
        val m = a.length
        val n = b.length
        if (m == 0 && n == 0) return 1.0
        if (m == 0 || n == 0) return 0.0

        val dp = Array(m + 1) { DoubleArray(n + 1) }
        for (i in 1..m) dp[i][0] = dp[i - 1][0] + indelCost(a[i - 1], i - 1, m)
        for (j in 1..n) dp[0][j] = dp[0][j - 1] + indelCost(b[j - 1], j - 1, n)

        for (i in 1..m) {
            val ca = a[i - 1]
            for (j in 1..n) {
                val cb = b[j - 1]
                val sub = dp[i - 1][j - 1] + substitutionCost(ca, cb)
                val del = dp[i - 1][j] + indelCost(ca, i - 1, m)
                val ins = dp[i][j - 1] + indelCost(cb, j - 1, n)
                var best = min(sub, min(del, ins))
                if (i > 1 && j > 1 && ca == b[j - 2] && a[i - 2] == cb) {
                    best = min(best, dp[i - 2][j - 2] + 0.45)
                }
                dp[i][j] = best
            }
        }
        return (1.0 - (dp[m][n] / max(m, n).toDouble())).coerceIn(0.0, 1.0)
    }

    private fun indelCost(ch: Char, idx: Int, len: Int): Double = when {
        ch == 'h' -> 0.35
        ch == 'w' || ch == 'y' -> 0.55
        ch == 'e' && idx == len - 1 -> 0.40
        isVowel(ch) -> 0.65
        else -> 1.0
    }

    private fun substitutionCost(a: Char, b: Char): Double {
        if (a == b) return 0.0
        if (isVowel(a) && isVowel(b)) return 0.25
        val lo = if (a < b) a else b
        val hi = if (a < b) b else a
        return when {
            (lo == 'd' && hi == 't') ||
                (lo == 'b' && (hi == 'p' || hi == 'v')) ||
                (lo == 'f' && (hi == 'p' || hi == 'v')) ||
                (lo == 'p' && hi == 'v') ||
                (lo == 'c' && (hi == 'g' || hi == 'k' || hi == 'q' || hi == 's' || hi == 'z')) ||
                (lo == 'g' && (hi == 'j' || hi == 'k')) ||
                (lo == 'k' && hi == 'q') ||
                (lo == 's' && (hi == 'x' || hi == 'z')) ||
                (lo == 'h' && (hi == 'j' || hi == 'x')) ||
                (lo == 'j' && hi == 'x') ||
                (lo == 'm' && hi == 'n') ||
                (lo == 'l' && hi == 'r') ||
                ((lo == 'u' || lo == 'v') && hi == 'w')
            -> 0.30
            else -> 1.0
        }
    }

    private fun isVowel(ch: Char): Boolean = ch == 'a' || ch == 'e' || ch == 'i' || ch == 'o' || ch == 'u' || ch == 'y'

    /** Character bigram Dice similarity on `^...$`-padded strings (fast IntArray implementation). */
    internal fun charBigramDice(a: String, b: String): Double {
        if (a.isEmpty() || b.isEmpty()) return 0.0
        if (a == b) return 1.0
        val pa = "^$a$"
        val pb = "^$b$"
        val nA = pa.length - 1
        val nB = pb.length - 1
        val bgA = IntArray(nA) { i -> (pa[i].code shl 8) or pa[i + 1].code }
        val used = BooleanArray(nA)
        var overlap = 0
        for (j in 0 until nB) {
            val code = (pb[j].code shl 8) or pb[j + 1].code
            for (i in 0 until nA) {
                if (!used[i] && bgA[i] == code) {
                    used[i] = true
                    overlap++
                    break
                }
            }
        }
        return (2.0 * overlap) / (nA + nB).toDouble()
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

    /** Fast ASCII-aware normalizer (avoids Regex allocations in hot loops). */
    internal fun normalizeText(raw: String): String {
        val trimmed = raw.trim()
        if (trimmed.isEmpty()) return ""
        val hasNonAscii = trimmed.any { it.code > 127 }
        val src = if (hasNonAscii) Normalizer.normalize(trimmed, Normalizer.Form.NFD) else trimmed
        val sb = StringBuilder(src.length)
        var lastWasSpace = true
        for (i in src.indices) {
            val ch = src[i]
            val type = Character.getType(ch)
            if (type == Character.NON_SPACING_MARK.toInt()) continue
            val lower = ch.lowercaseChar()
            if (lower in 'a'..'z' || lower in '0'..'9') {
                sb.append(lower)
                lastWasSpace = false
            } else if (!lastWasSpace) {
                sb.append(' ')
                lastWasSpace = true
            }
        }
        if (sb.isNotEmpty() && sb[sb.length - 1] == ' ') {
            sb.setLength(sb.length - 1)
        }
        return sb.toString()
    }

    private fun splitWords(normText: String): List<String> {
        if (normText.isEmpty()) return emptyList()
        val out = ArrayList<String>(4)
        var start = 0
        for (i in normText.indices) {
            if (normText[i] == ' ') {
                if (i > start) out += normText.substring(start, i)
                start = i + 1
            }
        }
        if (start < normText.length) out += normText.substring(start)
        return out
    }

    private fun asciiLetterMask(token: String): Int {
        var mask = 0
        for (i in token.indices) {
            val ch = token[i]
            if (ch in 'a'..'z') mask = mask or (1 shl (ch - 'a'))
        }
        return mask
    }

    private val WAKE_REGEX = Regex("^(?:hey\\s+(?:car|auto|cielo|assistant)|ok\\s+(?:car|auto|cielo))\\s+")
    private val POLITE_REGEX = Regex("^(?:please|can\\s+you|could\\s+you|would\\s+you)\\s+")
    private val CMD_VERB_REGEX = Regex(
        "^(?:send(?:\\s+a)?\\s+(?:whatsapp\\s+|sms\\s+|text\\s+)?(?:message|text|whatsapp)?\\s+to|" +
            "make\\s+(?:a\\s+)?(?:phone\\s+)?call\\s+to|place\\s+(?:a\\s+)?call\\s+to|" +
            "reply\\s+to|give|call|phone|dial|ring|text|message|whatsapp)\\s+",
    )
    private val LEADING_ARTICLE_REGEX = Regex("^(?:my|the)\\s+")

    private fun stripLeadingCommandPrefix(normTranscript: String): String =
        normTranscript
            .replaceFirst(WAKE_REGEX, "")
            .replaceFirst(POLITE_REGEX, "")
            .replaceFirst(CMD_VERB_REGEX, "")
            .replaceFirst(LEADING_ARTICLE_REGEX, "")
            .trim()

    private fun isAllStopWords(tokens: List<String>): Boolean =
        tokens.all { it in SINGLE_TOKEN_STOP_WORDS || it.length == 1 }

    private val RELATION_FILLERS = setOf("my", "the", "our")

    private val SINGLE_TOKEN_STOP_WORDS = setOf(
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
        "mobile", "cell", "work", "home", "office", "number", "no", "not",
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
        // English & Spanish / International names & nicknames (kept language-tight to avoid cross-language collisions)
        setOf("alberto", "beto", "albert", "al"),
        setOf("alex", "alexander", "alexandra", "alejandro", "alejandra", "sasha"),
        setOf("andy", "andrew", "drew"),
        setOf("anthony", "tony"),
        setOf("antonio", "tono", "tony"),
        setOf("beatriz", "beatrice", "bea"),
        setOf("ben", "benny", "benjamin"),
        setOf("bill", "billy", "will", "willy", "liam", "william"),
        setOf("guillermo", "memo", "guille"),
        setOf("bob", "bobby", "rob", "robbie", "robert"),
        setOf("roberto", "beto", "rob"),
        setOf("charlie", "chuck", "charles"),
        setOf("carlos", "charlie", "carlitos"),
        setOf("chris", "kris", "christopher", "christian", "christina", "kristina", "cristina", "cris"),
        setOf("dan", "danny", "daniel", "dani", "daniela"),
        setOf("dave", "davy", "david"),
        setOf("dolores", "lola", "loli"),
        setOf("ed", "eddie", "edward", "ted", "teddy", "theodore", "theo"),
        setOf("eduardo", "edu", "lalo", "eddie"),
        setOf("elizabeth", "liz", "lizzy", "beth", "betty", "eliza"),
        setOf("emily", "em", "emma"),
        setOf("henry", "hank", "harry"),
        setOf("enrique", "kike", "quique"),
        setOf("fernando", "fer", "nando"),
        setOf("francisco", "paco", "fran", "curro"),
        setOf("frank", "frankie", "francis"),
        setOf("gabriel", "gabe", "gabriela", "gaby", "gabby"),
        setOf("geoff", "jeff", "geoffrey", "jeffrey"),
        setOf("greg", "gregory"),
        setOf("gustavo", "gus", "august"),
        setOf("ignacio", "nacho"),
        setOf("isabella", "isabel", "izzy", "bella", "isa"),
        setOf("jacob", "jake"),
        setOf("james", "jim", "jimmy", "jamie"),
        setOf("javier", "javi"),
        setOf("jennifer", "jen", "jenny"),
        setOf("jessica", "jess", "jessie"),
        setOf("jesus", "chus", "chuy"),
        setOf("john", "jon", "johnny", "jack", "jonathan", "jean"),
        setOf("jose", "pepe"),
        setOf("joseph", "joe", "joey", "youssef", "yusef", "yusuf"),
        setOf("josh", "joshua"),
        setOf("julia", "julie", "julian"),
        setOf("katherine", "catherine", "kate", "katie", "kathy", "cathy", "kat"),
        setOf("kim", "kimberly"),
        setOf("leo", "leonardo", "leon"),
        setOf("luke", "lucas", "luc"),
        setOf("madeline", "maddie", "maddy"),
        setOf("manuel", "manny", "manolo", "manu"),
        setOf("margaret", "maggie", "meg", "peggy"),
        setOf("maria", "mary", "marie", "molly", "polly"),
        setOf("matt", "matthew", "mateo"),
        setOf("max", "maxwell", "maximiliano"),
        setOf("melissa", "mel"),
        setOf("mercedes", "merche"),
        setOf("michael", "mike", "mikey", "miguel"),
        setOf("nate", "nathan", "nathaniel"),
        setOf("nicholas", "nicolas", "nick", "nicky", "nico"),
        setOf("olivia", "liv"),
        setOf("patrick", "pat", "patricia", "patty"),
        setOf("peter", "pete", "pedro"),
        setOf("philip", "phillip", "phil", "felipe"),
        setOf("rafael", "rafa"),
        setOf("rebecca", "becca", "becky"),
        setOf("richard", "rick", "ricky", "rich", "dick", "ricardo"),
        setOf("rodrigo", "rodri"),
        setOf("ronald", "ron", "ronnie"),
        setOf("samuel", "samantha", "sam", "sammy"),
        setOf("santiago", "santi"),
        setOf("sarah", "sara", "sally"),
        setOf("sean", "shawn", "shaun"),
        setOf("sergio", "sergi"),
        setOf("sophia", "sofia", "sophie"),
        setOf("stephen", "steven", "steve", "stevie", "esteban"),
        setOf("stephanie", "steph"),
        setOf("susan", "sue", "susie"),
        setOf("teresa", "tere"),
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

    private val PRECOMPUTED_NICK_TOKENS: List<List<PreparedToken>> by lazy {
        NICKNAME_CLUSTERS.map { cluster -> cluster.map { prepareToken(it) } }
    }
}
