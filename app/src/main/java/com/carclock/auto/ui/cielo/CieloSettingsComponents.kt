package com.carclock.auto.ui

import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.aspectRatio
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
import androidx.compose.runtime.mutableLongStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.carclock.auto.audio.CarBluetoothMediaManager
import com.carclock.auto.audio.PhoneAudioMuter
import com.carclock.auto.car.CarUiState
import com.carclock.auto.launcher.WebAppStore
import com.carclock.auto.launcher.WebAppStore.WebApp
import com.carclock.auto.nav.CarGpsFix
import com.carclock.auto.nav.CarNavHub
import com.carclock.auto.service.ProjectionService
import kotlinx.coroutines.delay
import java.time.Instant
import java.time.ZoneId
import java.time.ZonedDateTime
import java.time.format.DateTimeFormatter
import java.util.Locale
import kotlin.math.PI
import kotlin.math.cos
import kotlin.math.sin

/**
 * Overlapping Material 3 Expressive **Settings** app launched from Cielo's floating rail.
 *
 * Replaces the old top row and parked tabs by centralizing:
 * - **Exit to Car** (returns to native infotainment screen)
 * - **Park Mode** (opens full-screen Clock / Standby view & parked Web Apps)
 * - **Display Theme** (`Auto` / `Day` / `Night`)
 * - **Car Speakers & Audio** (live status, direct AAP test chime, Media Capture prompt, mute/BT toggles)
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
    onEnterParkMode: () -> Unit,
    onExitToCar: (() -> Unit)?,
    onTestCarAudio: (() -> Unit)?,
    onRequestAudioCapture: (() -> Unit)?,
    onRecenterGps: () -> Unit,
    onOpenWebApp: (WebApp) -> Unit,
    onCloseWindow: () -> Unit,
    modifier: Modifier = Modifier,
) {
    val context = LocalContext.current
    var mutePhoneSpeaker by remember { mutableStateOf(PhoneAudioMuter.isMuteSpeakerEnabled(context)) }
    var stopCarBtMedia by remember { mutableStateOf(CarBluetoothMediaManager.isStopBtMediaEnabled(context)) }
    val btMediaStatus by CarBluetoothMediaManager.status.collectAsState()
    var dismissDragPx by remember { mutableFloatStateOf(0f) }
    val animatedDrag by animateFloatAsState(
        targetValue = dismissDragPx,
        animationSpec = CieloMotion.snappySpring(),
        label = "cieloSettingsWindowDrag",
    )
    val windowShape = RoundedCornerShape(CieloShape.WindowRadius)

    Column(
        modifier = modifier
            .graphicsLayer {
                translationX = animatedDrag.coerceAtLeast(0f)
                alpha = (1f - (animatedDrag / 320f).coerceIn(0f, 0.50f))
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
                allowHorizontal = true,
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
            )
            .padding(if (compact) 14.dp else 18.dp),
        verticalArrangement = Arrangement.spacedBy(if (compact) 10.dp else 14.dp),
    ) {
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
                    color = if (carState.drivingRestricted) Color(0xFFD97706) else tokens.playingGreen,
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
            // 1. Primary Car Controls: Exit to Car + Park Mode
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(10.dp),
            ) {
                CieloSettingsActionTile(
                    icon = CarIcons.LocalParking,
                    title = "Park Mode",
                    subtitle = if (carState.drivingRestricted) "Standby gate" else "Clock & standby",
                    accent = tokens.primary,
                    tokens = tokens,
                    compact = compact,
                    onClick = {
                        onCloseWindow()
                        onEnterParkMode()
                    },
                    modifier = Modifier.weight(1f),
                )
                if (onExitToCar != null) {
                    CieloSettingsActionTile(
                        icon = CarIcons.ExitToApp,
                        title = "Exit to Car",
                        subtitle = "Native screen",
                        accent = Color(0xFFD97706),
                        tokens = tokens,
                        compact = compact,
                        onClick = onExitToCar,
                        modifier = Modifier.weight(1f),
                    )
                }
            }

            // 2. Display Theme (Auto / Day / Night)
            CieloSettingsSection(title = "Display Theme", tokens = tokens) {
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
                                .cieloTactileClickable { onSelectTheme(option) }
                                .padding(horizontal = 12.dp, vertical = 10.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(7.dp, Alignment.CenterHorizontally),
                        ) {
                            Icon(
                                imageVector = icon,
                                contentDescription = null,
                                tint = if (selected) tokens.onPrimaryContainer else tokens.textSecondary,
                                modifier = Modifier.size(20.dp),
                            )
                            Text(
                                text = option.label,
                                color = if (selected) tokens.onPrimaryContainer else tokens.textPrimary,
                                fontSize = CieloType.Action,
                                fontWeight = if (selected) FontWeight.Bold else FontWeight.SemiBold,
                                maxLines = 1,
                            )
                        }
                    }
                }
            }

            // 3. Car Speakers & Audio Diagnostics + Controls
            CieloSettingsSection(title = "Car Speakers & Audio", tokens = tokens) {
                val audioHealthy = audioStatus.startsWith("Streaming", ignoreCase = true) ||
                    audioStatus.startsWith("Ready", ignoreCase = true) ||
                    audioStatus.startsWith("Test chime sent", ignoreCase = true)
                Text(
                    text = audioStatus.ifBlank { if (audioCaptureAuthorized) "USB Audio Ready" else "Media Capture not authorized" },
                    color = if (audioHealthy) tokens.playingGreen else Color(0xFFD97706),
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
                            highlighted = false,
                            tokens = tokens,
                            onClick = onRequestAudioCapture,
                            modifier = Modifier.weight(1f),
                        )
                    }
                }

                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(CieloTouch.MinSpacing),
                ) {
                    CieloSettingsToggleChip(
                        label = if (mutePhoneSpeaker) "Mute Phone: On" else "Mute Phone: Off",
                        checked = mutePhoneSpeaker,
                        tokens = tokens,
                        onClick = {
                            val next = !mutePhoneSpeaker
                            mutePhoneSpeaker = next
                            PhoneAudioMuter.setMuteSpeakerEnabled(context, next)
                            ProjectionService.refreshPhoneMutePolicy(context)
                        },
                        modifier = Modifier.weight(1f),
                    )
                    CieloSettingsToggleChip(
                        label = if (stopCarBtMedia) "USB Audio Priority" else "Keep Car BT",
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

            // 4. Live GPS & Location Status + Recenter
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
                                color = tokens.playingGreen,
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
                                color = Color(0xFFD97706),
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
                        highlighted = gpsFix != null,
                        tokens = tokens,
                        onClick = {
                            onRecenterGps()
                            onCloseWindow()
                        },
                    )
                }
            }

            // 5. Parked Web Apps / PWAs (only launchable when parked)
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
                                    Icon(
                                        imageVector = CarIcons.Globe,
                                        contentDescription = null,
                                        tint = tokens.primary,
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

            // 6. Compact Session Info Footer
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
) {
    val shape = RoundedCornerShape(CieloShape.PillRadius)
    Row(
        modifier = modifier
            .defaultMinSize(minHeight = CieloTouch.CompactTarget)
            .clip(shape)
            .background(if (highlighted) tokens.primary else tokens.tonalContainer)
            .cieloTactileClickable(onClick = onClick)
            .padding(horizontal = 14.dp, vertical = 10.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(7.dp, Alignment.CenterHorizontally),
    ) {
        Icon(
            imageVector = icon,
            contentDescription = null,
            tint = if (highlighted) tokens.onPrimary else tokens.textPrimary,
            modifier = Modifier.size(20.dp),
        )
        Text(
            text = label,
            color = if (highlighted) tokens.onPrimary else tokens.textPrimary,
            fontSize = CieloType.Label,
            fontWeight = FontWeight.Bold,
            maxLines = 1,
            overflow = TextOverflow.Ellipsis,
        )
    }
}

@Composable
private fun CieloSettingsToggleChip(
    label: String,
    checked: Boolean,
    tokens: CieloTokens,
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
) {
    val shape = RoundedCornerShape(CieloShape.PillRadius)
    Row(
        modifier = modifier
            .defaultMinSize(minHeight = CieloTouch.CompactTarget)
            .clip(shape)
            .background(if (checked) tokens.primaryContainer else tokens.tonalContainer)
            .border(
                width = 1.25.dp,
                color = if (checked) tokens.primary.copy(alpha = 0.6f) else tokens.outlineSubtle,
                shape = shape,
            )
            .cieloTactileClickable(onClick = onClick)
            .padding(horizontal = 12.dp, vertical = 10.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(7.dp, Alignment.CenterHorizontally),
    ) {
        Box(
            modifier = Modifier
                .size(10.dp)
                .clip(CircleShape)
                .background(if (checked) tokens.playingGreen else tokens.textMuted),
        )
        Text(
            text = label,
            color = if (checked) tokens.onPrimaryContainer else tokens.textSecondary,
            fontSize = CieloType.Label,
            fontWeight = if (checked) FontWeight.Bold else FontWeight.SemiBold,
            maxLines = 1,
            overflow = TextOverflow.Ellipsis,
        )
    }
}

/**
 * Full-screen Material 3 Expressive **Park Mode** screen launched from Cielo Settings.
 * Displays a crisp automotive clock (Digital / Analog) with quick return to Cielo or Exit to Car.
 */
@Composable
internal fun CieloParkModeOverlay(
    carState: CarUiState,
    nightMode: Boolean,
    compact: Boolean,
    displaySafeInsets: com.carclock.auto.nav.CarNavHub.MapSafeInsets = com.carclock.auto.nav.CarNavHub.MapSafeInsets.Zero,
    onReturnToCielo: () -> Unit,
    onExitToCar: (() -> Unit)?,
    modifier: Modifier = Modifier,
) {
    val tokens = remember(nightMode) { cieloTokens(nightMode = nightMode) }
    var nowMillis by remember { mutableLongStateOf(System.currentTimeMillis()) }
    var use24Hour by remember { mutableStateOf(false) }
    var showSeconds by remember { mutableStateOf(true) }
    var analog by remember { mutableStateOf(false) }

    LaunchedEffect(Unit) {
        while (true) {
            nowMillis = System.currentTimeMillis()
            val delayMs = (1000L - (nowMillis % 1000L)).coerceIn(50L, 1000L)
            delay(delayMs)
        }
    }

    val now = remember(nowMillis) {
        Instant.ofEpochMilli(nowMillis).atZone(ZoneId.systemDefault())
    }
    val bgBrush = if (nightMode) {
        Brush.verticalGradient(listOf(Color(0xFF0A101E), Color(0xFF05080F)))
    } else {
        Brush.verticalGradient(listOf(Color(0xFFF1F5F9), Color(0xFFE2E8F0)))
    }

    Box(
        modifier = modifier
            .fillMaxSize()
            .background(bgBrush)
            .padding(
                androidx.compose.foundation.layout.PaddingValues.Absolute(
                    left = displaySafeInsets.leftDp.dp,
                    top = displaySafeInsets.topDp.dp,
                    right = displaySafeInsets.rightDp.dp,
                    bottom = displaySafeInsets.bottomDp.dp,
                ),
            )
            .padding(if (compact) 16.dp else 28.dp),
    ) {
        // Top-left status badge
        Row(
            modifier = Modifier
                .align(Alignment.TopStart)
                .clip(CircleShape)
                .background(tokens.railSurface)
                .border(1.25.dp, tokens.outline, CircleShape)
                .padding(horizontal = 16.dp, vertical = 10.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(8.dp),
        ) {
            Icon(
                imageVector = if (carState.drivingRestricted) CarIcons.DirectionsCar else CarIcons.LocalParking,
                contentDescription = null,
                tint = if (carState.drivingRestricted) Color(0xFFD97706) else tokens.playingGreen,
                modifier = Modifier.size(22.dp),
            )
            Text(
                text = buildString {
                    append(if (carState.drivingRestricted) "STANDBY" else "PARK MODE")
                    val spd = carState.speedKmh
                    if (spd != null && spd > 0) append("  •  $spd km/h")
                },
                color = tokens.textPrimary,
                fontSize = CieloType.Action,
                fontWeight = FontWeight.Bold,
            )
        }

        // Top-right return / exit controls
        Row(
            modifier = Modifier.align(Alignment.TopEnd),
            horizontalArrangement = Arrangement.spacedBy(10.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            CieloSettingsPillButton(
                icon = CarIcons.Dashboard,
                label = "Back to Cielo",
                highlighted = true,
                tokens = tokens,
                onClick = onReturnToCielo,
            )
            if (onExitToCar != null) {
                CieloSettingsPillButton(
                    icon = CarIcons.ExitToApp,
                    label = "Exit to Car",
                    highlighted = false,
                    tokens = tokens,
                    onClick = onExitToCar,
                )
            }
        }

        // Center clock display
        Box(
            modifier = Modifier
                .align(Alignment.Center)
                .fillMaxWidth()
                .padding(vertical = 56.dp),
            contentAlignment = Alignment.Center,
        ) {
            if (!analog) {
                ParkDigitalClock(
                    now = now,
                    use24Hour = use24Hour,
                    showSeconds = showSeconds,
                    tokens = tokens,
                    compact = compact,
                )
            } else {
                ParkAnalogClock(
                    now = now,
                    showSeconds = showSeconds,
                    tokens = tokens,
                )
            }
        }

        // Bottom clock controls
        Row(
            modifier = Modifier.align(Alignment.BottomCenter),
            horizontalArrangement = Arrangement.spacedBy(10.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            CieloSettingsPillButton(
                icon = CarIcons.AccessTime,
                label = if (analog) "Digital Face" else "Analog Face",
                highlighted = false,
                tokens = tokens,
                onClick = { analog = !analog },
            )
            if (!analog) {
                CieloSettingsPillButton(
                    icon = CarIcons.AccessTime,
                    label = if (use24Hour) "24-Hour" else "12-Hour",
                    highlighted = use24Hour,
                    tokens = tokens,
                    onClick = { use24Hour = !use24Hour },
                )
            }
            CieloSettingsPillButton(
                icon = CarIcons.Check,
                label = if (showSeconds) "Seconds: On" else "Seconds: Off",
                highlighted = showSeconds,
                tokens = tokens,
                onClick = { showSeconds = !showSeconds },
            )
        }
    }
}

@Composable
private fun ParkDigitalClock(
    now: ZonedDateTime,
    use24Hour: Boolean,
    showSeconds: Boolean,
    tokens: CieloTokens,
    compact: Boolean,
) {
    val timePattern = when {
        use24Hour && showSeconds -> "HH:mm:ss"
        use24Hour -> "HH:mm"
        showSeconds -> "h:mm:ss"
        else -> "h:mm"
    }
    val timeText = remember(now.second, now.minute, now.hour, timePattern) {
        now.format(DateTimeFormatter.ofPattern(timePattern, Locale.US))
    }
    val amPm = remember(now.hour, use24Hour) {
        if (use24Hour) "" else now.format(DateTimeFormatter.ofPattern("a", Locale.US))
    }
    val dateText = remember(now.dayOfYear, now.year) {
        now.format(DateTimeFormatter.ofPattern("EEEE, MMMM d, yyyy", Locale.US))
    }
    val digitSize = when {
        compact && showSeconds -> 60.sp
        compact -> 72.sp
        showSeconds -> 108.sp
        else -> 128.sp
    }

    Column(
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.Center,
    ) {
        Row(
            verticalAlignment = Alignment.Bottom,
            horizontalArrangement = Arrangement.Center,
        ) {
            Text(
                text = timeText,
                color = tokens.textPrimary,
                fontSize = digitSize,
                fontWeight = FontWeight.Bold,
                fontFamily = FontFamily.Monospace,
                letterSpacing = (-2).sp,
                maxLines = 1,
            )
            if (amPm.isNotEmpty()) {
                Spacer(Modifier.width(if (compact) 8.dp else 12.dp))
                Text(
                    text = amPm,
                    color = tokens.primary,
                    fontSize = if (compact) 22.sp else 34.sp,
                    fontWeight = FontWeight.SemiBold,
                    modifier = Modifier.padding(bottom = if (compact) 10.dp else 18.dp),
                )
            }
        }
        Spacer(Modifier.height(if (compact) 6.dp else 12.dp))
        Text(
            text = dateText,
            color = tokens.textSecondary,
            fontSize = if (compact) 16.sp else 24.sp,
            fontWeight = FontWeight.Medium,
            textAlign = TextAlign.Center,
            maxLines = 1,
        )
    }
}

@Composable
private fun ParkAnalogClock(
    now: ZonedDateTime,
    showSeconds: Boolean,
    tokens: CieloTokens,
) {
    val dateText = remember(now.dayOfYear, now.year) {
        now.format(DateTimeFormatter.ofPattern("EEE, MMM d", Locale.US))
    }
    Row(
        modifier = Modifier.fillMaxHeight(0.86f),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(36.dp),
    ) {
        Canvas(
            modifier = Modifier
                .fillMaxHeight()
                .aspectRatio(1f),
        ) {
            val center = Offset(size.width / 2f, size.height / 2f)
            val radius = size.minDimension / 2f * 0.92f
            drawCircle(color = tokens.cardSurfaceElevated, radius = radius, center = center)
            drawCircle(
                color = tokens.outline,
                radius = radius,
                center = center,
                style = androidx.compose.ui.graphics.drawscope.Stroke(width = 4f),
            )
            for (i in 0 until 60) {
                val angle = (i * 6.0 - 90.0) * PI / 180.0
                val major = i % 5 == 0
                val inner = radius * if (major) 0.80f else 0.88f
                val outer = radius * 0.93f
                drawLine(
                    color = if (major) tokens.textPrimary else tokens.textSecondary.copy(alpha = 0.55f),
                    start = Offset(
                        center.x + (inner * cos(angle)).toFloat(),
                        center.y + (inner * sin(angle)).toFloat(),
                    ),
                    end = Offset(
                        center.x + (outer * cos(angle)).toFloat(),
                        center.y + (outer * sin(angle)).toFloat(),
                    ),
                    strokeWidth = if (major) 5f else 2f,
                    cap = StrokeCap.Round,
                )
            }
            val sec = now.second.toFloat()
            val min = now.minute + sec / 60f
            val hour = (now.hour % 12) + min / 60f
            fun hand(degreesFrom12: Float, lengthFraction: Float, color: Color, strokeWidth: Float) {
                val rad = (degreesFrom12 - 90f) * PI / 180.0
                val end = Offset(
                    center.x + (radius * lengthFraction * cos(rad)).toFloat(),
                    center.y + (radius * lengthFraction * sin(rad)).toFloat(),
                )
                drawLine(color = color, start = center, end = end, strokeWidth = strokeWidth, cap = StrokeCap.Round)
            }
            hand(hour * 30f, 0.50f, tokens.textPrimary, 11f)
            hand(min * 6f, 0.72f, tokens.textPrimary, 7f)
            if (showSeconds) {
                hand(sec * 6f, 0.80f, tokens.primary, 3.5f)
            }
            drawCircle(color = tokens.primary, radius = 8f, center = center)
        }
        Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
            Text(
                text = now.format(DateTimeFormatter.ofPattern("HH:mm", Locale.US)),
                color = tokens.textPrimary,
                fontSize = 44.sp,
                fontWeight = FontWeight.Bold,
                fontFamily = FontFamily.Monospace,
            )
            Text(
                text = dateText,
                color = tokens.textSecondary,
                fontSize = 22.sp,
                fontWeight = FontWeight.Medium,
            )
        }
    }
}
