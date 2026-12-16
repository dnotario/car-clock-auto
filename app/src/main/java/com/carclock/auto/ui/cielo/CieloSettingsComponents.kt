package com.carclock.auto.ui

import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.gestures.detectDragGestures
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.defaultMinSize
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.carclock.auto.audio.CarAudioOutputMode
import com.carclock.auto.audio.CarAudioRoutingPrefs
import com.carclock.auto.audio.CarBluetoothMediaManager
import com.carclock.auto.audio.PhoneAudioMuter
import com.carclock.auto.audio.adb.WirelessAdbAudioManager
import com.carclock.auto.car.CarUiState
import com.carclock.auto.launcher.WebAppStore.WebApp
import com.carclock.auto.nav.CarGpsFix
import com.carclock.auto.service.ProjectionService
import com.carclock.auto.speech.CarMicBridge
import com.carclock.auto.speech.GeminiNanoSpeechEngine
import java.util.Locale

/**
 * Overlapping Material 3 Expressive **Settings** app launched from Cielo's floating rail.
 *
 * Centralizes:
 * - **Exit to Car** (returns to native infotainment screen)
 * - **Display Theme** (`Auto` / `Day` / `Night`)
 * - **Spotify & Media** (live Web API / App Remote status + 1-tap Library & Refresh)
 * - **Car Speakers & Audio** (`All Apps (USB)` vs `USB Audio` vs `Bluetooth`, live status, test chime, mute/BT toggles)
 * - **Voice & Microphone** (`Auto` / `Phone` / `Car` input selector + live car mic diagnostics & test)
 * - **Live GPS** (car head-unit vs phone GPS readout + 1-tap Recenter GPS)
 * - **Parked Web Apps / PWAs** quick launcher (when parked)
 */
@OptIn(ExperimentalLayoutApi::class)
@Composable
internal fun CieloSettingsWindow(
    carState: CarUiState,
    themeOverride: CieloThemeOverride,
    audioStatus: String,
    audioCaptureAuthorized: Boolean,
    gpsFix: CarGpsFix?,
    webApps: List<WebApp>,
    tokens: CieloTokens,
    compact: Boolean,
    onSelectTheme: (CieloThemeOverride) -> Unit,
    onExitToCar: (() -> Unit)?,
    onTestCarAudio: (() -> Unit)?,
    onRequestAudioCapture: (() -> Unit)?,
    onRecenterGps: () -> Unit,
    onOpenWebApp: (WebApp) -> Unit,
    onCloseWindow: () -> Unit,
    isWideLayout: Boolean = true,
    spotifyStatusText: String? = null,
    spotifyConnected: Boolean = false,
    onOpenMediaWindow: (() -> Unit)? = null,
    onRefreshMedia: (() -> Unit)? = null,
    onTestCarMic: (() -> Unit)? = null,
    modifier: Modifier = Modifier,
) {
    val context = LocalContext.current
    remember(context) { CarAudioRoutingPrefs.getOutputMode(context) }
    val audioOutputMode by CarAudioRoutingPrefs.outputMode.collectAsState()
    val wirelessAdbState by WirelessAdbAudioManager.state.collectAsState()
    LaunchedEffect(audioOutputMode) {
        if (audioOutputMode == CarAudioOutputMode.USB_ALL_APPS) {
            WirelessAdbAudioManager.refreshStatus(context)
        }
    }
    var mutePhoneSpeaker by remember { mutableStateOf(PhoneAudioMuter.isMuteSpeakerEnabled(context)) }
    var stopCarBtMedia by remember { mutableStateOf(CarBluetoothMediaManager.isStopBtMediaEnabled(context)) }
    val btMediaStatus by CarBluetoothMediaManager.status.collectAsState()
    val micSource by GeminiNanoSpeechEngine.micSource.collectAsState()
    val carMicDiag by CarMicBridge.diagnostics.collectAsState()
    LaunchedEffect(context) {
        GeminiNanoSpeechEngine.getMicSource(context)
    }
    var dismissDragPx by remember { mutableFloatStateOf(0f) }
    val animatedDrag by animateFloatAsState(
        targetValue = dismissDragPx,
        animationSpec = CieloMotion.snappySpring(),
        label = "cieloSettingsWindowDrag",
    )
    val windowShape = RoundedCornerShape(CieloShape.WindowRadius)
    val accessibleGreen = if (tokens.isDark) tokens.playingGreen else Color(0xFF047857)
    val accessibleAmber = if (tokens.isDark) Color(0xFFF59E0B) else Color(0xFFB45309)

    Box(
        modifier = modifier
            .graphicsLayer {
                if (isWideLayout) {
                    translationX = animatedDrag.coerceAtLeast(0f)
                    alpha = (1f - (animatedDrag / 320f).coerceIn(0f, 0.50f))
                } else {
                    translationY = animatedDrag.coerceAtLeast(0f)
                }
            }
            .cieloStainedGlass(
                shape = windowShape,
                baseColor = tokens.windowSurface,
                accentColor = tokens.primary,
                tokens = tokens,
                glassId = "settings_window",
                cornerRadiusDp = 28,
                elevation = 24.dp,
            )
            .cieloSwipeInterceptor(
                key1 = isWideLayout,
                allowHorizontal = isWideLayout,
                allowVertical = false,
                horizontalDirection = +1,
                onDragStart = { dismissDragPx = 0f },
                onHorizontalDrag = { _, totalX ->
                    dismissDragPx = totalX.coerceIn(0f, 320f)
                },
                onHorizontalDragEnd = { totalX ->
                    if (totalX > 96f) onCloseWindow()
                    dismissDragPx = 0f
                },
                onDragCancel = { dismissDragPx = 0f },
            ),
    ) {
        Row(modifier = Modifier.fillMaxSize()) {
            // Cohesive left grab-pill visual cue matching Media & Messaging floating windows
            if (isWideLayout) {
                Box(
                    modifier = Modifier
                        .fillMaxHeight()
                        .width(22.dp),
                    contentAlignment = Alignment.Center,
                ) {
                    Box(
                        modifier = Modifier
                            .width(4.dp)
                            .height(48.dp)
                            .clip(CircleShape)
                            .background(tokens.outline),
                    )
                }
            }

            Column(
                modifier = Modifier
                    .weight(1f)
                    .fillMaxHeight()
                    .padding(
                        start = if (isWideLayout) 6.dp else 14.dp,
                        end = if (compact) 14.dp else 18.dp,
                        top = if (compact) 12.dp else 16.dp,
                        bottom = if (compact) 12.dp else 16.dp,
                    ),
                verticalArrangement = Arrangement.spacedBy(if (compact) 10.dp else 14.dp),
            ) {
                if (!isWideLayout) {
                    Box(
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(18.dp)
                            .pointerInput(Unit) {
                                detectDragGestures(
                                    onDragEnd = {
                                        if (dismissDragPx > 90f) onCloseWindow()
                                        dismissDragPx = 0f
                                    },
                                    onDragCancel = { dismissDragPx = 0f },
                                    onDrag = { _, dragAmount ->
                                        dismissDragPx = (dismissDragPx + dragAmount.y).coerceIn(0f, 320f)
                                    },
                                )
                            },
                        contentAlignment = Alignment.Center,
                    ) {
                        Box(
                            modifier = Modifier
                                .width(42.dp)
                                .height(4.dp)
                                .clip(CircleShape)
                                .background(tokens.outline),
                        )
                    }
                }

                // Header row
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(12.dp),
                ) {
                    Box(
                        modifier = Modifier
                            .size(if (compact) 42.dp else 48.dp)
                            .clip(CircleShape)
                            .background(tokens.primaryContainer),
                        contentAlignment = Alignment.Center,
                    ) {
                        Icon(
                            imageVector = CarIcons.Settings,
                            contentDescription = null,
                            tint = tokens.onPrimaryContainer,
                            modifier = Modifier.size(if (compact) 21.dp else 24.dp),
                        )
                    }

                    Column(modifier = Modifier.weight(1f)) {
                        Text(
                            text = "Settings",
                            color = tokens.textPrimary,
                            fontSize = if (compact) CieloType.HeroCompact else CieloType.Hero,
                            fontWeight = FontWeight.Bold,
                            maxLines = 1,
                        )
                        val statusSummary = buildString {
                            append(if (carState.drivingRestricted) "DRIVING" else "PARKED")
                            val spd = carState.speedKmh
                            if (spd != null && spd > 0) append("  •  $spd km/h")
                            carState.gear?.takeIf { it.isNotBlank() }?.let { append("  •  $it") }
                        }
                        Text(
                            text = statusSummary,
                            color = if (carState.drivingRestricted) accessibleAmber else accessibleGreen,
                            style = TextStyle(
                                fontSize = CieloType.Label,
                                fontWeight = FontWeight.Bold,
                                fontFeatureSettings = "tnum",
                            ),
                            maxLines = 1,
                        )
                    }

                    Box(
                        modifier = Modifier
                            .size(CieloTouch.CompactTarget)
                            .clip(CircleShape)
                            .background(tokens.tonalContainer)
                            .cieloTactileClickable(onClick = onCloseWindow),
                        contentAlignment = Alignment.Center,
                    ) {
                        Icon(
                            imageVector = CarIcons.Close,
                            contentDescription = "Close Settings",
                            tint = tokens.textPrimary,
                            modifier = Modifier.size(24.dp),
                        )
                    }
                }

                Column(
                    modifier = Modifier
                        .weight(1f)
                        .fillMaxWidth()
                        .verticalScroll(rememberScrollState()),
                    verticalArrangement = Arrangement.spacedBy(if (compact) 10.dp else 12.dp),
                ) {
                    // 1. Primary Car Control: Exit to Car
                    if (onExitToCar != null) {
                        CieloSettingsActionTile(
                            icon = CarIcons.ExitToApp,
                            title = "Exit to Car",
                            subtitle = "Return to native car screen",
                            accent = accessibleAmber,
                            tokens = tokens,
                            compact = compact,
                            onClick = onExitToCar,
                            modifier = Modifier.fillMaxWidth(),
                        )
                    }

                    // 2. Display Theme (Auto / Day / Night — adapts to Icon-Only on narrow windows)
                    CieloSettingsSection(title = "Display Theme", tokens = tokens) {
                        BoxWithConstraints(modifier = Modifier.fillMaxWidth()) {
                            val slotTextBudget = ((maxWidth - CieloTouch.MinSpacing * 2) / 3f - 51.dp).coerceAtLeast(0.dp)
                            val themeLabelsFit = rememberCieloTextFits(
                                text = "Night",
                                fontSize = CieloType.Action,
                                availableWidthDp = slotTextBudget,
                            )
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.spacedBy(CieloTouch.MinSpacing),
                            ) {
                                for (option in CieloThemeOverride.entries) {
                                    val selected = themeOverride == option
                                    val icon = when (option) {
                                        CieloThemeOverride.AUTO -> CarIcons.Dashboard
                                        CieloThemeOverride.DAY -> CarIcons.WbSunny
                                        CieloThemeOverride.NIGHT -> CarIcons.NightsStay
                                    }
                                    Row(
                                        modifier = Modifier
                                            .weight(1f)
                                            .defaultMinSize(minHeight = CieloTouch.CompactTarget)
                                            .clip(RoundedCornerShape(CieloShape.PillRadius))
                                            .background(if (selected) tokens.primaryContainer else tokens.tonalContainer)
                                            .border(
                                                width = 1.25.dp,
                                                color = if (selected) tokens.primary else tokens.outlineSubtle,
                                                shape = RoundedCornerShape(CieloShape.PillRadius),
                                            )
                                            .semantics { contentDescription = option.label }
                                            .cieloTactileClickable { onSelectTheme(option) }
                                            .padding(horizontal = if (themeLabelsFit) 12.dp else 0.dp, vertical = 10.dp),
                                        verticalAlignment = Alignment.CenterVertically,
                                        horizontalArrangement = Arrangement.spacedBy(7.dp, Alignment.CenterHorizontally),
                                    ) {
                                        Icon(
                                            imageVector = icon,
                                            contentDescription = null,
                                            tint = if (selected) tokens.onPrimaryContainer else tokens.textSecondary,
                                            modifier = Modifier.size(if (themeLabelsFit) 20.dp else 25.dp),
                                        )
                                        if (themeLabelsFit) {
                                            Text(
                                                text = option.label,
                                                color = if (selected) tokens.onPrimaryContainer else tokens.textPrimary,
                                                fontSize = CieloType.Action,
                                                fontWeight = if (selected) FontWeight.Bold else FontWeight.SemiBold,
                                                maxLines = 1,
                                                softWrap = false,
                                            )
                                        }
                                    }
                                }
                            }
                        }
                    }

                    // 3. Spotify & Media Status + Quick Actions
                    if (!spotifyStatusText.isNullOrBlank() || onOpenMediaWindow != null) {
                        CieloSettingsSection(title = "Spotify & Media", tokens = tokens) {
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(10.dp),
                            ) {
                                Box(
                                    modifier = Modifier
                                        .size(10.dp)
                                        .clip(CircleShape)
                                        .background(if (spotifyConnected) accessibleGreen else accessibleAmber),
                                )
                                Text(
                                    text = spotifyStatusText?.takeIf { it.isNotBlank() }
                                        ?: if (spotifyConnected) "Spotify Connected" else "Configure Spotify on phone",
                                    color = if (spotifyConnected) accessibleGreen else accessibleAmber,
                                    fontSize = CieloType.Label,
                                    fontWeight = FontWeight.Bold,
                                    maxLines = 2,
                                    overflow = TextOverflow.Ellipsis,
                                    modifier = Modifier.weight(1f),
                                )
                            }
                            if (onOpenMediaWindow != null || onRefreshMedia != null) {
                                Row(
                                    modifier = Modifier.fillMaxWidth(),
                                    horizontalArrangement = Arrangement.spacedBy(CieloTouch.MinSpacing),
                                ) {
                                    if (onOpenMediaWindow != null) {
                                        CieloSettingsPillButton(
                                            icon = CarIcons.QueueMusic,
                                            label = "Open Library",
                                            shortLabel = "Library",
                                            highlighted = spotifyConnected,
                                            tokens = tokens,
                                            onClick = onOpenMediaWindow,
                                            modifier = Modifier.weight(1f),
                                        )
                                    }
                                    if (onRefreshMedia != null) {
                                        CieloSettingsPillButton(
                                            icon = CarIcons.Refresh,
                                            label = "Refresh Media",
                                            shortLabel = "Refresh",
                                            highlighted = false,
                                            tokens = tokens,
                                            onClick = onRefreshMedia,
                                            modifier = Modifier.weight(1f),
                                        )
                                    }
                                }
                            }
                        }
                    }

                    // 4. Car Speakers & Audio Diagnostics + Output Mode (All Apps USB | USB Audio | Bluetooth)
                    CieloSettingsSection(title = "Car Speakers & Audio", tokens = tokens) {
                        // Output Mode 3-way segmented selector (adapts full -> short -> Icon-Only)
                        BoxWithConstraints(modifier = Modifier.fillMaxWidth()) {
                            val slotCount = CarAudioOutputMode.entries.size
                            val slotTextBudget = ((maxWidth - CieloTouch.MinSpacing * (slotCount - 1)) / slotCount.toFloat() - 51.dp)
                                .coerceAtLeast(0.dp)
                            val fullLabelsFit = CarAudioOutputMode.entries.all { option ->
                                rememberCieloTextFits(
                                    text = option.label,
                                    fontSize = CieloType.Action,
                                    availableWidthDp = slotTextBudget,
                                )
                            }
                            val shortLabelsFit = !fullLabelsFit && CarAudioOutputMode.entries.all { option ->
                                rememberCieloTextFits(
                                    text = option.shortLabel,
                                    fontSize = CieloType.Action,
                                    availableWidthDp = slotTextBudget,
                                )
                            }

                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.spacedBy(CieloTouch.MinSpacing),
                            ) {
                                for (option in CarAudioOutputMode.entries) {
                                    val selected = audioOutputMode == option
                                    val icon = when (option) {
                                        CarAudioOutputMode.USB_ALL_APPS -> CarIcons.VolumeUp
                                        CarAudioOutputMode.USB_AAP -> CarIcons.Usb
                                        CarAudioOutputMode.BLUETOOTH -> CarIcons.Bluetooth
                                    }
                                    val textLabel = when {
                                        fullLabelsFit -> option.label
                                        shortLabelsFit -> option.shortLabel
                                        else -> null
                                    }
                                    Row(
                                        modifier = Modifier
                                            .weight(1f)
                                            .defaultMinSize(minHeight = CieloTouch.CompactTarget)
                                            .clip(RoundedCornerShape(CieloShape.PillRadius))
                                            .background(if (selected) tokens.primaryContainer else tokens.tonalContainer)
                                            .border(
                                                width = 1.25.dp,
                                                color = if (selected) tokens.primary else tokens.outlineSubtle,
                                                shape = RoundedCornerShape(CieloShape.PillRadius),
                                            )
                                            .semantics { contentDescription = "Audio output: ${option.label}" }
                                            .cieloTactileClickable {
                                                CarAudioRoutingPrefs.setOutputMode(context, option)
                                                ProjectionService.refreshAudioOutputMode(context)
                                            }
                                            .padding(horizontal = if (textLabel != null) 10.dp else 0.dp, vertical = 10.dp),
                                        verticalAlignment = Alignment.CenterVertically,
                                        horizontalArrangement = Arrangement.spacedBy(6.dp, Alignment.CenterHorizontally),
                                    ) {
                                        Icon(
                                            imageVector = icon,
                                            contentDescription = null,
                                            tint = if (selected) tokens.onPrimaryContainer else tokens.textSecondary,
                                            modifier = Modifier.size(if (textLabel != null) 20.dp else 25.dp),
                                        )
                                        if (textLabel != null) {
                                            Text(
                                                text = textLabel,
                                                color = if (selected) tokens.onPrimaryContainer else tokens.textPrimary,
                                                fontSize = CieloType.Action,
                                                fontWeight = if (selected) FontWeight.Bold else FontWeight.SemiBold,
                                                maxLines = 1,
                                                softWrap = false,
                                            )
                                        }
                                    }
                                }
                            }
                        }

                        when (audioOutputMode) {
                            CarAudioOutputMode.USB_ALL_APPS -> {
                                val submixHealthy = wirelessAdbState.helperRunning ||
                                    audioStatus.contains("Streaming", ignoreCase = true) ||
                                    audioStatus.contains("Ready", ignoreCase = true) ||
                                    audioStatus.contains("Test chime sent", ignoreCase = true)
                                val primaryStatus = when {
                                    audioStatus.contains("All-App", ignoreCase = true) -> audioStatus
                                    wirelessAdbState.helperRunning -> "All-App USB Audio Ready (Spotify & all apps)"
                                    else -> "Start All-App Audio helper on phone"
                                }
                                Text(
                                    text = primaryStatus,
                                    color = if (submixHealthy) accessibleGreen else accessibleAmber,
                                    fontSize = CieloType.Label,
                                    fontWeight = FontWeight.Bold,
                                    maxLines = 2,
                                    overflow = TextOverflow.Ellipsis,
                                )
                                Text(
                                    text = if (submixHealthy) {
                                        "Captures Spotify & all apps over USB • Phone speaker auto-silenced"
                                    } else {
                                        "Open CarClock Auto on phone → Car Audio → Start Helper (once per reboot)"
                                    },
                                    color = tokens.textSecondary,
                                    fontSize = CieloType.Meta,
                                    fontWeight = FontWeight.Medium,
                                    maxLines = 2,
                                    overflow = TextOverflow.Ellipsis,
                                )
                                Row(
                                    modifier = Modifier.fillMaxWidth(),
                                    horizontalArrangement = Arrangement.spacedBy(CieloTouch.MinSpacing),
                                ) {
                                    if (onTestCarAudio != null) {
                                        CieloSettingsPillButton(
                                            icon = CarIcons.VolumeUp,
                                            label = "Test Car Speakers",
                                            shortLabel = "Test Audio",
                                            highlighted = true,
                                            tokens = tokens,
                                            onClick = onTestCarAudio,
                                            modifier = Modifier.weight(1f),
                                        )
                                    }
                                    CieloSettingsToggleChip(
                                        label = if (stopCarBtMedia) "USB Audio Priority" else "Keep Car BT",
                                        shortLabel = if (stopCarBtMedia) "USB Priority" else "Car BT",
                                        checked = stopCarBtMedia,
                                        tokens = tokens,
                                        onClick = {
                                            val next = !stopCarBtMedia
                                            stopCarBtMedia = next
                                            CarBluetoothMediaManager.setStopBtMediaEnabled(context, next)
                                            ProjectionService.refreshPhoneMutePolicy(context)
                                        },
                                        modifier = Modifier.weight(1f),
                                    )
                                }
                            }

                            CarAudioOutputMode.BLUETOOTH -> {
                                val btHealthy = !btMediaStatus.contains("off", ignoreCase = true)
                                val primaryStatus = audioStatus.takeIf {
                                    it.contains("Bluetooth", ignoreCase = true)
                                } ?: "Bluetooth audio active (Car A2DP)"
                                Text(
                                    text = primaryStatus,
                                    color = if (btHealthy) accessibleGreen else accessibleAmber,
                                    fontSize = CieloType.Label,
                                    fontWeight = FontWeight.Bold,
                                    maxLines = 2,
                                    overflow = TextOverflow.Ellipsis,
                                )
                                Text(
                                    text = if (btMediaStatus.isNotBlank() && btMediaStatus != "Idle") {
                                        "BT: $btMediaStatus • Works with Spotify & all apps"
                                    } else {
                                        "Uses car Bluetooth A2DP — works with Spotify & all apps"
                                    },
                                    color = tokens.textSecondary,
                                    fontSize = CieloType.Meta,
                                    fontWeight = FontWeight.Medium,
                                    maxLines = 2,
                                    overflow = TextOverflow.Ellipsis,
                                )
                                if (onTestCarAudio != null) {
                                    CieloSettingsPillButton(
                                        icon = CarIcons.VolumeUp,
                                        label = "Test Bluetooth Audio",
                                        shortLabel = "Test BT",
                                        highlighted = true,
                                        tokens = tokens,
                                        onClick = onTestCarAudio,
                                        modifier = Modifier.fillMaxWidth(),
                                    )
                                }
                            }

                            CarAudioOutputMode.USB_AAP -> {
                                val audioHealthy = audioStatus.startsWith("Streaming", ignoreCase = true) ||
                                    audioStatus.startsWith("Ready", ignoreCase = true) ||
                                    audioStatus.startsWith("Test chime sent", ignoreCase = true)
                                Text(
                                    text = audioStatus.ifBlank { if (audioCaptureAuthorized) "USB Audio Ready" else "Media Capture not authorized" },
                                    color = if (audioHealthy) accessibleGreen else accessibleAmber,
                                    fontSize = CieloType.Label,
                                    fontWeight = FontWeight.Bold,
                                    maxLines = 2,
                                    overflow = TextOverflow.Ellipsis,
                                )
                                if (btMediaStatus.isNotBlank() && btMediaStatus != "Idle") {
                                    Text(
                                        text = "BT: $btMediaStatus",
                                        color = tokens.textSecondary,
                                        fontSize = CieloType.Meta,
                                        fontWeight = FontWeight.Medium,
                                        maxLines = 2,
                                        overflow = TextOverflow.Ellipsis,
                                    )
                                }

                                Row(
                                    modifier = Modifier.fillMaxWidth(),
                                    horizontalArrangement = Arrangement.spacedBy(CieloTouch.MinSpacing),
                                ) {
                                    if (onTestCarAudio != null) {
                                        CieloSettingsPillButton(
                                            icon = CarIcons.VolumeUp,
                                            label = "Test Car Speakers",
                                            shortLabel = "Test Audio",
                                            highlighted = true,
                                            tokens = tokens,
                                            onClick = onTestCarAudio,
                                            modifier = Modifier.weight(1f),
                                        )
                                    }
                                    if (!audioCaptureAuthorized && onRequestAudioCapture != null) {
                                        CieloSettingsPillButton(
                                            icon = CarIcons.MusicNote,
                                            label = "Enable USB Audio",
                                            shortLabel = "USB Audio",
                                            highlighted = false,
                                            tokens = tokens,
                                            onClick = onRequestAudioCapture,
                                            modifier = Modifier.weight(1f),
                                        )
                                    }
                                }

                                BoxWithConstraints(modifier = Modifier.fillMaxWidth()) {
                                    val chipWidth = ((maxWidth - CieloTouch.MinSpacing) / 2f).coerceAtLeast(0.dp)
                                    val chipTextBudget = (chipWidth - 24.dp - 10.dp - 7.dp).coerceAtLeast(0.dp)
                                    val muteLabel = if (mutePhoneSpeaker) "Mute Phone: On" else "Mute Phone: Off"
                                    val muteShort = if (mutePhoneSpeaker) "Mute: On" else "Mute: Off"
                                    val btLabel = if (stopCarBtMedia) "USB Audio Priority" else "Keep Car BT"
                                    val btShort = if (stopCarBtMedia) "USB Priority" else "Car BT"
                                    val bothFullFit = rememberCieloTextFits(muteLabel, CieloType.Label, availableWidthDp = chipTextBudget) &&
                                        rememberCieloTextFits(btLabel, CieloType.Label, availableWidthDp = chipTextBudget)
                                    val bothShortNormalFit = !bothFullFit &&
                                        rememberCieloTextFits(muteShort, CieloType.Label, availableWidthDp = chipTextBudget) &&
                                        rememberCieloTextFits(btShort, CieloType.Label, availableWidthDp = chipTextBudget)
                                    val sharedChipSize = if (bothFullFit || bothShortNormalFit) CieloType.Label else 15.sp

                                    Row(
                                        modifier = Modifier.fillMaxWidth(),
                                        horizontalArrangement = Arrangement.spacedBy(CieloTouch.MinSpacing),
                                    ) {
                                        CieloSettingsToggleChip(
                                            label = muteLabel,
                                            shortLabel = muteShort,
                                            checked = mutePhoneSpeaker,
                                            tokens = tokens,
                                            fontSizeOverride = sharedChipSize,
                                            forceShortLabel = !bothFullFit,
                                            onClick = {
                                                val next = !mutePhoneSpeaker
                                                mutePhoneSpeaker = next
                                                PhoneAudioMuter.setMuteSpeakerEnabled(context, next)
                                                ProjectionService.refreshPhoneMutePolicy(context)
                                            },
                                            modifier = Modifier.weight(1f),
                                        )
                                        CieloSettingsToggleChip(
                                            label = btLabel,
                                            shortLabel = btShort,
                                            checked = stopCarBtMedia,
                                            tokens = tokens,
                                            fontSizeOverride = sharedChipSize,
                                            forceShortLabel = !bothFullFit,
                                            onClick = {
                                                val next = !stopCarBtMedia
                                                stopCarBtMedia = next
                                                CarBluetoothMediaManager.setStopBtMediaEnabled(context, next)
                                                ProjectionService.refreshPhoneMutePolicy(context)
                                            },
                                            modifier = Modifier.weight(1f),
                                        )
                                    }
                                }
                            }
                        }
                    }

                    // 4b. Voice & Microphone Input Source (Auto / Phone / Car + live diagnostics)
                    CieloSettingsSection(title = "Voice & Microphone", tokens = tokens) {
                        val micStatusText = when (micSource) {
                            GeminiNanoSpeechEngine.MicSourcePreference.PHONE_ONLY ->
                                "Using Phone Microphone (bypasses car mic)"
                            GeminiNanoSpeechEngine.MicSourcePreference.CAR_ONLY ->
                                carMicDiag.lastSummary
                            GeminiNanoSpeechEngine.MicSourcePreference.AUTO ->
                                if (carMicDiag.attached) carMicDiag.lastSummary else "Using Phone Microphone (no car mic)"
                        }
                        val micHealthy = micSource == GeminiNanoSpeechEngine.MicSourcePreference.PHONE_ONLY ||
                            (!carMicDiag.attached && micSource == GeminiNanoSpeechEngine.MicSourcePreference.AUTO) ||
                            carMicDiag.lastHealthy
                        Text(
                            text = micStatusText,
                            color = if (micHealthy) accessibleGreen else accessibleAmber,
                            fontSize = CieloType.Label,
                            fontWeight = FontWeight.Bold,
                            maxLines = 2,
                            overflow = TextOverflow.Ellipsis,
                        )

                        BoxWithConstraints(modifier = Modifier.fillMaxWidth()) {
                            val slotTextBudget = ((maxWidth - CieloTouch.MinSpacing * 2) / 3f - 51.dp).coerceAtLeast(0.dp)
                            val micLabelsFit = rememberCieloTextFits(
                                text = "Phone",
                                fontSize = CieloType.Action,
                                availableWidthDp = slotTextBudget,
                            )
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.spacedBy(CieloTouch.MinSpacing),
                            ) {
                                for (option in GeminiNanoSpeechEngine.MicSourcePreference.entries) {
                                    val selected = micSource == option
                                    val icon = when (option) {
                                        GeminiNanoSpeechEngine.MicSourcePreference.AUTO -> CarIcons.Mic
                                        GeminiNanoSpeechEngine.MicSourcePreference.PHONE_ONLY -> CarIcons.PhoneAndroid
                                        GeminiNanoSpeechEngine.MicSourcePreference.CAR_ONLY -> CarIcons.DirectionsCar
                                    }
                                    Row(
                                        modifier = Modifier
                                            .weight(1f)
                                            .defaultMinSize(minHeight = CieloTouch.CompactTarget)
                                            .clip(RoundedCornerShape(CieloShape.PillRadius))
                                            .background(if (selected) tokens.primaryContainer else tokens.tonalContainer)
                                            .border(
                                                width = 1.25.dp,
                                                color = if (selected) tokens.primary else tokens.outlineSubtle,
                                                shape = RoundedCornerShape(CieloShape.PillRadius),
                                            )
                                            .semantics { contentDescription = option.label }
                                            .cieloTactileClickable {
                                                GeminiNanoSpeechEngine.setMicSource(context, option)
                                            }
                                            .padding(horizontal = if (micLabelsFit) 12.dp else 0.dp, vertical = 10.dp),
                                        verticalAlignment = Alignment.CenterVertically,
                                        horizontalArrangement = Arrangement.spacedBy(7.dp, Alignment.CenterHorizontally),
                                    ) {
                                        Icon(
                                            imageVector = icon,
                                            contentDescription = null,
                                            tint = if (selected) tokens.onPrimaryContainer else tokens.textSecondary,
                                            modifier = Modifier.size(if (micLabelsFit) 20.dp else 25.dp),
                                        )
                                        if (micLabelsFit) {
                                            Text(
                                                text = option.shortLabel,
                                                color = if (selected) tokens.onPrimaryContainer else tokens.textPrimary,
                                                fontSize = CieloType.Action,
                                                fontWeight = if (selected) FontWeight.Bold else FontWeight.SemiBold,
                                                maxLines = 1,
                                                softWrap = false,
                                            )
                                        }
                                    }
                                }
                            }
                        }

                        if (onTestCarMic != null) {
                            CieloSettingsPillButton(
                                icon = CarIcons.Mic,
                                label = if (carMicDiag.testing) "Testing Car Mic…" else "Test Car Mic",
                                shortLabel = if (carMicDiag.testing) "Testing…" else "Test Mic",
                                highlighted = carMicDiag.attached && !carMicDiag.testing,
                                tokens = tokens,
                                onClick = {
                                    if (!carMicDiag.testing) onTestCarMic()
                                },
                                modifier = Modifier.fillMaxWidth(),
                            )
                        }
                    }

                    // 5. Live GPS & Location Status + Recenter
                    CieloSettingsSection(title = "GPS & Location", tokens = tokens) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(10.dp),
                        ) {
                            Column(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(2.dp)) {
                                if (gpsFix != null) {
                                    val accText = gpsFix.accuracyM?.let { " ±${it.toInt()}m" } ?: ""
                                    val ageLabel = formatRelativeTime(gpsFix.timestampMs).ifEmpty { "Now" }
                                    Text(
                                        text = "${gpsFix.source.label}$accText • $ageLabel",
                                        color = accessibleGreen,
                                        fontSize = CieloType.Label,
                                        fontWeight = FontWeight.Bold,
                                        maxLines = 1,
                                    )
                                    Text(
                                        text = String.format(Locale.US, "%.5f, %.5f", gpsFix.lat, gpsFix.lon),
                                        color = tokens.textSecondary,
                                        style = TextStyle(
                                            fontSize = CieloType.Meta,
                                            fontFamily = FontFamily.Monospace,
                                            fontFeatureSettings = "tnum",
                                        ),
                                        maxLines = 1,
                                    )
                                } else {
                                    Text(
                                        text = "Waiting for GPS lock…",
                                        color = accessibleAmber,
                                        fontSize = CieloType.Label,
                                        fontWeight = FontWeight.Bold,
                                    )
                                    Text(
                                        text = "Uses car head-unit GPS & phone location",
                                        color = tokens.textSecondary,
                                        fontSize = CieloType.Meta,
                                    )
                                }
                            }

                            CieloSettingsPillButton(
                                icon = CarIcons.GpsFixed,
                                label = "Recenter",
                                shortLabel = "GPS",
                                highlighted = gpsFix != null,
                                tokens = tokens,
                                onClick = {
                                    onRecenterGps()
                                    onCloseWindow()
                                },
                            )
                        }
                    }

                    // 6. Parked Web Apps / PWAs (only launchable when parked)
                    if (webApps.isNotEmpty()) {
                        CieloSettingsSection(
                            title = if (carState.drivingRestricted) "Web Apps (Park to use)" else "Web Apps (Parked)",
                            tokens = tokens,
                        ) {
                            if (carState.drivingRestricted) {
                                Text(
                                    text = "Shift into Park to launch full-screen web apps.",
                                    color = tokens.textMuted,
                                    fontSize = CieloType.Meta,
                                    fontWeight = FontWeight.Medium,
                                )
                            } else {
                                FlowRow(
                                    horizontalArrangement = Arrangement.spacedBy(CieloTouch.MinSpacing),
                                    verticalArrangement = Arrangement.spacedBy(CieloTouch.MinSpacing),
                                ) {
                                    webApps.take(6).forEach { app ->
                                        Row(
                                            modifier = Modifier
                                                .defaultMinSize(minHeight = CieloTouch.CompactTarget)
                                                .clip(RoundedCornerShape(CieloShape.PillRadius))
                                                .background(tokens.tonalContainer)
                                                .border(1.dp, tokens.outlineSubtle, RoundedCornerShape(CieloShape.PillRadius))
                                                .cieloTactileClickable {
                                                    onCloseWindow()
                                                    onOpenWebApp(app)
                                                }
                                                .padding(horizontal = 14.dp, vertical = 10.dp),
                                            verticalAlignment = Alignment.CenterVertically,
                                            horizontalArrangement = Arrangement.spacedBy(7.dp),
                                        ) {
                                            val isYouTube = com.carclock.auto.launcher.WebAppStore.isYouTubeApp(app)
                                            Icon(
                                                imageVector = if (isYouTube) CarIcons.YouTube else CarIcons.Globe,
                                                contentDescription = null,
                                                tint = if (isYouTube) {
                                                    if (tokens.isDark) Color(0xFFFF5252) else Color(0xFFDC2626)
                                                } else {
                                                    tokens.primary
                                                },
                                                modifier = Modifier.size(19.dp),
                                            )
                                            Text(
                                                text = app.name,
                                                color = tokens.textPrimary,
                                                fontSize = CieloType.Label,
                                                fontWeight = FontWeight.SemiBold,
                                                maxLines = 1,
                                                overflow = TextOverflow.Ellipsis,
                                            )
                                        }
                                    }
                                }
                            }
                        }
                    }

                    // 7. Compact Session Info Footer
                    val infoParts = listOfNotNull(
                        carState.headUnitName.takeIf { it.isNotBlank() },
                        carState.videoInfo.takeIf { it.isNotBlank() },
                        carState.parkingBrakeOn?.let { if (it) "Brake On" else "Brake Off" },
                    )
                    if (infoParts.isNotEmpty()) {
                        Text(
                            text = infoParts.joinToString("  •  "),
                            color = tokens.textMuted,
                            fontSize = CieloType.Meta,
                            maxLines = 2,
                            overflow = TextOverflow.Ellipsis,
                            modifier = Modifier.padding(horizontal = 4.dp),
                        )
                    }
                }
            }
        }
    }
}

@Composable
private fun CieloSettingsSection(
    title: String,
    tokens: CieloTokens,
    content: @Composable () -> Unit,
) {
    val shape = RoundedCornerShape(CieloShape.TileRadius)
    Column(
        modifier = Modifier
            .fillMaxWidth()
            .clip(shape)
            .background(tokens.cardSurfaceElevated)
            .border(1.dp, tokens.outlineSubtle, shape)
            .padding(horizontal = 16.dp, vertical = 14.dp),
        verticalArrangement = Arrangement.spacedBy(10.dp),
    ) {
        Text(
            text = title,
            color = tokens.textSecondary,
            fontSize = CieloType.Meta,
            fontWeight = FontWeight.Bold,
            letterSpacing = 0.5.sp,
        )
        content()
    }
}

@Composable
private fun CieloSettingsActionTile(
    icon: ImageVector,
    title: String,
    subtitle: String,
    accent: Color,
    tokens: CieloTokens,
    compact: Boolean,
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
) {
    val shape = RoundedCornerShape(CieloShape.TileRadius)
    Row(
        modifier = modifier
            .defaultMinSize(minHeight = if (compact) 64.dp else 72.dp)
            .clip(shape)
            .background(tokens.cardSurfaceElevated)
            .border(1.25.dp, accent.copy(alpha = 0.50f), shape)
            .cieloTactileClickable(onClick = onClick)
            .padding(horizontal = 14.dp, vertical = 12.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        Box(
            modifier = Modifier
                .size(if (compact) 42.dp else 48.dp)
                .clip(CircleShape)
                .background(accent.copy(alpha = 0.18f)),
            contentAlignment = Alignment.Center,
        ) {
            Icon(
                imageVector = icon,
                contentDescription = null,
                tint = accent,
                modifier = Modifier.size(if (compact) 21.dp else 24.dp),
            )
        }
        Column(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(2.dp)) {
            Text(
                text = title,
                color = tokens.textPrimary,
                fontSize = if (compact) CieloType.Action else CieloType.BodyLarge,
                fontWeight = FontWeight.Bold,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis,
            )
            Text(
                text = subtitle,
                color = tokens.textSecondary,
                fontSize = CieloType.Meta,
                fontWeight = FontWeight.Medium,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis,
            )
        }
    }
}

@Composable
private fun CieloSettingsPillButton(
    icon: ImageVector,
    label: String,
    highlighted: Boolean,
    tokens: CieloTokens,
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
    shortLabel: String? = null,
) {
    val shape = RoundedCornerShape(CieloShape.PillRadius)
    val fg = if (highlighted) tokens.onPrimary else tokens.textPrimary
    BoxWithConstraints(
        modifier = modifier
            .defaultMinSize(minWidth = CieloTouch.CompactTarget, minHeight = CieloTouch.CompactTarget)
            .clip(shape)
            .background(if (highlighted) tokens.primary else tokens.tonalContainer)
            .semantics { contentDescription = label }
            .cieloTactileClickable(onClick = onClick),
        contentAlignment = Alignment.Center,
    ) {
        val textBudget = (maxWidth - 28.dp - 20.dp - 7.dp).coerceAtLeast(0.dp)
        val fullFits = rememberCieloTextFits(label, CieloType.Label, availableWidthDp = textBudget)
        val shortFits = !fullFits && !shortLabel.isNullOrBlank() &&
            rememberCieloTextFits(shortLabel, CieloType.Label, availableWidthDp = textBudget)
        val resolvedLabel = when {
            fullFits -> label
            shortFits -> shortLabel
            else -> null
        }

        if (resolvedLabel == null) {
            Icon(
                imageVector = icon,
                contentDescription = null,
                tint = fg,
                modifier = Modifier.size(25.dp),
            )
        } else {
            Row(
                modifier = Modifier.padding(horizontal = 14.dp, vertical = 10.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(7.dp, Alignment.CenterHorizontally),
            ) {
                Icon(
                    imageVector = icon,
                    contentDescription = null,
                    tint = fg,
                    modifier = Modifier.size(20.dp),
                )
                Text(
                    text = resolvedLabel,
                    color = fg,
                    fontSize = CieloType.Label,
                    fontWeight = FontWeight.Bold,
                    maxLines = 1,
                    softWrap = false,
                    overflow = TextOverflow.Ellipsis,
                )
            }
        }
    }
}

@Composable
private fun CieloSettingsToggleChip(
    label: String,
    checked: Boolean,
    tokens: CieloTokens,
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
    shortLabel: String? = null,
    fontSizeOverride: androidx.compose.ui.unit.TextUnit? = null,
    forceShortLabel: Boolean = false,
) {
    val shape = RoundedCornerShape(CieloShape.PillRadius)
    val activeDotColor = if (tokens.isDark) tokens.playingGreen else Color(0xFF047857)
    BoxWithConstraints(
        modifier = modifier
            .defaultMinSize(minHeight = CieloTouch.CompactTarget)
            .clip(shape)
            .background(if (checked) tokens.primaryContainer else tokens.tonalContainer)
            .border(
                width = 1.25.dp,
                color = if (checked) tokens.primary.copy(alpha = 0.6f) else tokens.outlineSubtle,
                shape = shape,
            )
            .semantics { contentDescription = label }
            .cieloTactileClickable(onClick = onClick),
        contentAlignment = Alignment.Center,
    ) {
        val textBudget = (maxWidth - 24.dp - 10.dp - 7.dp).coerceAtLeast(0.dp)
        val fullFits = !forceShortLabel && rememberCieloTextFits(label, CieloType.Label, availableWidthDp = textBudget)
        val shortNormalFits = !fullFits && !shortLabel.isNullOrBlank() &&
            rememberCieloTextFits(shortLabel, CieloType.Label, availableWidthDp = textBudget)
        val resolvedLabel = if (fullFits || shortLabel.isNullOrBlank()) label else shortLabel
        val resolvedSize = fontSizeOverride ?: if (fullFits || shortNormalFits) CieloType.Label else 15.sp

        Row(
            modifier = Modifier.padding(horizontal = 12.dp, vertical = 10.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(7.dp, Alignment.CenterHorizontally),
        ) {
            Box(
                modifier = Modifier
                    .size(10.dp)
                    .clip(CircleShape)
                    .background(if (checked) activeDotColor else tokens.textMuted),
            )
            Text(
                text = resolvedLabel,
                color = if (checked) tokens.onPrimaryContainer else tokens.textSecondary,
                fontSize = resolvedSize,
                fontWeight = if (checked) FontWeight.Bold else FontWeight.SemiBold,
                maxLines = 1,
                softWrap = false,
                overflow = TextOverflow.Ellipsis,
            )
        }
    }
}

