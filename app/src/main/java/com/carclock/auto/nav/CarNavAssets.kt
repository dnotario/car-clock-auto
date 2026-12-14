package com.carclock.auto.nav

import android.content.res.AssetManager
import android.net.Uri
import android.webkit.WebResourceResponse
import java.io.ByteArrayInputStream
import java.io.IOException
import java.util.Locale

/**
 * Serves the bundled Drive3D navigation web app (`app/src/main/assets/nav/`) from a secure
 * virtual HTTPS origin (`https://nav.carclock.local/`) so ES modules, WebGL2, localStorage,
 * and cross-origin map/routing fetches work seamlessly inside Android WebView without needing
 * a local HTTP server or external hosting.
 */
object CarNavAssets {

    const val HOST = "nav.carclock.local"
    const val ORIGIN = "https://$HOST"
    const val LIVE_PAGES_URL = "https://dnotario.github.io/my-auto/"
    const val LOCAL_DEV_URL = "http://127.0.0.1:5173/"
    private const val ASSET_PREFIX = "nav/"

    /**
     * Normalizes an optional override URL (e.g. GitHub Pages or a local Vite dev server).
     * Returns `null` for blank input (meaning: use bundled offline assets) or invalid URLs.
     */
    fun normalizeBaseUrl(rawUrl: String?): String? {
        val trimmed = rawUrl?.trim().orEmpty()
        if (trimmed.isEmpty()) return null
        val uri = runCatching { java.net.URI(trimmed) }.getOrNull() ?: return null
        val scheme = uri.scheme?.lowercase(Locale.US) ?: return null
        if (scheme != "https" && scheme != "http") return null
        val host = uri.host?.trim().orEmpty()
        if (host.isEmpty()) return null
        val portPart = if (uri.port != -1) ":${uri.port}" else ""
        val path = uri.rawPath.orEmpty().ifEmpty { "/" }
        val queryPart = uri.rawQuery?.takeIf { it.isNotEmpty() }?.let { "?$it" }.orEmpty()
        return "$scheme://${host.lowercase(Locale.US)}$portPart$path$queryPart"
    }

    /** Returns normalized `"scheme://host[:port]"` for strict same-origin WebView checks. */
    fun originOf(rawUrl: String?): String? {
        val trimmed = rawUrl?.trim().orEmpty()
        if (trimmed.isEmpty()) return null
        val uri = runCatching { java.net.URI(trimmed) }.getOrNull() ?: return null
        val scheme = uri.scheme?.lowercase(Locale.US) ?: return null
        if (scheme != "https" && scheme != "http") return null
        val host = uri.host?.trim()?.lowercase(Locale.US).orEmpty()
        if (host.isEmpty()) return null
        val defaultPort = (scheme == "http" && uri.port == 80) || (scheme == "https" && uri.port == 443)
        val portPart = if (uri.port != -1 && !defaultPort) ":${uri.port}" else ""
        return "$scheme://$host$portPart"
    }

    fun startUrl(nightMode: Boolean, customBaseUrl: String? = null): String {
        val theme = if (nightMode) "night" else "day"
        val normalized = normalizeBaseUrl(customBaseUrl)
        if (normalized == null) {
            return "$ORIGIN/index.html?theme=$theme"
        }
        val sep = if ('?' in normalized) "&" else "?"
        return "${normalized}${sep}theme=$theme"
    }

    fun isVirtualHost(host: String?): Boolean = host.equals(HOST, ignoreCase = true)

    /**
     * Checks whether [targetUrl] belongs to the currently active Drive3D origin
     * (either the bundled virtual host `https://nav.carclock.local` or an explicit dev/live URL).
     */
    fun isAllowedUrl(targetUrl: String?, activeBaseUrl: String?): Boolean {
        val targetOrigin = originOf(targetUrl) ?: return false
        val expectedOrigin = originOf(normalizeBaseUrl(activeBaseUrl) ?: ORIGIN) ?: ORIGIN
        return targetOrigin == expectedOrigin
    }

    /**
     * Normalizes a URL path to a safe Android asset path under `nav/`, rejecting directory
     * traversal (`..`) or malformed paths.
     */
    fun resolveAssetPath(rawPath: String?): String? {
        val stripped = (rawPath ?: "").trimStart('/')
        val relative = if (stripped.isEmpty()) "index.html" else stripped
        if (relative.contains('\\') || relative.contains('\u0000')) return null
        val segments = relative.split('/')
        if (segments.any { it == ".." || it == "." }) return null
        return ASSET_PREFIX + relative
    }

    fun mimeTypeFor(path: String): String {
        val lower = path.lowercase(Locale.US)
        return when {
            lower.endsWith(".html") || lower.endsWith(".htm") -> "text/html"
            lower.endsWith(".js") || lower.endsWith(".mjs") -> "application/javascript"
            lower.endsWith(".css") -> "text/css"
            lower.endsWith(".json") -> "application/json"
            lower.endsWith(".svg") -> "image/svg+xml"
            lower.endsWith(".png") -> "image/png"
            lower.endsWith(".jpg") || lower.endsWith(".jpeg") -> "image/jpeg"
            lower.endsWith(".webp") -> "image/webp"
            lower.endsWith(".wasm") -> "application/wasm"
            lower.endsWith(".pbf") -> "application/x-protobuf"
            else -> "application/octet-stream"
        }
    }

    private fun encodingFor(mimeType: String): String? =
        if (mimeType.startsWith("text/") || mimeType == "application/javascript" || mimeType == "application/json" || mimeType == "image/svg+xml") {
            "UTF-8"
        } else {
            null
        }

    /**
     * Intercepts requests to `https://nav.carclock.local/...` and streams matching bundled assets.
     * Returns `null` for all external URLs (OpenFreeMap tiles, OSRM, Nominatim, Esri satellite)
     * so WebView fetches them directly over the network.
     */
    fun intercept(assets: AssetManager, uri: Uri?): WebResourceResponse? {
        if (uri == null || !isVirtualHost(uri.host)) return null
        val assetPath = resolveAssetPath(uri.path) ?: return notFound()
        val mime = mimeTypeFor(assetPath)
        val headers = mapOf(
            "Access-Control-Allow-Origin" to "*",
            "Cache-Control" to "no-cache",
        )
        return try {
            val stream = assets.open(assetPath)
            WebResourceResponse(mime, encodingFor(mime), 200, "OK", headers, stream)
        } catch (_: IOException) {
            notFound()
        }
    }

    private fun notFound(): WebResourceResponse =
        WebResourceResponse(
            "text/plain",
            "UTF-8",
            404,
            "Not Found",
            mapOf("Cache-Control" to "no-cache"),
            ByteArrayInputStream("Not Found".toByteArray(Charsets.UTF_8)),
        )
}
