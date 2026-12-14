package com.carclock.auto.media

import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.content.pm.ApplicationInfo
import android.content.pm.PackageManager
import android.content.pm.ResolveInfo
import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.drawable.AdaptiveIconDrawable
import android.graphics.drawable.ColorDrawable
import android.graphics.drawable.Drawable
import android.os.Build
import androidx.compose.ui.graphics.ImageBitmap
import androidx.compose.ui.graphics.asImageBitmap
import com.carclock.auto.AppLog
import org.xmlpull.v1.XmlPullParser

/**
 * Discovers installed media apps using Android's Media Enumeration APIs
 * (`android.media.browse.MediaBrowserService` and `androidx.media3.session.MediaLibraryService`)
 * and merges them with any apps currently exposing active media controls (`MediaSessionManager`).
 *
 * Apps are never launched on the phone screen—they are browsed and controlled purely through
 * Android's MediaBrowser and MediaController APIs.
 */
object MediaAppDiscovery {

    const val ACTION_MEDIA_BROWSER = "android.media.browse.MediaBrowserService"
    const val ACTION_MEDIA3_LIBRARY = "androidx.media3.session.MediaLibraryService"
    private const val META_CAR_APPLICATION = "com.google.android.gms.car.application"
    private const val SPOTIFY_PACKAGE = "com.spotify.music"
    private const val ICON_SIZE_PX = 112

    data class MediaAppEntry(
        val packageName: String,
        val label: String,
        val browserService: ComponentName? = null,
        val isCarMedia: Boolean = false,
        val hasActiveSession: Boolean = false,
        val isPlaying: Boolean = false,
        val icon: ImageBitmap? = null,
    ) {
        val canBrowse: Boolean get() = browserService != null
    }

    /** Queries [PackageManager] for exported media browser / library services. */
    fun discoverBrowsableApps(context: Context): List<MediaAppEntry> {
        val pm = context.packageManager
        val servicesByPkg = LinkedHashMap<String, ResolveInfo>()

        // Prefer legacy MediaBrowserService action for maximum platform MediaBrowser compatibility,
        // and include Media3 MediaLibraryService apps too (Media3 bridges platform MediaBrowser).
        for (action in listOf(ACTION_MEDIA_BROWSER, ACTION_MEDIA3_LIBRARY)) {
            val resolved = queryServices(pm, Intent(action))
            for (ri in resolved) {
                val si = ri.serviceInfo ?: continue
                if (si.packageName == context.packageName || !si.exported) continue
                servicesByPkg.putIfAbsent(si.packageName, ri)
            }
        }

        val apps = ArrayList<MediaAppEntry>(servicesByPkg.size)
        for ((pkg, ri) in servicesByPkg) {
            val si = ri.serviceInfo ?: continue
            runCatching {
                val appInfo = getAppInfo(pm, pkg)
                val label = appInfo.loadLabel(pm).toString().trim().ifBlank { pkg }
                val carMedia = declaresCarMedia(pm, appInfo)
                val icon = runCatching { loadIconBitmap(appInfo.loadIcon(pm), pkg, ICON_SIZE_PX) }.getOrNull()
                apps += MediaAppEntry(
                    packageName = pkg,
                    label = label,
                    browserService = ComponentName(si.packageName, si.name),
                    isCarMedia = carMedia,
                    icon = icon,
                )
            }.onFailure { e ->
                AppLog.w("Skipping media service $pkg: ${e.message}")
            }
        }

        // Ensure Spotify always appears when installed, even on builds whose MediaBrowserService
        // isn't exported, since CarClock Auto browses Spotify via the official App Remote SDK.
        if (apps.none { SpotifyAppRemoteConfig.isSpotifyPackage(it.packageName) } &&
            SpotifyRemoteBridge.isSpotifyInstalled(context)
        ) {
            runCatching {
                val appInfo = getAppInfo(pm, SPOTIFY_PACKAGE)
                val label = appInfo.loadLabel(pm).toString().trim().ifBlank { "Spotify" }
                val icon = runCatching { loadIconBitmap(appInfo.loadIcon(pm), SPOTIFY_PACKAGE, ICON_SIZE_PX) }.getOrNull()
                apps += MediaAppEntry(
                    packageName = SPOTIFY_PACKAGE,
                    label = label,
                    browserService = null,
                    isCarMedia = true,
                    icon = icon,
                )
            }
        }

        return sortMediaApps(apps)
    }

    /** Loads app label and icon for a session-only media app (one without a MediaBrowserService). */
    fun loadAppEntryForPackage(
        context: Context,
        packageName: String,
        isPlaying: Boolean,
    ): MediaAppEntry {
        val pm = context.packageManager
        val appInfo = runCatching { getAppInfo(pm, packageName) }.getOrNull()
        val label = appInfo?.let { runCatching { it.loadLabel(pm).toString().trim() }.getOrNull() }
            ?.takeIf { it.isNotEmpty() }
            ?: packageName
        val icon = appInfo?.let {
            runCatching { loadIconBitmap(it.loadIcon(pm), packageName, ICON_SIZE_PX) }.getOrNull()
        }
        return MediaAppEntry(
            packageName = packageName,
            label = label,
            browserService = null,
            isCarMedia = false,
            hasActiveSession = true,
            isPlaying = isPlaying,
            icon = icon,
        )
    }

    /**
     * Pure helper: merges browsable media apps (`MediaBrowserService` / `MediaLibraryService`)
     * with currently active media sessions (`MediaSessionManager`), avoiding package duplicates
     * and prioritizing playing → active session → Android Auto car-media → alphabetical.
     */
    fun mergeMediaApps(
        browsableApps: List<MediaAppEntry>,
        activeSessionApps: List<MediaAppEntry>,
    ): List<MediaAppEntry> {
        val byPkg = LinkedHashMap<String, MediaAppEntry>()
        for (app in browsableApps) {
            byPkg[app.packageName] = app
        }
        for (session in activeSessionApps) {
            val existing = byPkg[session.packageName]
            byPkg[session.packageName] = if (existing != null) {
                existing.copy(
                    hasActiveSession = true,
                    isPlaying = existing.isPlaying || session.isPlaying,
                )
            } else {
                session.copy(hasActiveSession = true)
            }
        }
        return sortMediaApps(byPkg.values.toList())
    }

    fun sortMediaApps(apps: List<MediaAppEntry>): List<MediaAppEntry> =
        apps.sortedWith(
            compareByDescending<MediaAppEntry> { it.isPlaying }
                .thenByDescending { it.hasActiveSession }
                .thenByDescending { it.isCarMedia }
                .thenByDescending { it.canBrowse }
                .thenBy { it.label.lowercase() },
        )

    private fun declaresCarMedia(pm: PackageManager, appInfo: ApplicationInfo): Boolean {
        val resId = appInfo.metaData?.getInt(META_CAR_APPLICATION, 0)?.takeIf { it != 0 } ?: return false
        return runCatching {
            pm.getResourcesForApplication(appInfo).getXml(resId).use { xml ->
                var event = xml.eventType
                while (event != XmlPullParser.END_DOCUMENT) {
                    if (event == XmlPullParser.START_TAG &&
                        xml.name == "uses" &&
                        xml.getAttributeValue(null, "name") == "media"
                    ) {
                        return@use true
                    }
                    event = xml.next()
                }
                false
            }
        }.getOrDefault(false)
    }

    private fun queryServices(pm: PackageManager, intent: Intent): List<ResolveInfo> =
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            pm.queryIntentServices(intent, PackageManager.ResolveInfoFlags.of(0))
        } else {
            @Suppress("DEPRECATION")
            pm.queryIntentServices(intent, 0)
        }

    private fun getAppInfo(pm: PackageManager, packageName: String): ApplicationInfo =
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            pm.getApplicationInfo(
                packageName,
                PackageManager.ApplicationInfoFlags.of(PackageManager.GET_META_DATA.toLong()),
            )
        } else {
            @Suppress("DEPRECATION")
            pm.getApplicationInfo(packageName, PackageManager.GET_META_DATA)
        }

    private fun loadIconBitmap(drawable: Drawable, packageName: String, sizePx: Int): ImageBitmap {
        val normalized = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O &&
            packageName == SPOTIFY_PACKAGE &&
            drawable is AdaptiveIconDrawable
        ) {
            AdaptiveIconDrawable(ColorDrawable(Color.BLACK), drawable.foreground)
        } else {
            drawable
        }
        val bmp = Bitmap.createBitmap(sizePx, sizePx, Bitmap.Config.ARGB_8888)
        val canvas = Canvas(bmp)
        normalized.setBounds(0, 0, sizePx, sizePx)
        normalized.draw(canvas)
        return bmp.asImageBitmap()
    }
}
