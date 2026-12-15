package com.carclock.auto.nav

import android.content.Context
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import java.util.Locale
import java.util.concurrent.atomic.AtomicBoolean
import java.util.concurrent.atomic.AtomicLong

/**
 * Shared state hub connecting the phone companion screen, [CarLocationProvider], and the
 * projected 3D Navigation tab ([com.carclock.auto.ui.NavigationPage]).
 */
object CarNavHub {

    private const val PREFS_NAME = "carclock_nav_prefs"
    private const val KEY_NAV_SOURCE_URL = "nav_source_url"

    data class DestinationRequest(
        val id: Long,
        val query: String? = null,
        val lat: Double? = null,
        val lon: Double? = null,
        val label: String? = null,
        val autoPreview: Boolean = true,
    )

    /**
     * Safe HUD margins (in CSS px / dp) reserved for floating Cielo chrome while the 3D WebGL
     * map itself continues to render 100% edge-to-edge underneath.
     */
    data class MapSafeInsets(
        val topDp: Int = 0,
        val rightDp: Int = 0,
        val bottomDp: Int = 0,
        val leftDp: Int = 0,
    ) {
        operator fun plus(other: MapSafeInsets): MapSafeInsets = MapSafeInsets(
            topDp = topDp.coerceAtLeast(0) + other.topDp.coerceAtLeast(0),
            rightDp = rightDp.coerceAtLeast(0) + other.rightDp.coerceAtLeast(0),
            bottomDp = bottomDp.coerceAtLeast(0) + other.bottomDp.coerceAtLeast(0),
            leftDp = leftDp.coerceAtLeast(0) + other.leftDp.coerceAtLeast(0),
        )

        fun maxWith(other: MapSafeInsets): MapSafeInsets = MapSafeInsets(
            topDp = maxOf(topDp.coerceAtLeast(0), other.topDp.coerceAtLeast(0)),
            rightDp = maxOf(rightDp.coerceAtLeast(0), other.rightDp.coerceAtLeast(0)),
            bottomDp = maxOf(bottomDp.coerceAtLeast(0), other.bottomDp.coerceAtLeast(0)),
            leftDp = maxOf(leftDp.coerceAtLeast(0), other.leftDp.coerceAtLeast(0)),
        )

        fun toBridgeScript(): String =
            "window.NavBridge&&window.NavBridge.setSafeInsets(" +
                "${topDp.coerceAtLeast(0)},${rightDp.coerceAtLeast(0)}," +
                "${bottomDp.coerceAtLeast(0)},${leftDp.coerceAtLeast(0)});"

        companion object {
            val Zero = MapSafeInsets()
        }
    }

    /**
     * Screen-space rounded rectangle (in dp / CSS px relative to the Drive3D WebView origin)
     * describing a floating Cielo stained-glass panel so Drive3D can apply live 60fps GPU
     * `backdrop-filter: blur(...) saturate(...)` to the 3D WebGL scene directly behind it.
     */
    data class GlassRegion(
        val id: String,
        val xDp: Int,
        val yDp: Int,
        val widthDp: Int,
        val heightDp: Int,
        val cornerRadiusDp: Int,
    )

    fun glassRegionsBridgeScript(regions: List<GlassRegion>): String {
        val sb = StringBuilder("window.NavBridge&&window.NavBridge.setGlassRegions&&window.NavBridge.setGlassRegions([")
        regions.forEachIndexed { idx, r ->
            if (idx > 0) sb.append(',')
            val safeId = r.id.replace("\\", "").replace("'", "")
            sb.append("{id:'").append(safeId)
                .append("',x:").append(r.xDp.coerceAtLeast(0))
                .append(",y:").append(r.yDp.coerceAtLeast(0))
                .append(",w:").append(r.widthDp.coerceAtLeast(0))
                .append(",h:").append(r.heightDp.coerceAtLeast(0))
                .append(",r:").append(r.cornerRadiusDp.coerceAtLeast(0))
                .append('}')
        }
        sb.append("]);")
        return sb.toString()
    }

    /**
     * Live search text streamed from [com.carclock.auto.ui.PhoneKeyboardActivity] into Drive3D on
     * the projected car screen (`mode` is `"destination"` or `"along-route"`).
     */
    data class SearchInputSync(
        val id: Long,
        val mode: String,
        val query: String,
        val submit: Boolean = false,
    )

    fun hostCapabilitiesBridgeScript(carProjection: Boolean, drivingRestricted: Boolean): String =
        "window.NavBridge&&window.NavBridge.setHostCapabilities&&window.NavBridge.setHostCapabilities(" +
            "{carProjection:$carProjection,drivingRestricted:$drivingRestricted});"

    fun searchInputBridgeScript(sync: SearchInputSync): String {
        val safeMode = escapeJsString(if (sync.mode == "along-route") "along-route" else "destination")
        val safeQuery = escapeJsString(sync.query)
        return "window.NavBridge&&window.NavBridge.setSearchQuery&&" +
            "window.NavBridge.setSearchQuery('$safeMode','$safeQuery',${sync.submit});"
    }

    private val seq = AtomicLong(1L)
    private val prefsLoaded = AtomicBoolean(false)

    private val _gpsFix = MutableStateFlow<CarGpsFix?>(null)
    val gpsFix: StateFlow<CarGpsFix?> = _gpsFix.asStateFlow()

    private val _pendingDestination = MutableStateFlow<DestinationRequest?>(null)
    val pendingDestination: StateFlow<DestinationRequest?> = _pendingDestination.asStateFlow()

    private val _liveSearchInput = MutableStateFlow<SearchInputSync?>(null)
    val liveSearchInput: StateFlow<SearchInputSync?> = _liveSearchInput.asStateFlow()

    /** Incremented whenever the phone companion asks the car screen to switch straight to the Nav tab. */
    private val _openNavTabToken = MutableStateFlow(0L)
    val openNavTabToken: StateFlow<Long> = _openNavTabToken.asStateFlow()

    /**
     * Optional override URL for Drive3D (`null` = bundled offline APK assets at `https://nav.carclock.local/`).
     * Can be pointed at GitHub Pages (`https://dnotario.github.io/my-auto/`) or a local Vite dev server
     * (`http://127.0.0.1:5173/` via `adb reverse tcp:5173 tcp:5173`) for instant iteration without APK rebuilds.
     */
    private val _navSourceUrl = MutableStateFlow<String?>(null)
    val navSourceUrl: StateFlow<String?> = _navSourceUrl.asStateFlow()

    /** Incremented to force a clean reload of the Drive3D WebView. */
    private val _navReloadToken = MutableStateFlow(0L)
    val navReloadToken: StateFlow<Long> = _navReloadToken.asStateFlow()

    /** Incremented when the user taps Recenter GPS in Cielo Settings. */
    private val _recenterGpsToken = MutableStateFlow(0L)
    val recenterGpsToken: StateFlow<Long> = _recenterGpsToken.asStateFlow()

    fun initPrefs(context: Context) {
        if (!prefsLoaded.compareAndSet(false, true)) return
        val saved = context.applicationContext
            .getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
            .getString(KEY_NAV_SOURCE_URL, null)
        _navSourceUrl.value = CarNavAssets.normalizeBaseUrl(saved)
    }

    /**
     * Updates the active Drive3D web source. Pass `null` or blank to revert to bundled APK assets.
     * Returns `false` if [rawUrl] is non-blank but not a valid `http://` or `https://` URL.
     */
    fun setNavSourceUrl(context: Context?, rawUrl: String?): Boolean {
        val trimmed = rawUrl?.trim().orEmpty()
        val normalized = if (trimmed.isEmpty()) {
            null
        } else {
            CarNavAssets.normalizeBaseUrl(trimmed) ?: return false
        }
        _navSourceUrl.value = normalized
        _navReloadToken.value = seq.getAndIncrement()
        if (context != null) {
            prefsLoaded.set(true)
            context.applicationContext
                .getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
                .edit()
                .apply {
                    if (normalized == null) remove(KEY_NAV_SOURCE_URL)
                    else putString(KEY_NAV_SOURCE_URL, normalized)
                }
                .apply()
        }
        return true
    }

    fun requestNavReload() {
        _navReloadToken.value = seq.getAndIncrement()
    }

    fun requestRecenterGps() {
        _recenterGpsToken.value = seq.getAndIncrement()
    }

    fun updateGpsFix(fix: CarGpsFix) {
        val current = _gpsFix.value
        if (CarLocationProvider.shouldAcceptFix(current, fix)) {
            _gpsFix.value = fix
        }
    }

    /** Queues a free-text destination search from the phone keyboard and focuses the car Nav view. */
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

    /** Queues explicit WGS84 coordinates and focuses the car Nav view. */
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

    /** Mirrors live typed search characters from [com.carclock.auto.ui.PhoneKeyboardActivity] to Drive3D. */
    fun updateLiveSearchQuery(mode: String, query: String) {
        val id = seq.getAndIncrement()
        _liveSearchInput.value = SearchInputSync(
            id = id,
            mode = if (mode == "along-route") "along-route" else "destination",
            query = query,
            submit = false,
        )
    }

    /** Submits a completed phone-keyboard search query directly to Drive3D on the car screen. */
    fun submitSearchQuery(mode: String, query: String): Boolean {
        val cleaned = query.trim()
        if (cleaned.isEmpty()) return false
        val id = seq.getAndIncrement()
        _liveSearchInput.value = SearchInputSync(
            id = id,
            mode = if (mode == "along-route") "along-route" else "destination",
            query = cleaned,
            submit = true,
        )
        _openNavTabToken.value = id
        return true
    }

    fun consumeLiveSearchInput(id: Long) {
        if (_liveSearchInput.value?.id == id) {
            _liveSearchInput.value = null
        }
    }

    fun requestNavTab() {
        _openNavTabToken.value = seq.getAndIncrement()
    }

    fun clearForTests() {
        prefsLoaded.set(false)
        _gpsFix.value = null
        _pendingDestination.value = null
        _liveSearchInput.value = null
        _openNavTabToken.value = 0L
        _navSourceUrl.value = null
        _navReloadToken.value = 0L
        _recenterGpsToken.value = 0L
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
