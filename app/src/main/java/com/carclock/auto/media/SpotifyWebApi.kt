package com.carclock.auto.media

import android.app.Activity
import android.content.Context
import android.content.Intent
import android.graphics.BitmapFactory
import android.net.Uri
import android.os.Handler
import android.os.Looper
import android.util.LruCache
import androidx.browser.customtabs.CustomTabsIntent
import androidx.compose.ui.graphics.ImageBitmap
import androidx.compose.ui.graphics.asImageBitmap
import com.carclock.auto.AppLog
import com.google.gson.JsonArray
import com.google.gson.JsonElement
import com.google.gson.JsonObject
import com.google.gson.JsonParser
import java.io.BufferedReader
import java.io.InputStreamReader
import java.net.HttpURLConnection
import java.net.URL
import java.net.URLDecoder
import java.net.URLEncoder
import java.security.MessageDigest
import java.security.SecureRandom
import java.util.Base64
import java.util.concurrent.Executors

/**
 * Browser-based Spotify OAuth 2.0 (Authorization Code + PKCE) and Spotify Web API client
 * compliant with Spotify's 2026 Personal tier endpoints.
 *
 * Why this exists alongside [SpotifyRemoteBridge]:
 * Spotify's native Android SSO (`com.spotify.sso.action.START_AUTH_FLOW`) frequently returns
 * opaque `AUTHENTICATION_SERVICE_UNKNOWN_ERROR` / `AUTHENTICATION_SERVICE_UNAVAILABLE` on modern
 * Android devices, and App Remote `showAuthView(true)` is blocked by Android 14+ background launch
 * limits. Direct browser PKCE login bypasses native SSO completely, displays Spotify's real web
 * error if any Dashboard setting is wrong, grants both `app-remote-control` and Web API library
 * scopes, and powers full library browsing & playback even if App Remote refuses to connect.
 */
object SpotifyWebApi {

    private const val ACCOUNTS_AUTHORIZE_URL = "https://accounts.spotify.com/authorize"
    private const val ACCOUNTS_TOKEN_URL = "https://accounts.spotify.com/api/token"
    private const val API_BASE = "https://api.spotify.com/v1"
    private const val CONNECT_TIMEOUT_MS = 12_000
    private const val READ_TIMEOUT_MS = 15_000

    /**
     * Requests `app-remote-control` (so App Remote can also connect silently when supported)
     * plus read/playback Web API scopes for full car library browsing and playback.
     */
    const val OAUTH_SCOPES =
        "app-remote-control playlist-read-private playlist-read-collaborative " +
            "user-library-read user-read-recently-played user-read-playback-state " +
            "user-modify-playback-state"

    const val NODE_ROOT = "web:root"
    const val NODE_PLAYLISTS = "web:playlists"
    const val NODE_LIKED = "web:liked"
    const val NODE_RECENT = "web:recent"
    const val NODE_ALBUMS = "web:albums"
    const val NODE_SHOWS = "web:shows"
    const val PREFIX_PLAYLIST = "web:playlist:"
    const val PREFIX_ALBUM = "web:album:"
    const val PREFIX_SHOW = "web:show:"

    data class CallbackParams(
        val code: String? = null,
        val state: String? = null,
        val error: String? = null,
        val errorDescription: String? = null,
    )

    data class AuthResult(
        val success: Boolean,
        val message: String,
        val displayName: String = "",
        val playlistCount: Int = 0,
    )

    data class WebBrowseItem(
        val id: String,
        val title: String,
        val subtitle: String,
        val isBrowsable: Boolean,
        val isPlayable: Boolean,
        val spotifyUri: String? = null,
        val contextUri: String? = null,
        val imageUrl: String? = null,
        val nextNodeId: String? = null,
    )

    data class SpotifyDevice(
        val id: String,
        val name: String,
        val type: String,
        val isActive: Boolean,
        val isRestricted: Boolean,
    )

    private data class HttpResponse(
        val code: Int,
        val body: String,
    )

    private val main = Handler(Looper.getMainLooper())
    private val ioExecutor = Executors.newFixedThreadPool(3)
    private val imageCache = LruCache<String, ImageBitmap>(64)
    private val random = SecureRandom()
    private val tokenLock = Any()

    // -------------------------------------------------------------------------
    // Pure PKCE & URL helpers (JVM unit-testable)
    // -------------------------------------------------------------------------

    fun generateCodeVerifier(): String {
        val bytes = ByteArray(64)
        random.nextBytes(bytes)
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes)
    }

    fun generateState(): String {
        val bytes = ByteArray(24)
        random.nextBytes(bytes)
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes)
    }

    /** RFC 7636 S256 PKCE code challenge: `BASE64URL-ENCODE(SHA256(ASCII(code_verifier)))`. */
    fun computeCodeChallenge(codeVerifier: String): String {
        val digest = MessageDigest.getInstance("SHA-256")
            .digest(codeVerifier.toByteArray(Charsets.US_ASCII))
        return Base64.getUrlEncoder().withoutPadding().encodeToString(digest)
    }

    fun buildAuthorizeUrl(
        clientId: String,
        redirectUri: String,
        codeChallenge: String,
        state: String,
        scopes: String = OAUTH_SCOPES,
    ): String {
        val params = listOf(
            "client_id" to SpotifyAppRemoteConfig.normalizeClientId(clientId),
            "response_type" to "code",
            "redirect_uri" to SpotifyAppRemoteConfig.normalizeRedirectUri(redirectUri),
            "code_challenge_method" to "S256",
            "code_challenge" to codeChallenge,
            "state" to state,
            "scope" to scopes,
            "show_dialog" to "true",
        )
        val query = params.joinToString("&") { (k, v) -> "${urlEncode(k)}=${urlEncode(v)}" }
        return "$ACCOUNTS_AUTHORIZE_URL?$query"
    }

    fun parseCallbackQuery(rawQuery: String?): CallbackParams {
        if (rawQuery.isNullOrBlank()) return CallbackParams()
        val map = LinkedHashMap<String, String>()
        for (pair in rawQuery.split('&')) {
            if (pair.isBlank()) continue
            val idx = pair.indexOf('=')
            val key = if (idx >= 0) pair.substring(0, idx) else pair
            val value = if (idx >= 0) pair.substring(idx + 1) else ""
            val decodedKey = runCatching { URLDecoder.decode(key, "UTF-8") }.getOrDefault(key)
            val decodedVal = runCatching { URLDecoder.decode(value, "UTF-8") }.getOrDefault(value)
            map[decodedKey] = decodedVal
        }
        return CallbackParams(
            code = map["code"]?.takeIf { it.isNotBlank() },
            state = map["state"]?.takeIf { it.isNotBlank() },
            error = map["error"]?.takeIf { it.isNotBlank() },
            errorDescription = map["error_description"]?.takeIf { it.isNotBlank() },
        )
    }

    fun isAuthCallbackUri(uri: Uri?, expectedRedirectUri: String = SpotifyAppRemoteConfig.DEFAULT_REDIRECT_URI): Boolean {
        if (uri == null) return false
        val scheme = uri.scheme?.lowercase().orEmpty()
        val host = uri.host?.lowercase().orEmpty()
        if (scheme == "carclockauto" && host == "spotify-callback") return true
        val expected = runCatching { Uri.parse(expectedRedirectUri) }.getOrNull() ?: return false
        return scheme.isNotEmpty() &&
            scheme == expected.scheme?.lowercase() &&
            host == expected.host?.lowercase()
    }

    /** Builds the JSON request body for `PUT /v1/me/player/play`. */
    fun buildPlayRequestBody(spotifyUri: String?, contextUri: String?): String {
        val obj = JsonObject()
        val cleanCtx = contextUri?.trim()?.takeIf { it.isNotEmpty() }
        val cleanUri = spotifyUri?.trim()?.takeIf { it.isNotEmpty() }
        when {
            cleanCtx != null && cleanUri != null && cleanUri != cleanCtx &&
                (cleanUri.startsWith("spotify:track:") || cleanUri.startsWith("spotify:episode:")) -> {
                obj.addProperty("context_uri", cleanCtx)
                val offset = JsonObject()
                offset.addProperty("uri", cleanUri)
                obj.add("offset", offset)
            }
            cleanCtx != null -> {
                obj.addProperty("context_uri", cleanCtx)
            }
            cleanUri != null && (cleanUri.startsWith("spotify:playlist:") ||
                cleanUri.startsWith("spotify:album:") ||
                cleanUri.startsWith("spotify:show:") ||
                cleanUri.startsWith("spotify:artist:")) -> {
                obj.addProperty("context_uri", cleanUri)
            }
            cleanUri != null -> {
                val arr = JsonArray()
                arr.add(cleanUri)
                obj.add("uris", arr)
            }
        }
        return obj.toString()
    }

    /** Picks the best Spotify Connect device for car playback: active device first, then Smartphone, then any non-restricted device. */
    fun pickPlaybackDevice(devices: List<SpotifyDevice>): SpotifyDevice? {
        val eligible = devices.filter { !it.isRestricted && it.id.isNotBlank() }
        return eligible.firstOrNull { it.isActive }
            ?: eligible.firstOrNull { it.type.equals("Smartphone", ignoreCase = true) }
            ?: eligible.firstOrNull()
    }

    // -------------------------------------------------------------------------
    // Browser PKCE Login Flow
    // -------------------------------------------------------------------------

    /**
     * Launches Spotify's web authorization page in Chrome Custom Tabs (with browser fallback).
     * Spotify redirects back to `carclockauto://spotify-callback`, handled directly by `MainActivity`.
     */
    fun launchBrowserLogin(
        activity: Activity,
        clientId: String,
        redirectUri: String,
    ): Result<Unit> = runCatching {
        val cleanClientId = SpotifyAppRemoteConfig.normalizeClientId(clientId)
        val cleanRedirectUri = SpotifyAppRemoteConfig.normalizeRedirectUri(redirectUri)
        require(SpotifyAppRemoteConfig.isValidClientId(cleanClientId)) {
            "Enter a valid Spotify Client ID first."
        }
        require(SpotifyAppRemoteConfig.isValidRedirectUri(cleanRedirectUri)) {
            "Enter a valid Redirect URI first."
        }

        val viewIntent = Intent(Intent.ACTION_VIEW, Uri.parse(cleanRedirectUri)).apply {
            setPackage(activity.packageName)
        }
        val handlesRedirect = activity.packageManager.queryIntentActivities(viewIntent, 0).isNotEmpty()
        require(handlesRedirect) {
            "Redirect URI must be '${SpotifyAppRemoteConfig.DEFAULT_REDIRECT_URI}' so CarClock Auto can receive the Spotify browser login callback."
        }

        val verifier = generateCodeVerifier()
        val challenge = computeCodeChallenge(verifier)
        val state = generateState()
        SpotifyAppRemoteConfig.savePendingPkce(
            activity,
            SpotifyAppRemoteConfig.PendingPkce(
                codeVerifier = verifier,
                state = state,
                clientId = cleanClientId,
                redirectUri = cleanRedirectUri,
            ),
        )

        val authUri = Uri.parse(buildAuthorizeUrl(cleanClientId, cleanRedirectUri, challenge, state))
        AppLog.i("Launching Spotify browser PKCE login (redirect=$cleanRedirectUri)")
        try {
            val customTabs = CustomTabsIntent.Builder()
                .setShowTitle(true)
                .build()
            customTabs.launchUrl(activity, authUri)
        } catch (e: Exception) {
            AppLog.w("Custom Tabs unavailable (${e.message}); falling back to system browser")
            activity.startActivity(Intent(Intent.ACTION_VIEW, authUri))
        }
    }

    /**
     * Completes a browser PKCE callback delivered to `MainActivity`, exchanges the authorization
     * code for access + refresh tokens, and verifies Spotify Web API library access.
     */
    fun handleAuthCallback(
        context: Context,
        callbackUri: Uri,
        onComplete: (AuthResult) -> Unit,
    ) {
        val appCtx = context.applicationContext
        val params = parseCallbackQuery(callbackUri.encodedQuery)
        if (params.error != null) {
            SpotifyAppRemoteConfig.consumePendingPkce(appCtx)
            val detail = listOfNotNull(params.error, params.errorDescription).joinToString(": ")
            AppLog.w("Spotify browser auth returned error: $detail")
            val msg = when (params.error) {
                "access_denied" -> "Spotify login was canceled or denied."
                else -> "Spotify login error: $detail"
            }
            main.post { onComplete(AuthResult(success = false, message = msg)) }
            return
        }

        val code = params.code
        if (code.isNullOrBlank()) {
            main.post {
                onComplete(AuthResult(success = false, message = "Spotify callback did not include an authorization code."))
            }
            return
        }

        val pending = SpotifyAppRemoteConfig.consumePendingPkce(appCtx)
        if (pending == null) {
            main.post {
                onComplete(AuthResult(success = false, message = "Spotify login session expired — tap 'Sign In with Spotify' to try again."))
            }
            return
        }

        if (params.state != pending.state) {
            AppLog.w("Spotify OAuth state mismatch")
            main.post {
                onComplete(AuthResult(success = false, message = "Spotify login verification failed (state mismatch) — please try again."))
            }
            return
        }

        ioExecutor.execute {
            try {
                AppLog.i("Exchanging Spotify PKCE authorization code for tokens")
                val form = mapOf(
                    "grant_type" to "authorization_code",
                    "client_id" to pending.clientId,
                    "code" to code,
                    "redirect_uri" to pending.redirectUri,
                    "code_verifier" to pending.codeVerifier,
                )
                val tokenResp = httpPostForm(ACCOUNTS_TOKEN_URL, form)
                if (tokenResp.code !in 200..299) {
                    val errMsg = extractSpotifyError(tokenResp.body) ?: "HTTP ${tokenResp.code}"
                    AppLog.w("Spotify token exchange failed (${tokenResp.code}): $errMsg")
                    main.post {
                        onComplete(AuthResult(success = false, message = "Spotify token exchange failed: $errMsg"))
                    }
                    return@execute
                }

                val json = JsonParser.parseString(tokenResp.body).asJsonObject
                val accessToken = json.str("access_token")
                val refreshToken = json.str("refresh_token").takeIf { it.isNotEmpty() }
                val expiresIn = json.longVal("expires_in", 3600L)
                if (accessToken.isEmpty()) {
                    main.post {
                        onComplete(AuthResult(success = false, message = "Spotify did not return an access token."))
                    }
                    return@execute
                }

                // Best-effort profile lookup for friendly status display
                val profileResp = runCatching { httpGet("$API_BASE/me", accessToken) }.getOrNull()
                val displayName = if (profileResp != null && profileResp.code in 200..299) {
                    runCatching {
                        val me = JsonParser.parseString(profileResp.body).asJsonObject
                        me.str("display_name").ifBlank { me.str("id") }
                    }.getOrDefault("")
                } else {
                    ""
                }

                SpotifyAppRemoteConfig.saveWebTokens(
                    context = appCtx,
                    accessToken = accessToken,
                    refreshToken = refreshToken,
                    expiresInSec = expiresIn,
                    displayName = displayName,
                )

                // Verify library access immediately so the user gets immediate confirmation
                val plResp = runCatching { httpGet("$API_BASE/me/playlists?limit=5", accessToken) }.getOrNull()
                if (plResp != null && plResp.code == 403) {
                    val errMsg = extractSpotifyError(plResp.body)
                        ?: "Your Spotify account is not allowed for this Developer Dashboard app (Personal/Development Mode requires Spotify Premium and your account added under User Management)."
                    AppLog.w("Spotify Web API returned 403 after login: $errMsg")
                    main.post {
                        onComplete(
                            AuthResult(
                                success = false,
                                message = "Signed in, but Spotify API returned 403 Forbidden: $errMsg",
                                displayName = displayName,
                            ),
                        )
                    }
                    return@execute
                }

                val playlistTotal = if (plResp != null && plResp.code in 200..299) {
                    runCatching {
                        JsonParser.parseString(plResp.body).asJsonObject.intVal("total", 0)
                    }.getOrDefault(0)
                } else {
                    0
                }

                val who = if (displayName.isNotBlank()) " as $displayName" else ""
                AppLog.i("Spotify Web API connected$who ($playlistTotal playlists)")
                main.post {
                    onComplete(
                        AuthResult(
                            success = true,
                            message = "Authorized & connected$who! Found $playlistTotal playlist(s) ready for the car screen.",
                            displayName = displayName,
                            playlistCount = playlistTotal,
                        ),
                    )
                }
            } catch (e: Exception) {
                AppLog.w("Spotify PKCE token exchange error: ${e.message}")
                main.post {
                    onComplete(AuthResult(success = false, message = "Spotify login error: ${e.message ?: "network error"}"))
                }
            }
        }
    }

    /** Verifies the saved Spotify Web API session and refreshes the access token if needed. */
    fun verifySession(
        context: Context,
        onComplete: (AuthResult) -> Unit,
    ) {
        val appCtx = context.applicationContext
        ioExecutor.execute {
            val tokenRes = ensureValidAccessToken(appCtx)
            val token = tokenRes.getOrNull()
            if (token == null) {
                val err = tokenRes.exceptionOrNull()?.message ?: "Sign in with Spotify first."
                main.post { onComplete(AuthResult(success = false, message = err)) }
                return@execute
            }
            try {
                val resp = httpGet("$API_BASE/me/playlists?limit=5", token)
                if (resp.code == 401) {
                    val refreshed = refreshAccessToken(appCtx).getOrNull()
                    if (refreshed != null) {
                        val retry = httpGet("$API_BASE/me/playlists?limit=5", refreshed)
                        if (retry.code in 200..299) {
                            val total = runCatching {
                                JsonParser.parseString(retry.body).asJsonObject.intVal("total", 0)
                            }.getOrDefault(0)
                            val name = SpotifyAppRemoteConfig.ensureLoaded(appCtx).displayName
                            val who = if (name.isNotBlank()) " ($name)" else ""
                            main.post {
                                onComplete(
                                    AuthResult(
                                        success = true,
                                        message = "Authorized & connected$who! Found $total playlist(s) ready for the car screen.",
                                        displayName = name,
                                        playlistCount = total,
                                    ),
                                )
                            }
                            return@execute
                        }
                    }
                    main.post {
                        onComplete(AuthResult(success = false, message = "Spotify session expired — tap 'Sign In with Spotify' again."))
                    }
                    return@execute
                }
                if (resp.code !in 200..299) {
                    val err = extractSpotifyError(resp.body) ?: "HTTP ${resp.code}"
                    main.post { onComplete(AuthResult(success = false, message = "Spotify Web API error: $err")) }
                    return@execute
                }
                val total = runCatching {
                    JsonParser.parseString(resp.body).asJsonObject.intVal("total", 0)
                }.getOrDefault(0)
                val name = SpotifyAppRemoteConfig.ensureLoaded(appCtx).displayName
                val who = if (name.isNotBlank()) " ($name)" else ""
                main.post {
                    onComplete(
                        AuthResult(
                            success = true,
                            message = "Authorized & connected$who! Found $total playlist(s) ready for the car screen.",
                            displayName = name,
                            playlistCount = total,
                        ),
                    )
                }
            } catch (e: Exception) {
                main.post {
                    onComplete(AuthResult(success = false, message = "Spotify Web API error: ${e.message ?: "network error"}"))
                }
            }
        }
    }

    /** Returns a fresh access token, silently refreshing via PKCE refresh_token if expired. */
    fun ensureValidAccessToken(context: Context): Result<String> {
        val appCtx = context.applicationContext
        val cfg = SpotifyAppRemoteConfig.ensureLoaded(appCtx)
        if (!cfg.isConfigured) {
            return Result.failure(IllegalStateException("Add your Spotify Client ID in CarClock Auto on your phone."))
        }
        if (cfg.isAccessTokenFresh()) {
            return Result.success(cfg.accessToken)
        }
        if (cfg.refreshToken.isNotEmpty()) {
            return refreshAccessToken(appCtx)
        }
        if (cfg.accessToken.isNotEmpty()) {
            return Result.success(cfg.accessToken)
        }
        return Result.failure(
            IllegalStateException("Tap 'Sign In with Spotify' in CarClock Auto on your phone to browse your library."),
        )
    }

    private fun refreshAccessToken(context: Context): Result<String> = synchronized(tokenLock) {
        val appCtx = context.applicationContext
        val cfg = SpotifyAppRemoteConfig.ensureLoaded(appCtx)
        if (cfg.isAccessTokenFresh()) return Result.success(cfg.accessToken)
        if (cfg.refreshToken.isEmpty()) {
            return Result.failure(IllegalStateException("Spotify session expired — sign in again on your phone."))
        }
        runCatching {
            val resp = httpPostForm(
                ACCOUNTS_TOKEN_URL,
                mapOf(
                    "grant_type" to "refresh_token",
                    "refresh_token" to cfg.refreshToken,
                    "client_id" to cfg.clientId,
                ),
            )
            if (resp.code !in 200..299) {
                val err = extractSpotifyError(resp.body) ?: "HTTP ${resp.code}"
                if (resp.code == 400 && resp.body.contains("invalid_grant", ignoreCase = true)) {
                    SpotifyAppRemoteConfig.clearWebTokens(appCtx)
                }
                throw IllegalStateException("Spotify token refresh failed ($err) — sign in again on your phone.")
            }
            val json = JsonParser.parseString(resp.body).asJsonObject
            val newAccess = json.str("access_token")
            val newRefresh = json.str("refresh_token").takeIf { it.isNotEmpty() }
            val expiresIn = json.longVal("expires_in", 3600L)
            require(newAccess.isNotEmpty()) { "Spotify refresh response missing access_token" }
            SpotifyAppRemoteConfig.saveWebTokens(appCtx, newAccess, newRefresh, expiresIn)
            AppLog.i("Refreshed Spotify Web API access token")
            newAccess
        }
    }

    // -------------------------------------------------------------------------
    // Library Browsing (2026 Personal Tier Web API)
    // -------------------------------------------------------------------------

    fun rootFolders(): List<WebBrowseItem> = listOf(
        WebBrowseItem(
            id = NODE_PLAYLISTS,
            title = "Your Playlists",
            subtitle = "Playlists in your Spotify library",
            isBrowsable = true,
            isPlayable = false,
            nextNodeId = NODE_PLAYLISTS,
        ),
        WebBrowseItem(
            id = NODE_LIKED,
            title = "Liked Songs",
            subtitle = "Your saved tracks",
            isBrowsable = true,
            isPlayable = false,
            nextNodeId = NODE_LIKED,
        ),
        WebBrowseItem(
            id = NODE_RECENT,
            title = "Recently Played",
            subtitle = "Tracks you played recently",
            isBrowsable = true,
            isPlayable = false,
            nextNodeId = NODE_RECENT,
        ),
        WebBrowseItem(
            id = NODE_ALBUMS,
            title = "Saved Albums",
            subtitle = "Albums in your library",
            isBrowsable = true,
            isPlayable = false,
            nextNodeId = NODE_ALBUMS,
        ),
        WebBrowseItem(
            id = NODE_SHOWS,
            title = "Podcasts",
            subtitle = "Saved podcast shows",
            isBrowsable = true,
            isPlayable = false,
            nextNodeId = NODE_SHOWS,
        ),
    )

    fun loadNode(
        context: Context,
        nodeId: String,
        onLoaded: (List<WebBrowseItem>) -> Unit,
        onError: (String) -> Unit,
    ) {
        if (nodeId == NODE_ROOT) {
            main.post { onLoaded(rootFolders()) }
            return
        }
        val appCtx = context.applicationContext
        ioExecutor.execute {
            try {
                val items = when {
                    nodeId == NODE_PLAYLISTS -> {
                        val resp = apiGet(appCtx, "/me/playlists?limit=50")
                        parsePlaylistsJson(resp.body)
                    }
                    nodeId == NODE_LIKED -> {
                        val resp = apiGet(appCtx, "/me/tracks?limit=50")
                        parseSavedTracksJson(resp.body)
                    }
                    nodeId == NODE_RECENT -> {
                        val resp = apiGet(appCtx, "/me/player/recently-played?limit=50")
                        parseRecentlyPlayedJson(resp.body)
                    }
                    nodeId == NODE_ALBUMS -> {
                        val resp = apiGet(appCtx, "/me/albums?limit=50")
                        parseSavedAlbumsJson(resp.body)
                    }
                    nodeId == NODE_SHOWS -> {
                        val resp = apiGet(appCtx, "/me/shows?limit=50")
                        parseSavedShowsJson(resp.body)
                    }
                    nodeId.startsWith(PREFIX_PLAYLIST) -> {
                        val playlistId = nodeId.removePrefix(PREFIX_PLAYLIST)
                        val resp = apiGetAllowNotFound(
                            appCtx,
                            "/playlists/${urlEncode(playlistId)}/items?limit=50&additional_types=track,episode",
                        )
                        if (resp.code == 404) {
                            // Spotify Personal tier returns 404 for Spotify-owned editorial playlist items;
                            // still allow one-tap playback of the playlist itself!
                            listOf(
                                WebBrowseItem(
                                    id = "play-$playlistId",
                                    title = "Play Playlist",
                                    subtitle = "Tap to start playing this Spotify playlist",
                                    isBrowsable = false,
                                    isPlayable = true,
                                    spotifyUri = "spotify:playlist:$playlistId",
                                    contextUri = "spotify:playlist:$playlistId",
                                ),
                            )
                        } else {
                            parsePlaylistItemsJson(resp.body, playlistId)
                        }
                    }
                    nodeId.startsWith(PREFIX_ALBUM) -> {
                        val albumId = nodeId.removePrefix(PREFIX_ALBUM)
                        val resp = apiGet(appCtx, "/albums/${urlEncode(albumId)}/tracks?limit=50")
                        parseAlbumTracksJson(resp.body, albumId)
                    }
                    nodeId.startsWith(PREFIX_SHOW) -> {
                        val showId = nodeId.removePrefix(PREFIX_SHOW)
                        val resp = apiGet(appCtx, "/shows/${urlEncode(showId)}/episodes?limit=50")
                        parseShowEpisodesJson(resp.body, showId)
                    }
                    else -> emptyList()
                }
                main.post { onLoaded(items) }
            } catch (e: Exception) {
                val msg = e.message ?: "Could not load Spotify items"
                AppLog.w("Spotify Web API loadNode($nodeId) failed: $msg")
                main.post { onError(msg) }
            }
        }
    }

    // -------------------------------------------------------------------------
    // Playback & Transport via Web API (with App Remote + URI wake fallback)
    // -------------------------------------------------------------------------

    fun playItem(
        context: Context,
        item: WebBrowseItem,
        onResult: (Boolean, String?) -> Unit,
    ) {
        val appCtx = context.applicationContext
        val uri = item.spotifyUri ?: item.contextUri
        if (uri.isNullOrBlank()) {
            main.post { onResult(false, "No playable Spotify URI for ${item.title}") }
            return
        }

        // Tier 1: Prefer App Remote if already connected (instant local playback)
        if (SpotifyRemoteBridge.isConnected()) {
            if (SpotifyRemoteBridge.playUri(uri)) {
                main.post { onResult(true, null) }
                return
            }
        }

        // Tier 2: Spotify Web API Connect playback (`PUT /v1/me/player/play`)
        ioExecutor.execute {
            try {
                val body = buildPlayRequestBody(item.spotifyUri, item.contextUri)
                var resp = apiRequest(appCtx, "PUT", "/me/player/play", body)
                if (resp.code in 200..299) {
                    AppLog.i("Spotify Web API started playback: ${item.title} ($uri)")
                    main.post { onResult(true, null) }
                    return@execute
                }

                if (resp.code == 404) {
                    // No active Connect device selected — look up available devices and target phone/first device
                    val devResp = runCatching { apiGet(appCtx, "/me/player/devices") }.getOrNull()
                    val device = devResp?.takeIf { it.code in 200..299 }
                        ?.let { pickPlaybackDevice(parseDevicesJson(it.body)) }
                    if (device != null) {
                        AppLog.i("Targeting Spotify Connect device '${device.name}' (${device.type})")
                        resp = apiRequest(
                            appCtx,
                            "PUT",
                            "/me/player/play?device_id=${urlEncode(device.id)}",
                            body,
                        )
                        if (resp.code in 200..299) {
                            main.post { onResult(true, null) }
                            return@execute
                        }
                    }

                    // Tier 3: Spotify app on phone is asleep / not registered with Connect yet — launch spotify: URI
                    if (launchSpotifyUriFallback(appCtx, uri)) {
                        AppLog.i("Woke Spotify app via URI fallback for '${item.title}'")
                        main.post { onResult(true, "Opening ${item.title} in Spotify…") }
                        return@execute
                    }
                    main.post {
                        onResult(false, "Open Spotify once on your phone so it becomes an active playback device.")
                    }
                    return@execute
                }

                if (resp.code == 403 && resp.body.contains("PREMIUM_REQUIRED", ignoreCase = true)) {
                    if (launchSpotifyUriFallback(appCtx, uri)) {
                        main.post { onResult(true, "Opened ${item.title} in Spotify") }
                    } else {
                        main.post { onResult(false, "Spotify Premium is required for remote playback control.") }
                    }
                    return@execute
                }

                val err = extractSpotifyError(resp.body) ?: "HTTP ${resp.code}"
                AppLog.w("Spotify Web API play failed (${resp.code}): $err")
                main.post { onResult(false, "Spotify play failed: $err") }
            } catch (e: Exception) {
                AppLog.w("Spotify Web API play error: ${e.message}")
                main.post { onResult(false, "Spotify play error: ${e.message ?: "network error"}") }
            }
        }
    }

    fun sendTransportCommand(context: Context, method: String, path: String) {
        val appCtx = context.applicationContext
        ioExecutor.execute {
            runCatching { apiRequest(appCtx, method, path, "") }
                .onFailure { AppLog.w("Spotify Web API $path failed: ${it.message}") }
        }
    }

    private fun launchSpotifyUriFallback(context: Context, spotifyUri: String): Boolean = runCatching {
        val intent = Intent(Intent.ACTION_VIEW, Uri.parse(spotifyUri)).apply {
            setPackage(SpotifyAppRemoteConfig.SPOTIFY_PACKAGE)
            addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            putExtra(Intent.EXTRA_REFERRER, Uri.parse("android-app://${context.packageName}"))
        }
        context.startActivity(intent)
        true
    }.getOrDefault(false)

    // -------------------------------------------------------------------------
    // Artwork Loader with LRU Cache
    // -------------------------------------------------------------------------

    fun getCachedArtwork(imageUrl: String?): ImageBitmap? =
        imageUrl?.takeIf { it.isNotBlank() }?.let { imageCache.get(it) }

    fun loadArtwork(imageUrl: String?, onLoaded: (ImageBitmap?) -> Unit) {
        if (imageUrl.isNullOrBlank()) {
            main.post { onLoaded(null) }
            return
        }
        imageCache.get(imageUrl)?.let { cached ->
            main.post { onLoaded(cached) }
            return
        }
        ioExecutor.execute {
            val bmp = runCatching {
                val conn = (URL(imageUrl).openConnection() as HttpURLConnection).apply {
                    connectTimeout = 8_000
                    readTimeout = 10_000
                    instanceFollowRedirects = true
                }
                try {
                    if (conn.responseCode in 200..299) {
                        conn.inputStream.use { stream ->
                            BitmapFactory.decodeStream(stream)?.asImageBitmap()
                        }
                    } else {
                        null
                    }
                } finally {
                    conn.disconnect()
                }
            }.getOrNull()
            if (bmp != null) {
                imageCache.put(imageUrl, bmp)
            }
            main.post { onLoaded(bmp) }
        }
    }

    // -------------------------------------------------------------------------
    // Pure JSON Parsers (JVM unit-testable, 2026 Personal Tier compatible)
    // -------------------------------------------------------------------------

    fun parsePlaylistsJson(rawJson: String): List<WebBrowseItem> {
        val root = JsonParser.parseString(rawJson).asJsonObject
        val items = root.arr("items") ?: return emptyList()
        val result = ArrayList<WebBrowseItem>(items.size())
        for (el in items) {
            val obj = el.asObj() ?: continue
            val id = obj.str("id")
            val name = obj.str("name").ifBlank { continue }
            val uri = obj.str("uri").ifBlank { if (id.isNotEmpty()) "spotify:playlist:$id" else "" }
            val owner = obj.obj("owner")?.str("display_name").orEmpty()
            // Spotify 2026 Personal tier uses `items.total` (previously `tracks.total`)
            val total = obj.obj("items")?.intVal("total", -1)
                ?.takeIf { it >= 0 }
                ?: obj.obj("tracks")?.intVal("total", -1)
                ?: -1
            val subtitle = listOfNotNull(
                owner.takeIf { it.isNotBlank() },
                total.takeIf { it >= 0 }?.let { "$it items" },
            ).joinToString(" • ")
            result += WebBrowseItem(
                id = if (id.isNotEmpty()) "$PREFIX_PLAYLIST$id" else uri,
                title = name,
                subtitle = subtitle,
                isBrowsable = id.isNotEmpty(),
                isPlayable = uri.isNotEmpty(),
                spotifyUri = uri.takeIf { it.isNotEmpty() },
                contextUri = uri.takeIf { it.isNotEmpty() },
                imageUrl = pickBestImageUrl(obj.arr("images")),
                nextNodeId = if (id.isNotEmpty()) "$PREFIX_PLAYLIST$id" else null,
            )
        }
        return result
    }

    fun parsePlaylistItemsJson(rawJson: String, playlistId: String): List<WebBrowseItem> {
        val root = JsonParser.parseString(rawJson).asJsonObject
        val items = root.arr("items") ?: return emptyList()
        val contextUri = "spotify:playlist:$playlistId"
        val result = ArrayList<WebBrowseItem>(items.size() + 1)
        // Convenience top row to play the entire playlist immediately
        result += WebBrowseItem(
            id = "play-all-$playlistId",
            title = "Play All",
            subtitle = "Start playing this playlist",
            isBrowsable = false,
            isPlayable = true,
            spotifyUri = contextUri,
            contextUri = contextUri,
        )
        for ((index, el) in items.withIndex()) {
            val wrapper = el.asObj() ?: continue
            // 2026 Personal tier uses `item`; fallback to deprecated `track`
            val media = wrapper.obj("item") ?: wrapper.obj("track") ?: continue
            val mapped = parseTrackOrEpisode(media, contextUri = contextUri, fallbackId = "pl-$playlistId-$index")
            if (mapped != null) result += mapped
        }
        return result
    }

    fun parseSavedTracksJson(rawJson: String): List<WebBrowseItem> {
        val root = JsonParser.parseString(rawJson).asJsonObject
        val items = root.arr("items") ?: return emptyList()
        val result = ArrayList<WebBrowseItem>(items.size())
        for ((index, el) in items.withIndex()) {
            val track = el.asObj()?.obj("track") ?: continue
            val mapped = parseTrackOrEpisode(track, contextUri = null, fallbackId = "liked-$index")
            if (mapped != null) result += mapped
        }
        return result
    }

    fun parseRecentlyPlayedJson(rawJson: String): List<WebBrowseItem> {
        val root = JsonParser.parseString(rawJson).asJsonObject
        val items = root.arr("items") ?: return emptyList()
        val seenUris = HashSet<String>()
        val result = ArrayList<WebBrowseItem>(items.size())
        for ((index, el) in items.withIndex()) {
            val track = el.asObj()?.obj("track") ?: continue
            val mapped = parseTrackOrEpisode(track, contextUri = null, fallbackId = "recent-$index") ?: continue
            val key = mapped.spotifyUri ?: mapped.id
            if (seenUris.add(key)) {
                result += mapped
            }
        }
        return result
    }

    fun parseSavedAlbumsJson(rawJson: String): List<WebBrowseItem> {
        val root = JsonParser.parseString(rawJson).asJsonObject
        val items = root.arr("items") ?: return emptyList()
        val result = ArrayList<WebBrowseItem>(items.size())
        for (el in items) {
            val album = el.asObj()?.obj("album") ?: continue
            val id = album.str("id")
            val name = album.str("name").ifBlank { continue }
            val uri = album.str("uri").ifBlank { if (id.isNotEmpty()) "spotify:album:$id" else "" }
            val artists = joinArtists(album.arr("artists"))
            result += WebBrowseItem(
                id = if (id.isNotEmpty()) "$PREFIX_ALBUM$id" else uri,
                title = name,
                subtitle = artists,
                isBrowsable = id.isNotEmpty(),
                isPlayable = uri.isNotEmpty(),
                spotifyUri = uri.takeIf { it.isNotEmpty() },
                contextUri = uri.takeIf { it.isNotEmpty() },
                imageUrl = pickBestImageUrl(album.arr("images")),
                nextNodeId = if (id.isNotEmpty()) "$PREFIX_ALBUM$id" else null,
            )
        }
        return result
    }

    fun parseAlbumTracksJson(rawJson: String, albumId: String): List<WebBrowseItem> {
        val root = JsonParser.parseString(rawJson).asJsonObject
        val items = root.arr("items") ?: return emptyList()
        val contextUri = "spotify:album:$albumId"
        val result = ArrayList<WebBrowseItem>(items.size() + 1)
        result += WebBrowseItem(
            id = "play-all-album-$albumId",
            title = "Play Album",
            subtitle = "Start from Track 1",
            isBrowsable = false,
            isPlayable = true,
            spotifyUri = contextUri,
            contextUri = contextUri,
        )
        for ((index, el) in items.withIndex()) {
            val track = el.asObj() ?: continue
            val mapped = parseTrackOrEpisode(track, contextUri = contextUri, fallbackId = "alb-$albumId-$index")
            if (mapped != null) result += mapped
        }
        return result
    }

    fun parseSavedShowsJson(rawJson: String): List<WebBrowseItem> {
        val root = JsonParser.parseString(rawJson).asJsonObject
        val items = root.arr("items") ?: return emptyList()
        val result = ArrayList<WebBrowseItem>(items.size())
        for (el in items) {
            val show = el.asObj()?.obj("show") ?: continue
            val id = show.str("id")
            val name = show.str("name").ifBlank { continue }
            val uri = show.str("uri").ifBlank { if (id.isNotEmpty()) "spotify:show:$id" else "" }
            val publisher = show.str("publisher")
            result += WebBrowseItem(
                id = if (id.isNotEmpty()) "$PREFIX_SHOW$id" else uri,
                title = name,
                subtitle = publisher,
                isBrowsable = id.isNotEmpty(),
                isPlayable = uri.isNotEmpty(),
                spotifyUri = uri.takeIf { it.isNotEmpty() },
                contextUri = uri.takeIf { it.isNotEmpty() },
                imageUrl = pickBestImageUrl(show.arr("images")),
                nextNodeId = if (id.isNotEmpty()) "$PREFIX_SHOW$id" else null,
            )
        }
        return result
    }

    fun parseShowEpisodesJson(rawJson: String, showId: String): List<WebBrowseItem> {
        val root = JsonParser.parseString(rawJson).asJsonObject
        val items = root.arr("items") ?: return emptyList()
        val contextUri = "spotify:show:$showId"
        val result = ArrayList<WebBrowseItem>(items.size())
        for ((index, el) in items.withIndex()) {
            val ep = el.asObj() ?: continue
            val mapped = parseTrackOrEpisode(ep, contextUri = contextUri, fallbackId = "ep-$showId-$index")
            if (mapped != null) result += mapped
        }
        return result
    }

    fun parseDevicesJson(rawJson: String): List<SpotifyDevice> {
        val root = JsonParser.parseString(rawJson).asJsonObject
        val devices = root.arr("devices") ?: return emptyList()
        val result = ArrayList<SpotifyDevice>(devices.size())
        for (el in devices) {
            val obj = el.asObj() ?: continue
            val id = obj.str("id")
            if (id.isEmpty()) continue
            result += SpotifyDevice(
                id = id,
                name = obj.str("name"),
                type = obj.str("type"),
                isActive = obj.boolVal("is_active"),
                isRestricted = obj.boolVal("is_restricted"),
            )
        }
        return result
    }

    private fun parseTrackOrEpisode(
        obj: JsonObject,
        contextUri: String?,
        fallbackId: String,
    ): WebBrowseItem? {
        val name = obj.str("name").ifBlank { return null }
        val uri = obj.str("uri").ifBlank { return null }
        if (uri.startsWith("spotify:local:")) return null
        val type = obj.str("type")
        val id = obj.str("id").ifBlank { fallbackId }
        val subtitle: String
        val imageUrl: String?
        if (type == "episode") {
            val showName = obj.obj("show")?.str("name").orEmpty()
            val releaseDate = obj.str("release_date")
            subtitle = listOfNotNull(
                showName.takeIf { it.isNotBlank() },
                releaseDate.takeIf { it.isNotBlank() },
            ).joinToString(" • ")
            imageUrl = pickBestImageUrl(obj.arr("images"))
                ?: pickBestImageUrl(obj.obj("show")?.arr("images"))
        } else {
            val artists = joinArtists(obj.arr("artists"))
            val albumName = obj.obj("album")?.str("name").orEmpty()
            subtitle = listOfNotNull(
                artists.takeIf { it.isNotBlank() },
                albumName.takeIf { it.isNotBlank() },
            ).joinToString(" • ")
            imageUrl = pickBestImageUrl(obj.obj("album")?.arr("images"))
                ?: pickBestImageUrl(obj.arr("images"))
        }
        return WebBrowseItem(
            id = id,
            title = name,
            subtitle = subtitle,
            isBrowsable = false,
            isPlayable = true,
            spotifyUri = uri,
            contextUri = contextUri,
            imageUrl = imageUrl,
        )
    }

    private fun joinArtists(arr: JsonArray?): String {
        if (arr == null) return ""
        val names = ArrayList<String>(arr.size())
        for (el in arr) {
            val name = el.asObj()?.str("name").orEmpty()
            if (name.isNotBlank()) names += name
        }
        return names.joinToString(", ")
    }

    private fun pickBestImageUrl(images: JsonArray?): String? {
        if (images == null || images.size() == 0) return null
        // Spotify returns images widest-first; prefer a medium thumbnail (~200-400px) when available.
        var fallback: String? = null
        var medium: String? = null
        for (el in images) {
            val obj = el.asObj() ?: continue
            val url = obj.str("url").takeIf { it.isNotBlank() } ?: continue
            if (fallback == null) fallback = url
            val w = obj.intVal("width", 0)
            if (w in 120..400) {
                medium = url
            }
        }
        return medium ?: fallback
    }

    // -------------------------------------------------------------------------
    // HTTP transport helpers
    // -------------------------------------------------------------------------

    private fun apiGet(context: Context, pathAndQuery: String): HttpResponse {
        val resp = apiGetAllowNotFound(context, pathAndQuery)
        if (resp.code !in 200..299) {
            val err = extractSpotifyError(resp.body) ?: "HTTP ${resp.code}"
            throw IllegalStateException("Spotify API error: $err")
        }
        return resp
    }

    private fun apiGetAllowNotFound(context: Context, pathAndQuery: String): HttpResponse {
        val resp = apiRequest(context, "GET", pathAndQuery, null)
        if (resp.code == 404 || resp.code in 200..299) return resp
        val err = extractSpotifyError(resp.body) ?: "HTTP ${resp.code}"
        throw IllegalStateException("Spotify API error: $err")
    }

    private fun apiRequest(
        context: Context,
        method: String,
        pathAndQuery: String,
        jsonBody: String?,
    ): HttpResponse {
        val token = ensureValidAccessToken(context).getOrThrow()
        var resp = executeApiCall(method, "$API_BASE$pathAndQuery", token, jsonBody)
        if (resp.code == 401) {
            val refreshed = refreshAccessToken(context).getOrNull()
            if (refreshed != null) {
                resp = executeApiCall(method, "$API_BASE$pathAndQuery", refreshed, jsonBody)
            }
        }
        return resp
    }

    private fun executeApiCall(
        method: String,
        urlStr: String,
        accessToken: String,
        jsonBody: String?,
    ): HttpResponse {
        val conn = (URL(urlStr).openConnection() as HttpURLConnection).apply {
            requestMethod = method
            connectTimeout = CONNECT_TIMEOUT_MS
            readTimeout = READ_TIMEOUT_MS
            setRequestProperty("Authorization", "Bearer $accessToken")
            setRequestProperty("Accept", "application/json")
            if (jsonBody != null && method != "GET") {
                doOutput = true
                setRequestProperty("Content-Type", "application/json; charset=UTF-8")
            }
        }
        return try {
            if (jsonBody != null && method != "GET") {
                conn.outputStream.use { it.write(jsonBody.toByteArray(Charsets.UTF_8)) }
            }
            val code = conn.responseCode
            val stream = if (code in 200..299) conn.inputStream else conn.errorStream
            val body = stream?.use { BufferedReader(InputStreamReader(it, Charsets.UTF_8)).readText() }.orEmpty()
            HttpResponse(code, body)
        } finally {
            conn.disconnect()
        }
    }

    private fun httpGet(urlStr: String, accessToken: String): HttpResponse =
        executeApiCall("GET", urlStr, accessToken, null)

    private fun httpPostForm(urlStr: String, form: Map<String, String>): HttpResponse {
        val encoded = form.entries.joinToString("&") { (k, v) -> "${urlEncode(k)}=${urlEncode(v)}" }
        val conn = (URL(urlStr).openConnection() as HttpURLConnection).apply {
            requestMethod = "POST"
            connectTimeout = CONNECT_TIMEOUT_MS
            readTimeout = READ_TIMEOUT_MS
            doOutput = true
            setRequestProperty("Content-Type", "application/x-www-form-urlencoded")
            setRequestProperty("Accept", "application/json")
        }
        return try {
            conn.outputStream.use { it.write(encoded.toByteArray(Charsets.UTF_8)) }
            val code = conn.responseCode
            val stream = if (code in 200..299) conn.inputStream else conn.errorStream
            val body = stream?.use { BufferedReader(InputStreamReader(it, Charsets.UTF_8)).readText() }.orEmpty()
            HttpResponse(code, body)
        } finally {
            conn.disconnect()
        }
    }

    private fun extractSpotifyError(rawBody: String): String? = runCatching {
        val trimmed = rawBody.trim()
        if (trimmed.isEmpty()) return null
        val root = JsonParser.parseString(trimmed).asJsonObject
        val errEl = root.get("error")
        when {
            errEl != null && errEl.isJsonObject -> {
                errEl.asJsonObject.str("message").takeIf { it.isNotBlank() }
            }
            errEl != null && errEl.isJsonPrimitive -> {
                val e = errEl.asString
                val desc = root.str("error_description")
                listOf(e, desc).filter { it.isNotBlank() }.joinToString(": ").takeIf { it.isNotBlank() }
            }
            else -> null
        }
    }.getOrNull()

    private fun urlEncode(value: String): String = URLEncoder.encode(value, "UTF-8")

    private fun JsonElement?.asObj(): JsonObject? =
        if (this != null && isJsonObject) asJsonObject else null

    private fun JsonObject.obj(key: String): JsonObject? = get(key).asObj()

    private fun JsonObject.arr(key: String): JsonArray? =
        get(key)?.takeIf { it.isJsonArray }?.asJsonArray

    private fun JsonObject.str(key: String): String =
        get(key)?.takeIf { it.isJsonPrimitive }?.asString?.trim().orEmpty()

    private fun JsonObject.intVal(key: String, default: Int): Int =
        runCatching { get(key)?.takeIf { it.isJsonPrimitive }?.asInt ?: default }.getOrDefault(default)

    private fun JsonObject.longVal(key: String, default: Long): Long =
        runCatching { get(key)?.takeIf { it.isJsonPrimitive }?.asLong ?: default }.getOrDefault(default)

    private fun JsonObject.boolVal(key: String): Boolean =
        runCatching { get(key)?.takeIf { it.isJsonPrimitive }?.asBoolean ?: false }.getOrDefault(false)
}
