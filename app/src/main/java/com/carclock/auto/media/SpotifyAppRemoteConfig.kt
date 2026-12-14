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
    private const val KEY_ACCESS_TOKEN = "web_access_token"
    private const val KEY_REFRESH_TOKEN = "web_refresh_token"
    private const val KEY_TOKEN_EXPIRES_AT_MS = "web_token_expires_at_ms"
    private const val KEY_DISPLAY_NAME = "web_display_name"
    private const val KEY_PENDING_VERIFIER = "pkce_pending_verifier"
    private const val KEY_PENDING_STATE = "pkce_pending_state"
    private const val KEY_PENDING_CLIENT_ID = "pkce_pending_client_id"
    private const val KEY_PENDING_REDIRECT_URI = "pkce_pending_redirect_uri"

    private val SPOTIFY_PACKAGES = setOf(
        "com.spotify.music",
        "com.spotify.music.debug",
        "com.spotify.music.canary",
        "com.spotify.music.partners",
    )

    private val CLIENT_ID_REGEX = Regex("^[A-Za-z0-9]{16,64}$")
    private val REDIRECT_URI_REGEX = Regex("^[A-Za-z][A-Za-z0-9+.-]*://\\S+$")

    data class PendingPkce(
        val codeVerifier: String,
        val state: String,
        val clientId: String,
        val redirectUri: String,
    )

    data class Config(
        val clientId: String = "",
        val redirectUri: String = DEFAULT_REDIRECT_URI,
        val authorizedOnce: Boolean = false,
        val accessToken: String = "",
        val refreshToken: String = "",
        val tokenExpiresAtMs: Long = 0L,
        val displayName: String = "",
    ) {
        val isConfigured: Boolean
            get() = isValidClientId(clientId) && isValidRedirectUri(redirectUri)

        val hasWebSession: Boolean
            get() = isConfigured && (accessToken.isNotEmpty() || refreshToken.isNotEmpty())

        fun isAccessTokenFresh(nowMs: Long = System.currentTimeMillis()): Boolean =
            accessToken.isNotEmpty() && tokenExpiresAtMs > nowMs + 120_000L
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
            accessToken = prefs.getString(KEY_ACCESS_TOKEN, "").orEmpty().trim(),
            refreshToken = prefs.getString(KEY_REFRESH_TOKEN, "").orEmpty().trim(),
            tokenExpiresAtMs = prefs.getLong(KEY_TOKEN_EXPIRES_AT_MS, 0L),
            displayName = prefs.getString(KEY_DISPLAY_NAME, "").orEmpty().trim(),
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
        val next = if (credentialsChanged) {
            Config(
                clientId = clientId,
                redirectUri = redirectUri,
                authorizedOnce = false,
            )
        } else {
            prev.copy(clientId = clientId, redirectUri = redirectUri)
        }
        val editor = context.applicationContext.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE).edit()
            .putString(KEY_CLIENT_ID, next.clientId)
            .putString(KEY_REDIRECT_URI, next.redirectUri)
            .putBoolean(KEY_AUTHORIZED_ONCE, next.authorizedOnce)
        if (credentialsChanged) {
            editor.remove(KEY_ACCESS_TOKEN)
                .remove(KEY_REFRESH_TOKEN)
                .remove(KEY_TOKEN_EXPIRES_AT_MS)
                .remove(KEY_DISPLAY_NAME)
        }
        editor.apply()
        loaded = true
        _config.value = next
        return next
    }

    @Synchronized
    fun savePendingPkce(context: Context, pending: PendingPkce) {
        context.applicationContext.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE).edit()
            .putString(KEY_PENDING_VERIFIER, pending.codeVerifier)
            .putString(KEY_PENDING_STATE, pending.state)
            .putString(KEY_PENDING_CLIENT_ID, pending.clientId)
            .putString(KEY_PENDING_REDIRECT_URI, pending.redirectUri)
            .apply()
    }

    @Synchronized
    fun consumePendingPkce(context: Context): PendingPkce? {
        val prefs = context.applicationContext.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
        val verifier = prefs.getString(KEY_PENDING_VERIFIER, null)?.takeIf { it.isNotBlank() } ?: return null
        val state = prefs.getString(KEY_PENDING_STATE, null)?.takeIf { it.isNotBlank() } ?: return null
        val clientId = prefs.getString(KEY_PENDING_CLIENT_ID, null)?.takeIf { it.isNotBlank() } ?: return null
        val redirectUri = prefs.getString(KEY_PENDING_REDIRECT_URI, null)?.takeIf { it.isNotBlank() } ?: return null
        prefs.edit()
            .remove(KEY_PENDING_VERIFIER)
            .remove(KEY_PENDING_STATE)
            .remove(KEY_PENDING_CLIENT_ID)
            .remove(KEY_PENDING_REDIRECT_URI)
            .apply()
        return PendingPkce(
            codeVerifier = verifier,
            state = state,
            clientId = clientId,
            redirectUri = redirectUri,
        )
    }

    @Synchronized
    fun saveWebTokens(
        context: Context,
        accessToken: String,
        refreshToken: String?,
        expiresInSec: Long,
        displayName: String? = null,
    ): Config {
        val current = ensureLoaded(context)
        val cleanAccess = accessToken.trim()
        val cleanRefresh = refreshToken?.trim()?.takeIf { it.isNotEmpty() } ?: current.refreshToken
        val expiresAt = System.currentTimeMillis() + (expiresInSec.coerceAtLeast(60L) * 1000L)
        val cleanName = displayName?.trim()?.takeIf { it.isNotEmpty() } ?: current.displayName
        val next = current.copy(
            authorizedOnce = true,
            accessToken = cleanAccess,
            refreshToken = cleanRefresh,
            tokenExpiresAtMs = expiresAt,
            displayName = cleanName,
        )
        context.applicationContext.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE).edit()
            .putBoolean(KEY_AUTHORIZED_ONCE, true)
            .putString(KEY_ACCESS_TOKEN, next.accessToken)
            .putString(KEY_REFRESH_TOKEN, next.refreshToken)
            .putLong(KEY_TOKEN_EXPIRES_AT_MS, next.tokenExpiresAtMs)
            .putString(KEY_DISPLAY_NAME, next.displayName)
            .apply()
        loaded = true
        _config.value = next
        return next
    }

    @Synchronized
    fun clearWebTokens(context: Context) {
        val current = ensureLoaded(context)
        val next = current.copy(
            accessToken = "",
            refreshToken = "",
            tokenExpiresAtMs = 0L,
            displayName = "",
        )
        context.applicationContext.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE).edit()
            .remove(KEY_ACCESS_TOKEN)
            .remove(KEY_REFRESH_TOKEN)
            .remove(KEY_TOKEN_EXPIRES_AT_MS)
            .remove(KEY_DISPLAY_NAME)
            .apply()
        loaded = true
        _config.value = next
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
