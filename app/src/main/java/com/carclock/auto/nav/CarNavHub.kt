package com.carclock.auto.nav

import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import java.util.Locale
import java.util.concurrent.atomic.AtomicLong

/**
 * Shared state hub connecting the phone companion screen, [CarLocationProvider], and the
 * projected 3D Navigation tab ([com.carclock.auto.ui.NavigationPage]).
 */
object CarNavHub {

    data class DestinationRequest(
        val id: Long,
        val query: String? = null,
        val lat: Double? = null,
        val lon: Double? = null,
        val label: String? = null,
        val autoPreview: Boolean = true,
    )

    private val seq = AtomicLong(1L)

    private val _gpsFix = MutableStateFlow<CarGpsFix?>(null)
    val gpsFix: StateFlow<CarGpsFix?> = _gpsFix.asStateFlow()

    private val _pendingDestination = MutableStateFlow<DestinationRequest?>(null)
    val pendingDestination: StateFlow<DestinationRequest?> = _pendingDestination.asStateFlow()

    /** Incremented whenever the phone companion asks the car screen to switch straight to the Nav tab. */
    private val _openNavTabToken = MutableStateFlow(0L)
    val openNavTabToken: StateFlow<Long> = _openNavTabToken.asStateFlow()

    fun updateGpsFix(fix: CarGpsFix) {
        _gpsFix.value = fix
    }

    /** Queues a free-text destination search from the phone keyboard and focuses the car Nav tab. */
    fun sendSearchDestination(query: String, autoPreview: Boolean = true): Boolean {
        val cleaned = query.trim()
        if (cleaned.isEmpty()) return false
        val id = seq.getAndIncrement()
        _pendingDestination.value = DestinationRequest(
            id = id,
            query = cleaned,
            autoPreview = autoPreview,
        )
        _openNavTabToken.value = id
        return true
    }

    /** Queues explicit WGS84 coordinates and focuses the car Nav tab. */
    fun sendCoordinates(lat: Double, lon: Double, label: String = "Destination"): Boolean {
        if (!lat.isFinite() || !lon.isFinite()) return false
        val id = seq.getAndIncrement()
        _pendingDestination.value = DestinationRequest(
            id = id,
            lat = lat,
            lon = lon,
            label = label.trim().ifEmpty { "Destination" },
            autoPreview = true,
        )
        _openNavTabToken.value = id
        return true
    }

    fun consumeDestination(id: Long) {
        if (_pendingDestination.value?.id == id) {
            _pendingDestination.value = null
        }
    }

    fun requestNavTab() {
        _openNavTabToken.value = seq.getAndIncrement()
    }

    fun clearForTests() {
        _gpsFix.value = null
        _pendingDestination.value = null
        _openNavTabToken.value = 0L
    }

    /** Formats a safe JavaScript snippet invoking `window.NavBridge.search` or `setDestination`. */
    fun toBridgeScript(req: DestinationRequest): String? {
        if (req.lat != null && req.lon != null && req.lat.isFinite() && req.lon.isFinite()) {
            val escapedLabel = escapeJsString(req.label ?: "Destination")
            return String.format(
                Locale.US,
                "window.NavBridge&&window.NavBridge.setDestination(%.7f,%.7f,'%s');",
                req.lat,
                req.lon,
                escapedLabel,
            )
        }
        val q = req.query?.trim().orEmpty()
        if (q.isEmpty()) return null
        val escapedQuery = escapeJsString(q)
        return "window.NavBridge&&window.NavBridge.search('$escapedQuery',${req.autoPreview});"
    }

    /**
     * Extracts a clean place/address query from a raw voice transcript, stripping natural
     * spoken navigation prefixes (e.g. "Navigate to Pike Place Market." -> "Pike Place Market").
     */
    fun extractDestinationQuery(rawTranscript: String): String {
        var text = rawTranscript
            .replace('\n', ' ')
            .replace('\r', ' ')
            .trim()
        val prefixRegex = Regex(
            pattern = "^(?:please\\s+)?(?:hey\\s+car\\s*,?\\s*|ok\\s+car\\s*,?\\s*)?(?:navigate\\s+to|take\\s+me\\s+to|drive\\s+(?:me\\s+)?to|get\\s+directions\\s+to|directions\\s+to|route\\s+(?:me\\s+)?to|go\\s+to|search\\s+for|search|find\\s+me|find)\\s+",
            option = RegexOption.IGNORE_CASE,
        )
        text = text.replaceFirst(prefixRegex, "").trim()
        text = text.trim('"', '\'', ' ', '.', ',', '!', '?')
        return text.replace(Regex("\\s+"), " ")
    }

    internal fun escapeJsString(input: String): String = buildString(input.length + 8) {
        for (ch in input) {
            when (ch) {
                '\\' -> append("\\\\")
                '\'' -> append("\\'")
                '"' -> append("\\\"")
                '\n' -> append("\\n")
                '\r' -> append("\\r")
                '\t' -> append("\\t")
                '\u2028' -> append("\\u2028")
                '\u2029' -> append("\\u2029")
                else -> append(ch)
            }
        }
    }
}
