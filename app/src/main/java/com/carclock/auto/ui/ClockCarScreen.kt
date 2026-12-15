package com.carclock.auto.ui

import androidx.activity.compose.BackHandler
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.size
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableLongStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.platform.LocalViewConfiguration
import androidx.compose.ui.platform.ViewConfiguration
import androidx.compose.ui.unit.dp
import com.carclock.auto.car.CarUiState
import com.carclock.auto.launcher.WebAppStore
import com.carclock.auto.nav.CarNavHub
import com.carclock.auto.speech.GeminiNanoSpeechEngine

/**
 * Raises Compose's `touchSlop` to 28dp for car touchscreens so slight finger jitter during a tap
 * never turns into an unintended drag, keeping every car button responsive.
 */
private class CarViewConfiguration(
    private val base: ViewConfiguration,
    override val touchSlop: Float,
) : ViewConfiguration by base

/**
 * The full-screen **Cielo** spatial UI projected to the car's display over the Android Auto
 * protocol (zero top bar, zero tab strip).
 *
 * - Renders Drive3D Three.js 3D Navigation edge-to-edge underneath [CieloDashboardOverlay].
 * - Launches Media, Messages, and **Settings** (Exit to Car, Park Mode, Theme, Car Audio test &
 *   controls, Live GPS recenter, and parked Web Apps) directly from the floating Cielo rail.
 * - Automatically closes parked-only Web Apps when shifting from Park into Drive.
 */
@Composable
fun ClockCarScreen(
    state: CarUiState,
    onExitToCar: (() -> Unit)? = null,
    onTestCarAudio: (() -> Unit)? = null,
    onRequestAudioCapture: (() -> Unit)? = null,
) {
    val baseConfig = LocalViewConfiguration.current
    val density = LocalDensity.current
    val carConfig = remember(baseConfig, density) {
        val carSlopPx = maxOf(baseConfig.touchSlop, with(density) { 28.dp.toPx() })
        CarViewConfiguration(baseConfig, carSlopPx)
    }

    CompositionLocalProvider(LocalViewConfiguration provides carConfig) {
        ClockCarScreenContent(
            state = state,
            onExitToCar = onExitToCar,
            onTestCarAudio = onTestCarAudio,
            onRequestAudioCapture = onRequestAudioCapture,
        )
    }
}

@Composable
private fun ClockCarScreenContent(
    state: CarUiState,
    onExitToCar: (() -> Unit)?,
    onTestCarAudio: (() -> Unit)?,
    onRequestAudioCapture: (() -> Unit)?,
) {
    var themeOverride by remember { mutableStateOf(CieloThemeOverride.AUTO) }
    var parkModeActive by remember { mutableStateOf(false) }
    var navVoiceTriggerToken by remember { mutableLongStateOf(0L) }
    var navVoiceCancelToken by remember { mutableLongStateOf(0L) }
    var navVoicePhase by remember { mutableStateOf<NavVoicePhase>(NavVoicePhase.Idle) }
    var navVoiceMicLevel by remember { mutableFloatStateOf(0f) }
    var cieloMapInsets by remember { mutableStateOf(CarNavHub.MapSafeInsets.Zero) }
    var cieloGlassRegions by remember { mutableStateOf<List<CarNavHub.GlassRegion>>(emptyList()) }
    val activeWebApp by WebAppStore.activeCarWebApp.collectAsState()
    val openNavToken by CarNavHub.openNavTabToken.collectAsState()
    var lastHandledNavToken by remember { mutableLongStateOf(0L) }

    val effectiveNightMode = when (themeOverride) {
        CieloThemeOverride.AUTO -> state.nightMode
        CieloThemeOverride.DAY -> false
        CieloThemeOverride.NIGHT -> true
    }

    LaunchedEffect(state.drivingRestricted) {
        if (state.drivingRestricted && activeWebApp != null) {
            WebAppStore.closeCarWebApp()
        }
    }

    LaunchedEffect(openNavToken) {
        if (openNavToken > lastHandledNavToken) {
            lastHandledNavToken = openNavToken
            parkModeActive = false
            WebAppStore.closeCarWebApp()
        }
    }

    val palette = if (effectiveNightMode) NightPalette else DayPalette

    BoxWithConstraints(
        modifier = Modifier
            .fillMaxSize()
            .background(Brush.verticalGradient(listOf(palette.bgTop, palette.bgBottom))),
    ) {
        val compact = maxHeight < 460.dp || maxWidth < 880.dp
        val openWebApp = activeWebApp
        val showingWebApp = !state.drivingRestricted && openWebApp != null
        val cieloActive = !showingWebApp && !parkModeActive

        // Persistent full-bleed Drive3D 3D map underneath Cielo (stays mounted so active routes survive Park Mode / Web Apps)
        NavigationPage(
            nightMode = effectiveNightMode,
            active = cieloActive,
            roundedCorners = false,
            voiceTriggerToken = navVoiceTriggerToken,
            voiceCancelToken = navVoiceCancelToken,
            palette = palette,
            compact = compact,
            safeInsets = cieloMapInsets,
            glassRegions = cieloGlassRegions,
            showVoiceBanner = false,
            onVoiceStateChanged = { phase, level ->
                navVoicePhase = phase
                navVoiceMicLevel = level
            },
            modifier = if (cieloActive) Modifier.fillMaxSize() else Modifier.size(0.dp),
        )

        // Full-screen Cielo spatial overlay (floating rail, Media/Messages deck, Settings & app windows)
        if (cieloActive) {
            CieloDashboardOverlay(
                carState = state,
                nightMode = effectiveNightMode,
                themeOverride = themeOverride,
                drivingRestricted = state.drivingRestricted,
                navVoicePhase = navVoicePhase,
                navVoiceMicLevel = navVoiceMicLevel,
                onSelectTheme = { themeOverride = it },
                onEnterParkMode = { parkModeActive = true },
                onOpenWebApp = { WebAppStore.openOnCarScreen(it) },
                onExitToCar = onExitToCar,
                onTestCarAudio = onTestCarAudio,
                onRequestAudioCapture = onRequestAudioCapture,
                onTriggerNavVoice = { navVoiceTriggerToken++ },
                onFinishNavVoice = { GeminiNanoSpeechEngine.finishDictation() },
                onCancelNavVoice = { navVoiceCancelToken++ },
                onSafeInsetsChanged = { insets -> cieloMapInsets = insets },
                onGlassRegionsChanged = { regions -> cieloGlassRegions = regions },
                modifier = Modifier.fillMaxSize(),
            )
        }

        // Full-screen Park Mode / Standby Clock launched from Settings
        if (parkModeActive && !showingWebApp) {
            BackHandler { parkModeActive = false }
            CieloParkModeOverlay(
                carState = state,
                nightMode = effectiveNightMode,
                compact = compact,
                onReturnToCielo = { parkModeActive = false },
                onExitToCar = onExitToCar,
                modifier = Modifier.fillMaxSize(),
            )
        }

        // Parked-only full-screen Web App / PWA browser overlay
        if (openWebApp != null && !state.drivingRestricted) {
            BackHandler { WebAppStore.closeCarWebApp() }
            WebAppBrowserOverlay(
                app = openWebApp,
                palette = palette,
                compact = compact,
                paused = state.drivingRestricted,
                onClose = { WebAppStore.closeCarWebApp() },
            )
        }
    }
}

internal data class ClockPalette(
    val bgTop: Color,
    val bgBottom: Color,
    val chipBg: Color,
    val border: Color,
    val primaryText: Color,
    val secondaryText: Color,
    val accent: Color,
)

private val NightPalette = ClockPalette(
    bgTop = Color(0xFF0A101E),
    bgBottom = Color(0xFF05080F),
    chipBg = Color(0xFF141E33),
    border = Color(0xFF263552),
    primaryText = Color(0xFFF8FAFC),
    secondaryText = Color(0xFF94A3B8),
    accent = Color(0xFF38BDF8),
)

private val DayPalette = ClockPalette(
    bgTop = Color(0xFFF1F5F9),
    bgBottom = Color(0xFFE2E8F0),
    chipBg = Color(0xFFFFFFFF),
    border = Color(0xFFCBD5E1),
    primaryText = Color(0xFF0F172A),
    secondaryText = Color(0xFF475569),
    accent = Color(0xFF0284C7),
)
