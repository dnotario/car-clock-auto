package com.carclock.auto.launcher

import android.app.Activity
import android.app.ActivityOptions
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.drawable.Drawable
import android.os.Build
import android.provider.Settings
import android.view.Display
import androidx.compose.ui.graphics.ImageBitmap
import androidx.compose.ui.graphics.asImageBitmap
import com.carclock.auto.AppLog

/**
 * Discovers installed Android launcher apps and launches them on the phone's home (default) display.
 */
object AppLauncherRepository {

    data class LaunchableApp(
        val label: String,
        val packageName: String,
        val activityName: String,
        val icon: ImageBitmap? = null,
        val webAppUrl: String? = null,
    ) {
        val componentKey: String get() = "$packageName/$activityName"
    }

    sealed interface LaunchResult {
        data class Launched(
            val label: String,
            val needsOverlayPermissionHint: Boolean = false,
        ) : LaunchResult

        data class Failed(
            val label: String,
            val reason: String,
        ) : LaunchResult
    }

    private const val ICON_SIZE_PX = 96

    /** Queries all launchable apps visible to this package (excluding CarClock Auto itself). */
    fun loadLaunchableApps(context: Context): List<LaunchableApp> {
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

        val raw = activities.mapNotNull { info ->
            val ai = info.activityInfo ?: return@mapNotNull null
            val pkg = ai.packageName ?: return@mapNotNull null
            val cls = ai.name ?: return@mapNotNull null
            val label = runCatching { info.loadLabel(pm).toString() }.getOrNull()
                ?.trim()
                ?.takeIf { it.isNotEmpty() }
                ?: pkg
            val icon = runCatching { info.loadIcon(pm)?.toImageBitmap(ICON_SIZE_PX) }.getOrNull()
            val webAppUrl = WebAppStore.extractWebApkUrl(pm, pkg, ai.metaData, ai.applicationInfo?.metaData)
            LaunchableApp(
                label = label,
                packageName = pkg,
                activityName = cls,
                icon = icon,
                webAppUrl = webAppUrl,
            )
        }

        return normalizeApps(raw, excludePackage = context.packageName)
    }

    /** Filters out [excludePackage], deduplicates by component, and sorts alphabetically by label. */
    internal fun normalizeApps(
        apps: List<LaunchableApp>,
        excludePackage: String,
    ): List<LaunchableApp> = apps
        .asSequence()
        .filter { it.packageName != excludePackage }
        .distinctBy { it.componentKey }
        .sortedWith(
            compareBy<LaunchableApp, String>(String.CASE_INSENSITIVE_ORDER) { it.label }
                .thenBy { it.packageName },
        )
        .toList()

    /** Builds the launcher intent for [app] targeting a new task on the phone home display. */
    internal fun buildLaunchIntent(app: LaunchableApp): Intent =
        Intent(Intent.ACTION_MAIN).apply {
            addCategory(Intent.CATEGORY_LAUNCHER)
            component = ComponentName(app.packageName, app.activityName)
            addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_RESET_TASK_IF_NEEDED)
        }

    /**
     * Launches [app] onto Android's default (home) display ([Display.DEFAULT_DISPLAY]).
     *
     * When invoked from the car projection service while the phone is backgrounded on Android 10+,
     * granting "Display over other apps" (`SYSTEM_ALERT_WINDOW`) lets Android allow background
     * activity starts immediately.
     */
    fun launchOnHomeDisplay(context: Context, app: LaunchableApp): LaunchResult {
        val intent = buildLaunchIntent(app)
        val options = ActivityOptions.makeBasic().apply {
            setLaunchDisplayId(Display.DEFAULT_DISPLAY)
        }.toBundle()

        val fromBackgroundService = context !is Activity
        val needsOverlayHint = fromBackgroundService &&
            Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q &&
            !Settings.canDrawOverlays(context)

        return try {
            context.applicationContext.startActivity(intent, options)
            AppLog.i("Launched ${app.label} (${app.packageName}) on home display")
            LaunchResult.Launched(
                label = app.label,
                needsOverlayPermissionHint = needsOverlayHint,
            )
        } catch (e: Exception) {
            AppLog.w("Failed to launch ${app.label} (${app.packageName})", e)
            LaunchResult.Failed(
                label = app.label,
                reason = e.message ?: e.javaClass.simpleName,
            )
        }
    }

    private fun Drawable.toImageBitmap(sizePx: Int): ImageBitmap {
        val bmp = Bitmap.createBitmap(sizePx, sizePx, Bitmap.Config.ARGB_8888)
        val canvas = Canvas(bmp)
        setBounds(0, 0, sizePx, sizePx)
        draw(canvas)
        return bmp.asImageBitmap()
    }
}
