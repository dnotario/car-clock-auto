package com.carclock.auto.media

import android.content.Context
import android.content.pm.PackageManager
import android.os.Build
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import java.security.MessageDigest

/**
 * Persistent configuration and APK signing fingerprint helper for the official Spotify Android
 * App Remote SDK.
 *
 * Spotify's `MediaBrowserService` rejects non-allowlisted third-party callers, so CarClock Auto
 * uses Spotify's official App Remote SDK (`ContentApi` / `PlayerApi` / `ImagesApi`) instead—using
 * the user's own Spotify Developer Dashboard Client ID, redirect URI, and APK SHA-1 fingerprint.
 */
object SpotifyAppRemoteConfig {

    const val SPOTIFY_PACKAGE = "com.spotify.music"
    const val DEFAULT_REDIRECT_URI = "carclockauto://spotify-callback"

    private const val PREFS_NAME = "carclock_spotify_prefs"
    private const val KEY_CLIENT_ID = "client_id"
    private const val KEY_REDIRECT_URI = "redirect_uri"
    private const val KEY_AUTHORIZED_ONCE = "authorized_once"

    private val SPOTIFY_PACKAGES = setOf(
        "com.spotify.music",
        "com.spotify.music.debug",
        "com.spotify.music.canary",
        "com.spotify.music.partners",
    )

    private val CLIENT_ID_REGEX = Regex("^[A-Za-z0-9]{16,64}$")
    private val REDIRECT_URI_REGEX = Regex("^[A-Za-z][A-Za-z0-9+.-]*://\\S+$")

    data class Config(
        val clientId: String = "",
        val redirectUri: String = DEFAULT_REDIRECT_URI,
        val authorizedOnce: Boolean = false,
    ) {
        val isConfigured: Boolean
            get() = isValidClientId(clientId) && isValidRedirectUri(redirectUri)
    }

    private val _config = MutableStateFlow(Config())
    val config: StateFlow<Config> = _config.asStateFlow()

    @Volatile
    private var loaded = false

    fun isSpotifyPackage(packageName: String?): Boolean = packageName in SPOTIFY_PACKAGES

    fun normalizeClientId(raw: String): String = raw.trim()

    fun isValidClientId(raw: String): Boolean = CLIENT_ID_REGEX.matches(normalizeClientId(raw))

    fun normalizeRedirectUri(raw: String): String =
        raw.trim().ifEmpty { DEFAULT_REDIRECT_URI }

    fun isValidRedirectUri(raw: String): Boolean =
        REDIRECT_URI_REGEX.matches(normalizeRedirectUri(raw))

    /** Formats raw X.509 certificate bytes as a Spotify-Dashboard-ready colon-separated SHA-1 hex string. */
    fun formatSha1Fingerprint(certBytes: ByteArray): String {
        val digest = MessageDigest.getInstance("SHA-1").digest(certBytes)
        return digest.joinToString(":") { byte -> "%02X".format(byte.toInt() and 0xFF) }
    }

    /** Returns the installed APK's SHA-1 signing certificate fingerprint (`AA:BB:CC:...`), or null if unavailable. */
    fun getAppSigningSha1(context: Context): String? = runCatching {
        val pm = context.packageManager
        val pkg = context.packageName
        val certBytes: ByteArray? = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
            val info = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
                pm.getPackageInfo(
                    pkg,
                    PackageManager.PackageInfoFlags.of(PackageManager.GET_SIGNING_CERTIFICATES.toLong()),
                )
            } else {
                @Suppress("DEPRECATION")
                pm.getPackageInfo(pkg, PackageManager.GET_SIGNING_CERTIFICATES)
            }
            val signingInfo = info.signingInfo
            val sig = if (signingInfo != null) {
                if (signingInfo.hasMultipleSigners()) {
                    signingInfo.apkContentsSigners.firstOrNull()
                } else {
                    signingInfo.signingCertificateHistory.firstOrNull()
                        ?: signingInfo.apkContentsSigners.firstOrNull()
                }
            } else {
                null
            }
            sig?.toByteArray()
        } else {
            @Suppress("DEPRECATION")
            val info = pm.getPackageInfo(pkg, PackageManager.GET_SIGNATURES)
            @Suppress("DEPRECATION")
            info.signatures?.firstOrNull()?.toByteArray()
        }
        certBytes?.let(::formatSha1Fingerprint)
    }.getOrNull()

    @Synchronized
    fun ensureLoaded(context: Context): Config {
        if (loaded) return _config.value
        val prefs = context.applicationContext.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
        val loadedConfig = Config(
            clientId = normalizeClientId(prefs.getString(KEY_CLIENT_ID, "").orEmpty()),
            redirectUri = normalizeRedirectUri(prefs.getString(KEY_REDIRECT_URI, DEFAULT_REDIRECT_URI).orEmpty()),
            authorizedOnce = prefs.getBoolean(KEY_AUTHORIZED_ONCE, false),
        )
        loaded = true
        _config.value = loadedConfig
        return loadedConfig
    }

    @Synchronized
    fun save(context: Context, rawClientId: String, rawRedirectUri: String = DEFAULT_REDIRECT_URI): Config {
        val clientId = normalizeClientId(rawClientId)
        val redirectUri = normalizeRedirectUri(rawRedirectUri)
        require(isValidClientId(clientId)) {
            "Enter a valid Spotify Client ID (32-character alphanumeric ID from Spotify Developer Dashboard)"
        }
        require(isValidRedirectUri(redirectUri)) {
            "Enter a valid Redirect URI (e.g. $DEFAULT_REDIRECT_URI)"
        }
        val prev = ensureLoaded(context)
        val credentialsChanged = prev.clientId != clientId || prev.redirectUri != redirectUri
        val next = Config(
            clientId = clientId,
            redirectUri = redirectUri,
            authorizedOnce = if (credentialsChanged) false else prev.authorizedOnce,
        )
        context.applicationContext.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE).edit()
            .putString(KEY_CLIENT_ID, next.clientId)
            .putString(KEY_REDIRECT_URI, next.redirectUri)
            .putBoolean(KEY_AUTHORIZED_ONCE, next.authorizedOnce)
            .apply()
        loaded = true
        _config.value = next
        return next
    }

    @Synchronized
    fun markAuthorized(context: Context, authorized: Boolean) {
        val current = ensureLoaded(context)
        if (current.authorizedOnce == authorized) return
        val next = current.copy(authorizedOnce = authorized)
        context.applicationContext.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE).edit()
            .putBoolean(KEY_AUTHORIZED_ONCE, authorized)
            .apply()
        _config.value = next
    }

    @Synchronized
    fun clear(context: Context) {
        context.applicationContext.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE).edit()
            .clear()
            .apply()
        loaded = true
        _config.value = Config()
    }
}
