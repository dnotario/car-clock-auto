package com.carclock.auto.launcher

import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.drawable.Drawable
import android.os.Build
import android.os.Bundle
import androidx.compose.ui.graphics.ImageBitmap
import androidx.compose.ui.graphics.asImageBitmap
import com.carclock.auto.AppLog
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import java.io.File
import java.net.URI
import java.util.Locale
import java.util.UUID

/**
 * Persistent store and launcher discovery for first-class Web Apps / PWAs that run natively
 * inside CarClock's VirtualDisplay (`WebView`)—independent of the phone screen.
 *
 * Also auto-discovers installed Android WebAPKs (Chrome / Chromium / Samsung Internet / Edge
 * installed PWAs) from `PackageManager` metadata so their real icons and `startUrl`s appear
 * automatically without manual re-entry.
 */
object WebAppStore {

    data class WebApp(
        val id: String,
        val name: String,
        val url: String,
        val accentArgb: Long,
        val desktopMode: Boolean = false,
        val builtIn: Boolean = false,
        val fullScreen: Boolean = false,
        val installedPwaPackage: String? = null,
        val icon: ImageBitmap? = null,
    ) {
        val hostLabel: String
            get() = runCatching { URI(url).host?.removePrefix("www.") }.getOrNull().orEmpty().ifBlank { url }
    }

    private const val ICON_SIZE_PX = 96

    /** Standard manifest metadata keys written into installed Android WebAPKs. */
    internal val WEBAPK_URL_META_KEYS = listOf(
        "org.chromium.webapk.shell_apk.startUrl",
        "org.chromium.webapk.shell_apk.scope",
        "com.sec.android.app.sbrowser.webapk.startUrl",
        "com.microsoft.emmx.webapk.startUrl",
    )

    private val URL_IN_TEXT_REGEX = Regex("""https?://[^\s<>"')\]}]+""", RegexOption.IGNORE_CASE)

    private val PALETTE = listOf(
        0xFF38BDF8L, // sky
        0xFF22C55EL, // green
        0xFFA855F7L, // purple
        0xFFF97316L, // orange
        0xFFEC4899L, // pink
        0xFF14B8A6L, // teal
    )

    val YOUTUBE_APP: WebApp = WebApp(
        id = "builtin-youtube",
        name = "YouTube",
        url = "https://m.youtube.com",
        accentArgb = 0xFFEF4444L,
        desktopMode = false,
        builtIn = true,
    )

    val DEFAULT_APPS: List<WebApp> = listOf(
        YOUTUBE_APP,
        WebApp("builtin-google", "Google", "https://www.google.com", 0xFF3B82F6L, desktopMode = false, builtIn = true),
        WebApp("builtin-wikipedia", "Wikipedia", "https://en.m.wikipedia.org", 0xFF64748BL, desktopMode = false, builtIn = true),
        WebApp("builtin-weather", "Weather", "https://www.weather.gov", 0xFF0EA5E9L, desktopMode = false, builtIn = true),
        WebApp("builtin-spotify", "Spotify Web", "https://open.spotify.com", 0xFF22C55EL, desktopMode = true, builtIn = true),
        WebApp("builtin-plex", "Plex", "https://app.plex.tv/desktop", 0xFFEAB308L, desktopMode = true, builtIn = true),
    )

    private val _apps = MutableStateFlow(DEFAULT_APPS)
    val apps: StateFlow<List<WebApp>> = _apps.asStateFlow()

    private val _installedPwas = MutableStateFlow<List<WebApp>>(emptyList())
    val installedPwas: StateFlow<List<WebApp>> = _installedPwas.asStateFlow()

    /**
     * Active Web App currently open in the car screen's VirtualDisplay (shared between car UI
     * and the phone companion screen so pasting a URL on the phone opens immediately on the car).
     */
    private val _activeCarWebApp = MutableStateFlow<WebApp?>(null)
    val activeCarWebApp: StateFlow<WebApp?> = _activeCarWebApp.asStateFlow()

    @Volatile
    private var loadedFile: File? = null

    fun isYouTubeApp(app: WebApp): Boolean {
        if (app.id == YOUTUBE_APP.id) return true
        val host = runCatching { URI(app.url).host?.lowercase(Locale.US) }.getOrNull().orEmpty()
        return host == "youtube.com" ||
            host == "www.youtube.com" ||
            host == "m.youtube.com" ||
            host == "youtu.be"
    }

    /**
     * Resolves the best YouTube [WebApp] entry for direct 1-tap launch from the Cielo launcher bar,
     * preferring an installed YouTube PWA, then any saved YouTube entry, and falling back to [YOUTUBE_APP].
     */
    fun findYouTubeApp(
        saved: List<WebApp> = _apps.value,
        installed: List<WebApp> = _installedPwas.value,
    ): WebApp =
        installed.firstOrNull(::isYouTubeApp)
            ?: saved.firstOrNull(::isYouTubeApp)
            ?: YOUTUBE_APP

    fun openOnCarScreen(app: WebApp) {
        _activeCarWebApp.value = app
    }

    fun closeCarWebApp() {
        _activeCarWebApp.value = null
    }

    /** Ensures persisted Web Apps are loaded from app-private storage. */
    @Synchronized
    fun ensureLoaded(context: Context): List<WebApp> {
        val file = storageFile(context)
        if (loadedFile == file) return _apps.value
        val list = loadFromFile(file)
        loadedFile = file
        _apps.value = list
        return list
    }

    /**
     * Scans installed launcher packages for Android WebAPKs (installed Chrome / Chromium /
     * Samsung Internet / Edge PWAs) and extracts their `startUrl` + app icon from manifest metadata.
     */
    fun discoverInstalledPwas(context: Context): List<WebApp> {
        val pm = context.packageManager
        val query = Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_LAUNCHER)
        val activities = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            pm.queryIntentActivities(
                query,
                PackageManager.ResolveInfoFlags.of(PackageManager.GET_META_DATA.toLong()),
            )
        } else {
            @Suppress("DEPRECATION")
            pm.queryIntentActivities(query, PackageManager.GET_META_DATA)
        }

        val discovered = ArrayList<WebApp>()
        val seenPkgs = HashSet<String>()
        for (info in activities) {
            val ai = info.activityInfo ?: continue
            val pkg = ai.packageName ?: continue
            if (pkg == context.packageName || !seenPkgs.add(pkg)) continue

            val url = extractWebApkUrl(pm, pkg, ai.metaData, ai.applicationInfo?.metaData) ?: continue
            val label = runCatching { info.loadLabel(pm).toString() }.getOrNull()
                ?.trim()
                ?.takeIf { it.isNotEmpty() }
                ?: runCatching { URI(url).host?.removePrefix("www.") }.getOrNull().orEmpty().ifBlank { pkg }
            val icon = runCatching { info.loadIcon(pm)?.toImageBitmap(ICON_SIZE_PX) }.getOrNull()
            discovered += WebApp(
                id = "webapk-$pkg",
                name = label,
                url = url,
                accentArgb = PALETTE[discovered.size % PALETTE.size],
                desktopMode = false,
                builtIn = false,
                fullScreen = true,
                installedPwaPackage = pkg,
                icon = icon,
            )
        }

        val sorted = discovered.sortedWith(compareBy(String.CASE_INSENSITIVE_ORDER) { it.name })
        _installedPwas.value = sorted
        if (sorted.isNotEmpty()) {
            AppLog.i("Discovered ${sorted.size} installed launcher PWA(s) (WebAPKs)")
        }
        return sorted
    }

    /** Extracts a WebAPK's start URL from its activity or application manifest metadata, if present. */
    fun extractWebApkUrl(
        pm: PackageManager,
        packageName: String,
        activityMeta: Bundle?,
        appMeta: Bundle?,
    ): String? {
        val direct = findWebApkUrlInBundle(activityMeta) ?: findWebApkUrlInBundle(appMeta)
        if (direct != null) return direct

        // Fallback: explicitly fetch application metadata if ResolveInfo didn't populate it.
        val isLikelyWebApk = packageName.startsWith("org.chromium.webapk.") ||
            packageName.contains(".webapk.")
        if (!isLikelyWebApk) return null

        val fetchedMeta = runCatching {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
                pm.getApplicationInfo(
                    packageName,
                    PackageManager.ApplicationInfoFlags.of(PackageManager.GET_META_DATA.toLong()),
                ).metaData
            } else {
                @Suppress("DEPRECATION")
                pm.getApplicationInfo(packageName, PackageManager.GET_META_DATA).metaData
            }
        }.getOrNull()
        return findWebApkUrlInBundle(fetchedMeta)
    }

    private fun findWebApkUrlInBundle(meta: Bundle?): String? {
        if (meta == null) return null
        for (key in WEBAPK_URL_META_KEYS) {
            val raw = meta.getString(key)?.trim()
            if (!raw.isNullOrEmpty()) {
                val normalized = runCatching { normalizeUrl(raw) }.getOrNull()
                if (normalized != null) return normalized
            }
        }
        return null
    }

    /** Validates, adds, and persists a custom Web App / PWA URL. */
    @Synchronized
    fun add(
        context: Context,
        name: String,
        rawUrl: String,
        desktopMode: Boolean = false,
        fullScreen: Boolean = true,
    ): WebApp {
        val file = storageFile(context)
        val current = if (loadedFile == file) _apps.value else loadFromFile(file)
        val created = createValidated(
            name = name,
            rawUrl = rawUrl,
            desktopMode = desktopMode,
            fullScreen = fullScreen,
            index = current.size,
        )
        val updated = current + created
        saveToFile(file, updated)
        loadedFile = file
        _apps.value = updated
        return created
    }

    /** Removes a Web App by [id] and persists the updated list. */
    @Synchronized
    fun remove(context: Context, id: String) {
        val file = storageFile(context)
        val current = if (loadedFile == file) _apps.value else loadFromFile(file)
        val updated = current.filterNot { it.id == id }
        saveToFile(file, updated)
        loadedFile = file
        _apps.value = updated
    }

    /** Resets Web Apps back to [DEFAULT_APPS]. */
    @Synchronized
    fun resetDefaults(context: Context) {
        val file = storageFile(context)
        saveToFile(file, DEFAULT_APPS)
        loadedFile = file
        _apps.value = DEFAULT_APPS
    }

    /**
     * Merges auto-discovered installed launcher PWAs with saved/default Web Apps,
     * placing installed PWAs first and deduplicating by normalized URL.
     */
    internal fun mergeInstalledAndSaved(
        installed: List<WebApp>,
        saved: List<WebApp>,
    ): List<WebApp> {
        val seenUrls = HashSet<String>()
        val result = ArrayList<WebApp>(installed.size + saved.size)
        for (app in installed + saved) {
            val key = app.url.trimEnd('/').lowercase(Locale.US)
            if (seenUrls.add(key)) {
                result += app
            }
        }
        return result
    }

    /** Extracts the first `http://` or `https://` URL from shared or pasted text (e.g. Chrome Share). */
    internal fun extractUrlFromSharedText(text: String?): String? {
        if (text.isNullOrBlank()) return null
        val match = URL_IN_TEXT_REGEX.find(text)?.value
        val candidate = match ?: text.trim()
        return runCatching { normalizeUrl(candidate) }.getOrNull()
    }

    /**
     * Normalizes and validates a user-entered Web App URL.
     * Supports `https://` and `http://` (for local LAN PWAs like Home Assistant).
     * Automatically prepends `https://` when the user omits a scheme (e.g. `youtube.com`).
     */
    internal fun normalizeUrl(raw: String): String {
        val trimmed = raw.trim()
        require(trimmed.isNotEmpty()) { "URL cannot be empty" }
        val withScheme = if (trimmed.contains("://")) trimmed else "https://$trimmed"
        val uri = try {
            URI(withScheme)
        } catch (e: Exception) {
            throw IllegalArgumentException("Invalid URL: ${e.message}", e)
        }
        val scheme = uri.scheme?.lowercase(Locale.US)
        require(scheme == "https" || scheme == "http") { "Only https:// or http:// web app URLs are supported" }
        require(!uri.host.isNullOrBlank()) { "URL must include a hostname" }
        return uri.toString()
    }

    internal fun createValidated(
        name: String,
        rawUrl: String,
        desktopMode: Boolean = false,
        fullScreen: Boolean = true,
        index: Int = 0,
    ): WebApp {
        val url = normalizeUrl(rawUrl)
        val cleanName = name.trim().ifEmpty {
            runCatching { URI(url).host?.removePrefix("www.") }.getOrNull().orEmpty().ifBlank { "Web App" }
        }
        val color = PALETTE[index.coerceAtLeast(0) % PALETTE.size]
        return WebApp(
            id = "custom-${UUID.randomUUID()}",
            name = cleanName,
            url = url,
            accentArgb = color,
            desktopMode = desktopMode,
            builtIn = false,
            fullScreen = fullScreen,
        )
    }

    internal fun serialize(apps: List<WebApp>): String =
        apps.joinToString("\n") { app ->
            listOf(
                esc(app.id),
                esc(app.name),
                esc(app.url),
                app.accentArgb.toString(16),
                if (app.desktopMode) "1" else "0",
                if (app.builtIn) "1" else "0",
                if (app.fullScreen) "1" else "0",
            ).joinToString("\t")
        }

    internal fun deserialize(text: String): List<WebApp> =
        text.lineSequence()
            .map { it.trim() }
            .filter { it.isNotEmpty() }
            .mapNotNull { line ->
                val parts = line.split("\t")
                if (parts.size < 6) return@mapNotNull null
                runCatching {
                    WebApp(
                        id = unesc(parts[0]),
                        name = unesc(parts[1]),
                        url = normalizeUrl(unesc(parts[2])),
                        accentArgb = parts[3].toLong(16),
                        desktopMode = parts[4] == "1",
                        builtIn = parts[5] == "1",
                        fullScreen = parts.getOrNull(6)?.let { it == "1" } ?: false,
                    )
                }.getOrNull()
            }
            .toList()

    private fun storageFile(context: Context): File = File(context.filesDir, "webapps.tsv")

    private fun loadFromFile(file: File): List<WebApp> {
        if (!file.exists()) return DEFAULT_APPS
        val parsed = runCatching { deserialize(file.readText(Charsets.UTF_8)) }.getOrNull()
        return parsed ?: DEFAULT_APPS
    }

    private fun saveToFile(file: File, apps: List<WebApp>) {
        file.parentFile?.mkdirs()
        file.writeText(serialize(apps), Charsets.UTF_8)
    }

    private fun Drawable.toImageBitmap(sizePx: Int): ImageBitmap {
        val bmp = Bitmap.createBitmap(sizePx, sizePx, Bitmap.Config.ARGB_8888)
        val canvas = Canvas(bmp)
        setBounds(0, 0, sizePx, sizePx)
        draw(canvas)
        return bmp.asImageBitmap()
    }

    private fun esc(s: String): String =
        s.replace("\\", "\\\\").replace("\t", "\\t").replace("\n", "\\n").replace("\r", "")

    private fun unesc(s: String): String {
        val sb = StringBuilder(s.length)
        var i = 0
        while (i < s.length) {
            if (s[i] == '\\' && i + 1 < s.length) {
                when (s[i + 1]) {
                    't' -> sb.append('\t')
                    'n' -> sb.append('\n')
                    '\\' -> sb.append('\\')
                    else -> sb.append(s[i + 1])
                }
                i += 2
            } else {
                sb.append(s[i])
                i++
            }
        }
        return sb.toString()
    }
}
