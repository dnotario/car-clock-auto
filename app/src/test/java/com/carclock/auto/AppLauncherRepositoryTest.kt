package com.carclock.auto

import android.content.Intent
import com.carclock.auto.launcher.AppLauncherRepository
import com.carclock.auto.launcher.AppLauncherRepository.LaunchableApp
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNotEquals
import org.junit.Test

/**
 * Unit tests for [AppLauncherRepository]'s normalization (filtering, deduplication, sorting)
 * and launcher intent construction.
 */
class AppLauncherRepositoryTest {

    @Test
    fun filtersSelfDeduplicatesAndSortsCaseInsensitively() {
        val raw = listOf(
            LaunchableApp("YouTube", "com.google.android.youtube", ".HomeActivity"),
            LaunchableApp("CarClock Auto", "com.carclock.auto", ".ui.MainActivity"),
            LaunchableApp("calendar", "com.google.android.calendar", ".AllInOneActivity"),
            LaunchableApp("Maps", "com.google.android.apps.maps", ".MapsActivity"),
            LaunchableApp("Maps", "com.google.android.apps.maps", ".MapsActivity"), // duplicate
            LaunchableApp("Android Auto", "com.google.android.projection.gearhead", ".Main"),
        )

        val normalized = AppLauncherRepository.normalizeApps(raw, excludePackage = "com.carclock.auto")

        assertEquals(
            listOf("Android Auto", "calendar", "Maps", "YouTube"),
            normalized.map { it.label },
        )
        assertEquals(4, normalized.size)
    }

    @Test
    fun buildsStableComponentKeyAndTieBreaksByPackageName() {
        val a = LaunchableApp("Clock", "com.example.b", ".Main")
        val b = LaunchableApp("Clock", "com.example.a", ".Main")
        assertEquals("com.example.b/.Main", a.componentKey)

        val sorted = AppLauncherRepository.normalizeApps(listOf(a, b), excludePackage = "com.carclock.auto")
        assertEquals(listOf("com.example.a", "com.example.b"), sorted.map { it.packageName })
    }
}
