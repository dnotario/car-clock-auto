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
    private const val ASSET_PREFIX = "nav/"

    fun startUrl(nightMode: Boolean): String {
        val theme = if (nightMode) "night" else "day"
        return "$ORIGIN/index.html?theme=$theme"
    }

    fun isVirtualHost(host: String?): Boolean = host.equals(HOST, ignoreCase = true)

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
