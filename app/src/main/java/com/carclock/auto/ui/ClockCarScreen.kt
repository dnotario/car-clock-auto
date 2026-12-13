package com.carclock.auto.ui

import androidx.compose.animation.Crossfade
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableLongStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.carclock.auto.car.CarUiState
import kotlinx.coroutines.delay
import java.time.Instant
import java.time.ZoneId
import java.time.ZonedDateTime
import java.time.format.DateTimeFormatter
import java.util.Locale
import kotlin.math.PI
import kotlin.math.cos
import kotlin.math.sin

private enum class ClockStyle { DIGITAL, ANALOG }

/**
 * The custom UI projected to the car's screen over the Android Auto protocol.
 *
 * - When parked (`!state.drivingRestricted`): renders an interactive full-screen car clock
 *   (Digital / Analog, 12h / 24h, Seconds toggle) adapted to the car's Day / Night sensor.
 * - When driving (`state.drivingRestricted`): locks to a distraction-free dark notice until parked.
 */
@Composable
fun ClockCarScreen(
    state: CarUiState,
    onExitToCar: (() -> Unit)? = null,
) {
    var nowMillis by remember { mutableLongStateOf(System.currentTimeMillis()) }
    var use24Hour by remember { mutableStateOf(false) }
    var showSeconds by remember { mutableStateOf(true) }
    var style by remember { mutableStateOf(ClockStyle.DIGITAL) }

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

    val palette = if (state.nightMode) NightPalette else DayPalette

    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(Brush.verticalGradient(listOf(palette.bgTop, palette.bgBottom)))
            .padding(horizontal = 28.dp, vertical = 20.dp),
    ) {
        Crossfade(
            targetState = state.drivingRestricted,
            label = "parked_gate",
        ) { driving ->
            if (driving) {
                DrivingPausedView(
                    now = now,
                    use24Hour = use24Hour,
                    speedKmh = state.speedKmh,
                    palette = palette,
                    onExitToCar = onExitToCar,
                )
            } else {
                ParkedClockView(
                    now = now,
                    state = state,
                    palette = palette,
                    style = style,
                    use24Hour = use24Hour,
                    showSeconds = showSeconds,
                    onToggleStyle = {
                        style = if (style == ClockStyle.DIGITAL) ClockStyle.ANALOG else ClockStyle.DIGITAL
                    },
                    onToggle24Hour = { use24Hour = !use24Hour },
                    onToggleSeconds = { showSeconds = !showSeconds },
                    onExitToCar = onExitToCar,
                )
            }
        }
    }
}

@Composable
private fun ParkedClockView(
    now: ZonedDateTime,
    state: CarUiState,
    palette: ClockPalette,
    style: ClockStyle,
    use24Hour: Boolean,
    showSeconds: Boolean,
    onToggleStyle: () -> Unit,
    onToggle24Hour: () -> Unit,
    onToggleSeconds: () -> Unit,
    onExitToCar: (() -> Unit)?,
) {
    Column(
        modifier = Modifier.fillMaxSize(),
        verticalArrangement = Arrangement.SpaceBetween,
    ) {
        // Top status bar
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Row(
                horizontalArrangement = Arrangement.spacedBy(10.dp),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                StatusBadge(
                    icon = CarIcons.LocalParking,
                    label = "PARKED",
                    accent = Color(0xFF22C55E),
                    surface = palette.chipBg,
                    textColor = palette.primaryText,
                )
                StatusBadge(
                    icon = if (state.nightMode) CarIcons.NightsStay else CarIcons.WbSunny,
                    label = if (state.nightMode) "NIGHT" else "DAY",
                    accent = palette.accent,
                    surface = palette.chipBg,
                    textColor = palette.secondaryText,
                )
                if (state.headUnitName.isNotBlank()) {
                    Text(
                        text = state.headUnitName,
                        color = palette.secondaryText,
                        fontSize = 15.sp,
                        fontWeight = FontWeight.Medium,
                    )
                }
            }

            if (onExitToCar != null) {
                CarPillButton(
                    label = "Exit to Car",
                    active = false,
                    palette = palette,
                    icon = CarIcons.ExitToApp,
                    onClick = onExitToCar,
                )
            }
        }

        // Center clock centerpiece
        Box(
            modifier = Modifier
                .weight(1f)
                .fillMaxWidth(),
            contentAlignment = Alignment.Center,
        ) {
            if (style == ClockStyle.DIGITAL) {
                DigitalClockDisplay(
                    now = now,
                    use24Hour = use24Hour,
                    showSeconds = showSeconds,
                    palette = palette,
                )
            } else {
                AnalogClockDisplay(
                    now = now,
                    showSeconds = showSeconds,
                    palette = palette,
                )
            }
        }

        // Bottom interactive controls (large car-friendly touch targets)
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.spacedBy(14.dp, Alignment.CenterHorizontally),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            CarPillButton(
                label = if (style == ClockStyle.DIGITAL) "Analog Face" else "Digital Face",
                active = true,
                palette = palette,
                icon = CarIcons.AccessTime,
                onClick = onToggleStyle,
            )
            if (style == ClockStyle.DIGITAL) {
                CarPillButton(
                    label = if (use24Hour) "24-Hour" else "12-Hour",
                    active = use24Hour,
                    palette = palette,
                    onClick = onToggle24Hour,
                )
            }
            CarPillButton(
                label = if (showSeconds) "Seconds: On" else "Seconds: Off",
                active = showSeconds,
                palette = palette,
                onClick = onToggleSeconds,
            )
        }
    }
}

@Composable
private fun DigitalClockDisplay(
    now: ZonedDateTime,
    use24Hour: Boolean,
    showSeconds: Boolean,
    palette: ClockPalette,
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
                color = palette.primaryText,
                fontSize = if (showSeconds) 104.sp else 124.sp,
                fontWeight = FontWeight.Bold,
                fontFamily = FontFamily.Monospace,
                letterSpacing = (-2).sp,
                maxLines = 1,
            )
            if (amPm.isNotEmpty()) {
                Spacer(Modifier.width(12.dp))
                Text(
                    text = amPm,
                    color = palette.accent,
                    fontSize = 32.sp,
                    fontWeight = FontWeight.SemiBold,
                    modifier = Modifier.padding(bottom = 16.dp),
                )
            }
        }
        Spacer(Modifier.height(10.dp))
        Text(
            text = dateText,
            color = palette.secondaryText,
            fontSize = 24.sp,
            fontWeight = FontWeight.Medium,
            textAlign = TextAlign.Center,
        )
    }
}

@Composable
private fun AnalogClockDisplay(
    now: ZonedDateTime,
    showSeconds: Boolean,
    palette: ClockPalette,
) {
    val dateText = remember(now.dayOfYear, now.year) {
        now.format(DateTimeFormatter.ofPattern("EEE, MMM d", Locale.US))
    }

    Row(
        modifier = Modifier.fillMaxHeight(0.9f),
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

            // Outer bezel
            drawCircle(
                color = palette.chipBg,
                radius = radius,
                center = center,
            )
            drawCircle(
                color = palette.border,
                radius = radius,
                center = center,
                style = androidx.compose.ui.graphics.drawscope.Stroke(width = 4f),
            )

            // 60 tick marks
            for (i in 0 until 60) {
                val angle = (i * 6.0 - 90.0) * PI / 180.0
                val major = i % 5 == 0
                val inner = radius * if (major) 0.80f else 0.88f
                val outer = radius * 0.93f
                drawLine(
                    color = if (major) palette.primaryText else palette.secondaryText.copy(alpha = 0.55f),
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

            hand(hour * 30f, 0.50f, palette.primaryText, 11f)
            hand(min * 6f, 0.72f, palette.primaryText, 7f)
            if (showSeconds) {
                hand(sec * 6f, 0.80f, palette.accent, 3.5f)
            }
            drawCircle(color = palette.accent, radius = 8f, center = center)
        }

        Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
            Text(
                text = now.format(DateTimeFormatter.ofPattern("HH:mm", Locale.US)),
                color = palette.primaryText,
                fontSize = 42.sp,
                fontWeight = FontWeight.Bold,
                fontFamily = FontFamily.Monospace,
            )
            Text(
                text = dateText,
                color = palette.secondaryText,
                fontSize = 22.sp,
                fontWeight = FontWeight.Medium,
            )
        }
    }
}

@Composable
private fun DrivingPausedView(
    now: ZonedDateTime,
    use24Hour: Boolean,
    speedKmh: Int?,
    palette: ClockPalette,
    onExitToCar: (() -> Unit)?,
) {
    val timeText = remember(now.minute, now.hour, use24Hour) {
        val pattern = if (use24Hour) "HH:mm" else "h:mm a"
        now.format(DateTimeFormatter.ofPattern(pattern, Locale.US))
    }

    Box(modifier = Modifier.fillMaxSize()) {
        Column(
            modifier = Modifier.align(Alignment.Center),
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.spacedBy(14.dp),
        ) {
            Icon(
                imageVector = CarIcons.DirectionsCar,
                contentDescription = null,
                tint = Color(0xFFF59E0B),
                modifier = Modifier.size(56.dp),
            )
            Text(
                text = "Parked-Only UI Paused",
                color = palette.primaryText,
                fontSize = 32.sp,
                fontWeight = FontWeight.Bold,
            )
            Text(
                text = "Shift into Park to resume the custom UI",
                color = palette.secondaryText,
                fontSize = 20.sp,
            )
            Text(
                text = buildString {
                    append(timeText)
                    if (speedKmh != null && speedKmh > 0) append("  •  $speedKmh km/h")
                },
                color = palette.secondaryText.copy(alpha = 0.8f),
                fontSize = 18.sp,
                fontFamily = FontFamily.Monospace,
            )
        }

        if (onExitToCar != null) {
            Box(modifier = Modifier.align(Alignment.TopEnd)) {
                CarPillButton(
                    label = "Exit to Car",
                    active = false,
                    palette = palette,
                    icon = CarIcons.ExitToApp,
                    onClick = onExitToCar,
                )
            }
        }
    }
}

@Composable
private fun StatusBadge(
    icon: androidx.compose.ui.graphics.vector.ImageVector,
    label: String,
    accent: Color,
    surface: Color,
    textColor: Color,
) {
    Row(
        modifier = Modifier
            .clip(CircleShape)
            .background(surface)
            .padding(horizontal = 14.dp, vertical = 8.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(6.dp),
    ) {
        Icon(icon, contentDescription = null, tint = accent, modifier = Modifier.size(18.dp))
        Text(text = label, color = textColor, fontSize = 14.sp, fontWeight = FontWeight.SemiBold)
    }
}

@Composable
private fun CarPillButton(
    label: String,
    active: Boolean,
    palette: ClockPalette,
    icon: androidx.compose.ui.graphics.vector.ImageVector? = null,
    onClick: () -> Unit,
) {
    val bg = if (active) palette.accent.copy(alpha = 0.22f) else palette.chipBg
    val border = if (active) palette.accent else palette.border
    Row(
        modifier = Modifier
            .clip(RoundedCornerShape(16.dp))
            .background(bg)
            .border(1.5.dp, border, RoundedCornerShape(16.dp))
            .clickable(onClick = onClick)
            .padding(horizontal = 22.dp, vertical = 14.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(8.dp),
    ) {
        if (icon != null) {
            Icon(
                imageVector = icon,
                contentDescription = null,
                tint = if (active) palette.accent else palette.primaryText,
                modifier = Modifier.size(20.dp),
            )
        }
        Text(
            text = label,
            color = palette.primaryText,
            fontSize = 17.sp,
            fontWeight = FontWeight.SemiBold,
        )
    }
}

private data class ClockPalette(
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
