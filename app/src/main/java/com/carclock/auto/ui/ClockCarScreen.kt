package com.carclock.auto.ui

import androidx.activity.compose.BackHandler
import androidx.compose.animation.Crossfade
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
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
import androidx.compose.foundation.pager.HorizontalPager
import androidx.compose.foundation.pager.rememberPagerState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableLongStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.platform.LocalViewConfiguration
import androidx.compose.ui.platform.ViewConfiguration
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.carclock.auto.car.CarUiState
import com.carclock.auto.launcher.WebAppStore
import com.carclock.auto.launcher.WebAppStore.WebApp
import com.carclock.auto.messaging.CarMessageStore
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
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
 * Raises Compose's `touchSlop` to 28dp for car touchscreens so slight finger jitter during a tap
 * never gets stolen by [HorizontalPager] as a swipe gesture, keeping every button responsive.
 */
private class CarViewConfiguration(
    private val base: ViewConfiguration,
    override val touchSlop: Float,
) : ViewConfiguration by base

/**
 * The custom UI projected to the car's screen over the Android Auto protocol.
 *
 * - When parked (`!state.drivingRestricted`): renders a 4-page swipeable experience:
 *   Page 0 = Clock (Digital/Analog), Page 1 = First-class Web Apps / PWAs,
 *   Page 2 = Media Apps & Controls (`MediaBrowserService` + `MediaSessionManager`),
 *   Page 3 = SMS & WhatsApp Messages with local Gemma speech recognition voice replies.
 * - When driving (`state.drivingRestricted`): closes/pauses active web media and locks to a
 *   distraction-free notice until parked.
 */
@Composable
fun ClockCarScreen(
    state: CarUiState,
    onExitToCar: (() -> Unit)? = null,
) {
    val baseConfig = LocalViewConfiguration.current
    val density = LocalDensity.current
    val carConfig = remember(baseConfig, density) {
        val carSlopPx = maxOf(baseConfig.touchSlop, with(density) { 28.dp.toPx() })
        CarViewConfiguration(baseConfig, carSlopPx)
    }

    CompositionLocalProvider(LocalViewConfiguration provides carConfig) {
        ClockCarScreenContent(state = state, onExitToCar = onExitToCar)
    }
}

@Composable
private fun ClockCarScreenContent(
    state: CarUiState,
    onExitToCar: (() -> Unit)?,
) {
    var nowMillis by remember { mutableLongStateOf(System.currentTimeMillis()) }
    var use24Hour by remember { mutableStateOf(false) }
    var showSeconds by remember { mutableStateOf(true) }
    var style by remember { mutableStateOf(ClockStyle.DIGITAL) }
    val activeWebApp by WebAppStore.activeCarWebApp.collectAsState()
    val unreadMessages by CarMessageStore.conversations.collectAsState()

    LaunchedEffect(Unit) {
        while (true) {
            nowMillis = System.currentTimeMillis()
            val delayMs = (1000L - (nowMillis % 1000L)).coerceIn(50L, 1000L)
            delay(delayMs)
        }
    }

    LaunchedEffect(state.drivingRestricted) {
        if (state.drivingRestricted && activeWebApp != null) {
            WebAppStore.closeCarWebApp()
        }
    }

    val now = remember(nowMillis) {
        Instant.ofEpochMilli(nowMillis).atZone(ZoneId.systemDefault())
    }

    val palette = if (state.nightMode) NightPalette else DayPalette

    BoxWithConstraints(
        modifier = Modifier
            .fillMaxSize()
            .background(Brush.verticalGradient(listOf(palette.bgTop, palette.bgBottom))),
    ) {
        val compact = maxHeight < 460.dp || maxWidth < 880.dp
        val wideHeader = maxWidth >= 980.dp && !compact
        val openWebApp = activeWebApp
        if (!state.drivingRestricted && openWebApp != null) {
            BackHandler { WebAppStore.closeCarWebApp() }
            WebAppBrowserOverlay(
                app = openWebApp,
                palette = palette,
                compact = compact,
                paused = state.drivingRestricted,
                onClose = { WebAppStore.closeCarWebApp() },
            )
        } else {
            Box(
                modifier = Modifier
                    .fillMaxSize()
                    .padding(
                        horizontal = if (compact) 12.dp else 24.dp,
                        vertical = if (compact) 8.dp else 16.dp,
                    ),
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
                            unreadCount = unreadMessages.size,
                            palette = palette,
                            compact = compact,
                            wideHeader = wideHeader,
                            style = style,
                            use24Hour = use24Hour,
                            showSeconds = showSeconds,
                            onOpenWebApp = { WebAppStore.openOnCarScreen(it) },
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
    }
}

@Composable
private fun ParkedClockView(
    now: ZonedDateTime,
    state: CarUiState,
    unreadCount: Int,
    palette: ClockPalette,
    compact: Boolean,
    wideHeader: Boolean,
    style: ClockStyle,
    use24Hour: Boolean,
    showSeconds: Boolean,
    onOpenWebApp: (WebApp) -> Unit,
    onToggleStyle: () -> Unit,
    onToggle24Hour: () -> Unit,
    onToggleSeconds: () -> Unit,
    onExitToCar: (() -> Unit)?,
) {
    val pagerState = rememberPagerState(initialPage = 0, pageCount = { 4 })
    val scope = rememberCoroutineScope()

    Column(
        modifier = Modifier.fillMaxSize(),
        verticalArrangement = Arrangement.SpaceBetween,
    ) {
        // Unified top bar: responsive status badge, 4-page switcher (Clock | Web | Media | Msgs), and Exit button
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Row(
                horizontalArrangement = Arrangement.spacedBy(if (compact) 4.dp else 8.dp),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                StatusBadge(
                    icon = CarIcons.LocalParking,
                    label = if (wideHeader) "PARKED" else "P",
                    accent = Color(0xFF22C55E),
                    surface = palette.chipBg,
                    textColor = palette.primaryText,
                    compact = compact,
                )
                if (wideHeader) {
                    StatusBadge(
                        icon = if (state.nightMode) CarIcons.NightsStay else CarIcons.WbSunny,
                        label = if (state.nightMode) "NIGHT" else "DAY",
                        accent = palette.accent,
                        surface = palette.chipBg,
                        textColor = palette.secondaryText,
                        compact = false,
                    )
                }
            }

            CarPageSwitcher(
                currentPage = pagerState.currentPage,
                unreadCount = unreadCount,
                palette = palette,
                compact = compact,
                onSelectPage = { target ->
                    scope.launch { pagerState.animateScrollToPage(target) }
                },
            )

            if (onExitToCar != null) {
                CarPillButton(
                    label = if (wideHeader) "Exit to Car" else "Exit",
                    active = false,
                    palette = palette,
                    compact = compact,
                    icon = CarIcons.ExitToApp,
                    onClick = onExitToCar,
                )
            }
        }

        // Swipeable main area: Page 0 = Clock, Page 1 = Web Apps, Page 2 = Media, Page 3 = Messages
        HorizontalPager(
            state = pagerState,
            modifier = Modifier
                .weight(1f)
                .fillMaxWidth(),
        ) { page ->
            when (page) {
                0 -> Column(
                    modifier = Modifier.fillMaxSize(),
                    verticalArrangement = Arrangement.SpaceBetween,
                ) {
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
                                compact = compact,
                            )
                        } else {
                            AnalogClockDisplay(
                                now = now,
                                showSeconds = showSeconds,
                                palette = palette,
                            )
                        }
                    }

                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(
                            if (compact) 10.dp else 14.dp,
                            Alignment.CenterHorizontally,
                        ),
                        verticalAlignment = Alignment.CenterVertically,
                    ) {
                        CarPillButton(
                            label = if (style == ClockStyle.DIGITAL) "Analog Face" else "Digital Face",
                            active = true,
                            palette = palette,
                            compact = compact,
                            icon = CarIcons.AccessTime,
                            onClick = onToggleStyle,
                        )
                        if (style == ClockStyle.DIGITAL) {
                            CarPillButton(
                                label = if (use24Hour) "24-Hour" else "12-Hour",
                                active = use24Hour,
                                palette = palette,
                                compact = compact,
                                onClick = onToggle24Hour,
                            )
                        }
                        CarPillButton(
                            label = if (showSeconds) "Seconds: On" else "Seconds: Off",
                            active = showSeconds,
                            palette = palette,
                            compact = compact,
                            onClick = onToggleSeconds,
                        )
                    }
                }

                1 -> WebAppsPage(
                    palette = palette,
                    compact = compact,
                    onOpenWebApp = onOpenWebApp,
                    modifier = Modifier.fillMaxSize(),
                )

                2 -> MediaAppsPage(
                    palette = palette,
                    compact = compact,
                    modifier = Modifier.fillMaxSize(),
                )

                else -> MessagesPage(
                    palette = palette,
                    compact = compact,
                    modifier = Modifier.fillMaxSize(),
                )
            }
        }

        // Bottom swipe page indicator (dots are clickable too)
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(top = if (compact) 4.dp else 8.dp),
            horizontalArrangement = Arrangement.spacedBy(6.dp, Alignment.CenterHorizontally),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            repeat(4) { idx ->
                val active = pagerState.currentPage == idx
                Box(
                    modifier = Modifier
                        .clip(CircleShape)
                        .clickable { scope.launch { pagerState.animateScrollToPage(idx) } }
                        .padding(horizontal = 4.dp, vertical = 6.dp),
                ) {
                    Box(
                        modifier = Modifier
                            .size(width = if (active) 22.dp else 9.dp, height = 9.dp)
                            .clip(CircleShape)
                            .background(if (active) palette.accent else palette.border),
                    )
                }
            }
            Spacer(Modifier.width(6.dp))
            Text(
                text = when (pagerState.currentPage) {
                    0 -> "Swipe left for Web, Media & Messages"
                    1 -> "Swipe for Clock, Media or Messages"
                    2 -> "Swipe for Web Apps or Messages"
                    else -> "SMS & WhatsApp with Gemini Nano ASR"
                },
                color = palette.secondaryText,
                fontSize = 12.sp,
                fontWeight = FontWeight.Medium,
            )
        }
    }
}

@Composable
private fun CarPageSwitcher(
    currentPage: Int,
    unreadCount: Int,
    palette: ClockPalette,
    compact: Boolean,
    onSelectPage: (Int) -> Unit,
) {
    Row(
        modifier = Modifier
            .clip(CircleShape)
            .background(palette.chipBg)
            .border(1.25.dp, palette.border, CircleShape)
            .padding(if (compact) 3.dp else 4.dp),
        horizontalArrangement = Arrangement.spacedBy(if (compact) 2.dp else 4.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        CarPageTab(
            label = "Clock",
            icon = CarIcons.AccessTime,
            selected = currentPage == 0,
            palette = palette,
            compact = compact,
            onClick = { onSelectPage(0) },
        )
        CarPageTab(
            label = "Web",
            icon = CarIcons.Globe,
            selected = currentPage == 1,
            palette = palette,
            compact = compact,
            onClick = { onSelectPage(1) },
        )
        CarPageTab(
            label = "Media",
            icon = CarIcons.MusicNote,
            selected = currentPage == 2,
            palette = palette,
            compact = compact,
            onClick = { onSelectPage(2) },
        )
        CarPageTab(
            label = if (unreadCount > 0) "Msgs ($unreadCount)" else "Msgs",
            icon = CarIcons.Chat,
            selected = currentPage == 3,
            palette = palette,
            compact = compact,
            onClick = { onSelectPage(3) },
        )
    }
}

@Composable
private fun CarPageTab(
    label: String,
    icon: androidx.compose.ui.graphics.vector.ImageVector,
    selected: Boolean,
    palette: ClockPalette,
    compact: Boolean,
    onClick: () -> Unit,
) {
    Row(
        modifier = Modifier
            .defaultMinSize(minHeight = if (compact) 38.dp else 44.dp)
            .clip(CircleShape)
            .background(if (selected) palette.accent.copy(alpha = 0.24f) else Color.Transparent)
            .clickable(onClick = onClick)
            .padding(
                horizontal = if (compact) 10.dp else 16.dp,
                vertical = if (compact) 6.dp else 8.dp,
            ),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(if (compact) 4.dp else 6.dp),
    ) {
        Icon(
            imageVector = icon,
            contentDescription = null,
            tint = if (selected) palette.accent else palette.secondaryText,
            modifier = Modifier.size(if (compact) 15.dp else 18.dp),
        )
        Text(
            text = label,
            color = if (selected) palette.primaryText else palette.secondaryText,
            fontSize = if (compact) 12.sp else 15.sp,
            fontWeight = if (selected) FontWeight.SemiBold else FontWeight.Medium,
            maxLines = 1,
            softWrap = false,
        )
    }
}

@Composable
private fun DigitalClockDisplay(
    now: ZonedDateTime,
    use24Hour: Boolean,
    showSeconds: Boolean,
    palette: ClockPalette,
    compact: Boolean = false,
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
        compact && showSeconds -> 56.sp
        compact -> 68.sp
        showSeconds -> 104.sp
        else -> 124.sp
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
                    color = palette.accent,
                    fontSize = if (compact) 20.sp else 32.sp,
                    fontWeight = FontWeight.SemiBold,
                    modifier = Modifier.padding(bottom = if (compact) 8.dp else 16.dp),
                )
            }
        }
        Spacer(Modifier.height(if (compact) 4.dp else 10.dp))
        Text(
            text = dateText,
            color = palette.secondaryText,
            fontSize = if (compact) 16.sp else 24.sp,
            fontWeight = FontWeight.Medium,
            textAlign = TextAlign.Center,
            maxLines = 1,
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
    compact: Boolean = false,
) {
    Row(
        modifier = Modifier
            .clip(CircleShape)
            .background(surface)
            .padding(
                horizontal = if (compact) 10.dp else 14.dp,
                vertical = if (compact) 6.dp else 8.dp,
            ),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(if (compact) 4.dp else 6.dp),
    ) {
        Icon(icon, contentDescription = null, tint = accent, modifier = Modifier.size(if (compact) 16.dp else 18.dp))
        Text(
            text = label,
            color = textColor,
            fontSize = if (compact) 12.sp else 14.sp,
            fontWeight = FontWeight.SemiBold,
            maxLines = 1,
            softWrap = false,
        )
    }
}

@Composable
private fun CarPillButton(
    label: String,
    active: Boolean,
    palette: ClockPalette,
    compact: Boolean = false,
    icon: androidx.compose.ui.graphics.vector.ImageVector? = null,
    onClick: () -> Unit,
) {
    val bg = if (active) palette.accent.copy(alpha = 0.22f) else palette.chipBg
    val border = if (active) palette.accent else palette.border
    val corner = if (compact) 12.dp else 16.dp
    Row(
        modifier = Modifier
            .defaultMinSize(minHeight = if (compact) 40.dp else 48.dp)
            .clip(RoundedCornerShape(corner))
            .background(bg)
            .border(1.5.dp, border, RoundedCornerShape(corner))
            .clickable(onClick = onClick)
            .padding(
                horizontal = if (compact) 14.dp else 22.dp,
                vertical = if (compact) 8.dp else 14.dp,
            ),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(if (compact) 6.dp else 8.dp),
    ) {
        if (icon != null) {
            Icon(
                imageVector = icon,
                contentDescription = null,
                tint = if (active) palette.accent else palette.primaryText,
                modifier = Modifier.size(if (compact) 16.dp else 20.dp),
            )
        }
        Text(
            text = label,
            color = palette.primaryText,
            fontSize = if (compact) 14.sp else 17.sp,
            fontWeight = FontWeight.SemiBold,
            maxLines = 1,
            softWrap = false,
        )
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
