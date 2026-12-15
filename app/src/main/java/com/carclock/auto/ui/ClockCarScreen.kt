package com.carclock.auto.ui

import androidx.activity.compose.BackHandler
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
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
import androidx.compose.foundation.pager.PagerState
import androidx.compose.foundation.pager.rememberPagerState
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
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
import com.carclock.auto.nav.CarNavHub
import com.carclock.auto.speech.GeminiNanoSpeechEngine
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

private const val PAGE_NAV = 0
private const val PAGE_CIELO = 1
private const val PAGE_CLOCK = 2
private const val PAGE_WEB = 3
private const val PAGE_MEDIA = 4
private const val PAGE_MESSAGES = 5
private const val PAGE_COUNT = 6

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
 * - Opens directly on **Nav** (Page 0 = Drive3D Three.js 3D Navigation with GPS & Car Mic Gemini
 *   Nano voice destination search), alongside Clock (Page 1), Web Apps / PWAs (Page 2), Media Apps
 *   & Controls (Page 3), and SMS & WhatsApp Messages with Gemini Nano voice replies (Page 4).
 * - When driving (`state.drivingRestricted`): closes/pauses parked-only web apps while keeping
 *   3D Navigation live with hands-free voice destination search and a distraction-free header.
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
    val pagerState = rememberPagerState(initialPage = PAGE_NAV, pageCount = { PAGE_COUNT })
    val scope = rememberCoroutineScope()
    var hasVisitedNav by remember { mutableStateOf(true) }
    var drivingActivePage by remember { mutableStateOf<Int?>(PAGE_NAV) }
    var navVoiceTriggerToken by remember { mutableLongStateOf(0L) }
    var navVoiceCancelToken by remember { mutableLongStateOf(0L) }
    var navVoiceListening by remember { mutableStateOf(false) }
    var navVoicePhase by remember { mutableStateOf<NavVoicePhase>(NavVoicePhase.Idle) }
    var navVoiceMicLevel by remember { mutableFloatStateOf(0f) }
    var cieloMapInsets by remember { mutableStateOf(CarNavHub.MapSafeInsets.Zero) }
    val activeWebApp by WebAppStore.activeCarWebApp.collectAsState()
    val unreadMessages by CarMessageStore.conversations.collectAsState()
    val openNavToken by CarNavHub.openNavTabToken.collectAsState()
    var lastHandledNavToken by remember { mutableLongStateOf(0L) }

    LaunchedEffect(Unit) {
        while (true) {
            nowMillis = System.currentTimeMillis()
            val delayMs = (1000L - (nowMillis % 1000L)).coerceIn(50L, 1000L)
            delay(delayMs)
        }
    }

    LaunchedEffect(pagerState.currentPage) {
        if (pagerState.currentPage == PAGE_NAV || pagerState.currentPage == PAGE_CIELO) {
            hasVisitedNav = true
        }
    }

    LaunchedEffect(state.drivingRestricted) {
        if (state.drivingRestricted) {
            if (activeWebApp != null) {
                WebAppStore.closeCarWebApp()
            }
            // Keep live 3D navigation or Cielo running seamlessly when shifting from Park into Drive
            drivingActivePage = when (pagerState.currentPage) {
                PAGE_NAV -> PAGE_NAV
                PAGE_CIELO -> PAGE_CIELO
                else -> null
            }
        } else {
            val resumePage = drivingActivePage
            if (resumePage != null) {
                pagerState.scrollToPage(resumePage)
                drivingActivePage = null
            }
        }
    }

    LaunchedEffect(openNavToken) {
        if (openNavToken > lastHandledNavToken) {
            lastHandledNavToken = openNavToken
            hasVisitedNav = true
            WebAppStore.closeCarWebApp()
            if (state.drivingRestricted) {
                if (drivingActivePage != PAGE_CIELO) {
                    drivingActivePage = PAGE_NAV
                }
            } else if (pagerState.currentPage != PAGE_CIELO) {
                pagerState.animateScrollToPage(PAGE_NAV)
            }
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
        val wideHeader = maxWidth >= 1040.dp && !compact
        val openWebApp = activeWebApp
        val showingWebApp = !state.drivingRestricted && openWebApp != null
        val navActive = !showingWebApp && (
            (!state.drivingRestricted && pagerState.currentPage == PAGE_NAV) ||
                (state.drivingRestricted && drivingActivePage == PAGE_NAV)
            )
        val cieloActive = !showingWebApp && (
            (!state.drivingRestricted && pagerState.currentPage == PAGE_CIELO) ||
                (state.drivingRestricted && drivingActivePage == PAGE_CIELO)
            )
        val mapActive = navActive || cieloActive

        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(
                    start = if (cieloActive) 0.dp else if (compact) 10.dp else 20.dp,
                    end = if (cieloActive) 0.dp else if (compact) 10.dp else 20.dp,
                    top = if (compact) 6.dp else if (cieloActive) 8.dp else 12.dp,
                    bottom = if (cieloActive) 0.dp else if (compact) 6.dp else 12.dp,
                ),
        ) {
            // Top bar: tab switcher when parked, distraction-free driving header during Nav or Cielo
            if (!state.drivingRestricted) {
                Box(
                    modifier = Modifier.padding(
                        horizontal = if (cieloActive) if (compact) 10.dp else 16.dp else 0.dp,
                    ),
                ) {
                    ParkedTopBar(
                        state = state,
                        pagerState = pagerState,
                        unreadCount = unreadMessages.size,
                        voiceListening = navVoiceListening,
                        palette = palette,
                        compact = compact,
                        wideHeader = wideHeader,
                        onSelectPage = { target ->
                            scope.launch { pagerState.scrollToPage(target) }
                        },
                        onVoiceSearch = { navVoiceTriggerToken++ },
                        onExitToCar = onExitToCar,
                    )
                }
                Spacer(Modifier.height(if (compact) 4.dp else 8.dp))
            } else if (drivingActivePage != null) {
                Box(
                    modifier = Modifier.padding(
                        horizontal = if (cieloActive) if (compact) 10.dp else 16.dp else 0.dp,
                    ),
                ) {
                    DrivingNavTopBar(
                        cieloMode = drivingActivePage == PAGE_CIELO,
                        speedKmh = state.speedKmh,
                        nightMode = state.nightMode,
                        voiceListening = navVoiceListening,
                        palette = palette,
                        compact = compact,
                        onToggleCieloMode = {
                            drivingActivePage = if (drivingActivePage == PAGE_CIELO) PAGE_NAV else PAGE_CIELO
                        },
                        onVoiceSearch = { navVoiceTriggerToken++ },
                        onPauseNav = { drivingActivePage = null },
                        onExitToCar = onExitToCar,
                    )
                }
                Spacer(Modifier.height(if (compact) 4.dp else 6.dp))
            }

            // Main content area: persistent Drive3D Navigation layer shared by Nav and Cielo tabs
            Box(
                modifier = Modifier
                    .weight(1f)
                    .fillMaxWidth(),
            ) {
                if (state.drivingRestricted) {
                    if (drivingActivePage == null) {
                        DrivingPausedView(
                            now = now,
                            use24Hour = use24Hour,
                            speedKmh = state.speedKmh,
                            palette = palette,
                            onOpenNavigation = {
                                hasVisitedNav = true
                                drivingActivePage = PAGE_NAV
                            },
                            onOpenCielo = {
                                hasVisitedNav = true
                                drivingActivePage = PAGE_CIELO
                            },
                            onExitToCar = onExitToCar,
                        )
                    }
                } else {
                    ParkedPagerBody(
                        now = now,
                        pagerState = pagerState,
                        palette = palette,
                        compact = compact,
                        style = style,
                        use24Hour = use24Hour,
                        showSeconds = showSeconds,
                        onOpenWebApp = { WebAppStore.openOnCarScreen(it) },
                        onToggleStyle = {
                            style = if (style == ClockStyle.DIGITAL) ClockStyle.ANALOG else ClockStyle.DIGITAL
                        },
                        onToggle24Hour = { use24Hour = !use24Hour },
                        onToggleSeconds = { showSeconds = !showSeconds },
                        onSelectPage = { target ->
                            scope.launch { pagerState.scrollToPage(target) }
                        },
                    )
                }

                // Keep Drive3D WebView mounted so active routes survive Nav/Cielo & Park/Drive switches
                if (hasVisitedNav) {
                    NavigationPage(
                        nightMode = state.nightMode,
                        active = mapActive,
                        roundedCorners = !compact && !cieloActive,
                        voiceTriggerToken = navVoiceTriggerToken,
                        voiceCancelToken = navVoiceCancelToken,
                        palette = palette,
                        compact = compact,
                        safeInsets = if (cieloActive) cieloMapInsets else CarNavHub.MapSafeInsets.Zero,
                        showVoiceBanner = !cieloActive,
                        onVoiceListeningChanged = { listening -> navVoiceListening = listening },
                        onVoiceStateChanged = { phase, level ->
                            navVoicePhase = phase
                            navVoiceMicLevel = level
                        },
                        modifier = if (mapActive) Modifier.fillMaxSize() else Modifier.size(0.dp),
                    )
                }

                // Cielo spatial overlay (floating rail, Media/Messages deck, overlapping windows) over live 3D map
                if (cieloActive) {
                    CieloDashboardOverlay(
                        nightMode = state.nightMode,
                        drivingRestricted = state.drivingRestricted,
                        navVoicePhase = navVoicePhase,
                        navVoiceMicLevel = navVoiceMicLevel,
                        onTriggerNavVoice = { navVoiceTriggerToken++ },
                        onFinishNavVoice = { GeminiNanoSpeechEngine.finishDictation() },
                        onCancelNavVoice = { navVoiceCancelToken++ },
                        onSafeInsetsChanged = { insets -> cieloMapInsets = insets },
                        modifier = Modifier.fillMaxSize(),
                    )
                }
            }
        }

        if (!state.drivingRestricted && openWebApp != null) {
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

@Composable
private fun ParkedTopBar(
    state: CarUiState,
    pagerState: PagerState,
    unreadCount: Int,
    voiceListening: Boolean,
    palette: ClockPalette,
    compact: Boolean,
    wideHeader: Boolean,
    onSelectPage: (Int) -> Unit,
    onVoiceSearch: () -> Unit,
    onExitToCar: (() -> Unit)?,
) {
    Row(
        modifier = Modifier.fillMaxWidth(),
        horizontalArrangement = Arrangement.spacedBy(if (compact) 4.dp else 8.dp),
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

        Box(
            modifier = Modifier.weight(1f),
            contentAlignment = Alignment.Center,
        ) {
            CarPageSwitcher(
                currentPage = pagerState.currentPage,
                unreadCount = unreadCount,
                palette = palette,
                compact = compact,
                onSelectPage = onSelectPage,
            )
        }

        Row(
            horizontalArrangement = Arrangement.spacedBy(if (compact) 4.dp else 8.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            if (pagerState.currentPage == PAGE_NAV) {
                CarPillButton(
                    label = if (voiceListening) "Stop" else if (wideHeader) "Voice" else "Mic",
                    active = voiceListening,
                    palette = palette,
                    compact = compact,
                    icon = CarIcons.Mic,
                    onClick = onVoiceSearch,
                )
            }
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
    }
}

@Composable
private fun DrivingNavTopBar(
    cieloMode: Boolean,
    speedKmh: Int?,
    nightMode: Boolean,
    voiceListening: Boolean,
    palette: ClockPalette,
    compact: Boolean,
    onToggleCieloMode: () -> Unit,
    onVoiceSearch: () -> Unit,
    onPauseNav: () -> Unit,
    onExitToCar: (() -> Unit)?,
) {
    Row(
        modifier = Modifier.fillMaxWidth(),
        horizontalArrangement = Arrangement.SpaceBetween,
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Row(
            horizontalArrangement = Arrangement.spacedBy(if (compact) 6.dp else 10.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            StatusBadge(
                icon = if (cieloMode) CarIcons.Dashboard else CarIcons.Navigation,
                label = if (speedKmh != null && speedKmh > 0) {
                    if (cieloMode) "CIELO  •  $speedKmh km/h" else "NAV  •  $speedKmh km/h"
                } else {
                    if (cieloMode) "CIELO" else "NAVIGATION"
                },
                accent = Color(0xFF38BDF8),
                surface = palette.chipBg,
                textColor = palette.primaryText,
                compact = compact,
            )
            if (!compact) {
                StatusBadge(
                    icon = if (nightMode) CarIcons.NightsStay else CarIcons.WbSunny,
                    label = if (nightMode) "NIGHT" else "DAY",
                    accent = palette.accent,
                    surface = palette.chipBg,
                    textColor = palette.secondaryText,
                    compact = true,
                )
            }
        }

        Row(
            horizontalArrangement = Arrangement.spacedBy(if (compact) 6.dp else 10.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            CarPillButton(
                label = if (cieloMode) "Classic Nav" else "Cielo",
                active = cieloMode,
                palette = palette,
                compact = compact,
                icon = if (cieloMode) CarIcons.Navigation else CarIcons.Dashboard,
                onClick = onToggleCieloMode,
            )
            if (!cieloMode) {
                CarPillButton(
                    label = if (voiceListening) "Listening…" else if (compact) "Speak" else "Voice Dest",
                    active = true,
                    palette = palette,
                    compact = compact,
                    icon = CarIcons.Mic,
                    onClick = onVoiceSearch,
                )
            }
            CarPillButton(
                label = "Park Gate",
                active = false,
                palette = palette,
                compact = compact,
                icon = CarIcons.DirectionsCar,
                onClick = onPauseNav,
            )
            if (onExitToCar != null) {
                CarPillButton(
                    label = if (compact) "Exit" else "Exit to Car",
                    active = false,
                    palette = palette,
                    compact = compact,
                    icon = CarIcons.ExitToApp,
                    onClick = onExitToCar,
                )
            }
        }
    }
}

@Composable
private fun ParkedPagerBody(
    now: ZonedDateTime,
    pagerState: PagerState,
    palette: ClockPalette,
    compact: Boolean,
    style: ClockStyle,
    use24Hour: Boolean,
    showSeconds: Boolean,
    onOpenWebApp: (WebApp) -> Unit,
    onToggleStyle: () -> Unit,
    onToggle24Hour: () -> Unit,
    onToggleSeconds: () -> Unit,
    onSelectPage: (Int) -> Unit,
) {
    Column(
        modifier = Modifier.fillMaxSize(),
        verticalArrangement = Arrangement.SpaceBetween,
    ) {
        // Disable horizontal swipe on Nav and Cielo so map panning & Cielo card gestures never fight the pager
        HorizontalPager(
            state = pagerState,
            userScrollEnabled = pagerState.currentPage != PAGE_NAV && pagerState.currentPage != PAGE_CIELO,
            modifier = Modifier
                .weight(1f)
                .fillMaxWidth(),
        ) { page ->
            when (page) {
                // Persistent NavigationPage (and CieloDashboardOverlay on PAGE_CIELO) overlays these slots
                PAGE_NAV, PAGE_CIELO -> Box(modifier = Modifier.fillMaxSize())

                PAGE_CLOCK -> Column(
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

                PAGE_WEB -> WebAppsPage(
                    palette = palette,
                    compact = compact,
                    onOpenWebApp = onOpenWebApp,
                    modifier = Modifier.fillMaxSize(),
                )

                PAGE_MEDIA -> MediaAppsPage(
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

        // Bottom page indicator (hidden on Nav & Cielo so the 3D map gets full vertical screen space)
        if (pagerState.currentPage != PAGE_NAV && pagerState.currentPage != PAGE_CIELO) {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(top = if (compact) 4.dp else 8.dp),
                horizontalArrangement = Arrangement.spacedBy(6.dp, Alignment.CenterHorizontally),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                repeat(PAGE_COUNT) { idx ->
                    val active = pagerState.currentPage == idx
                    Box(
                        modifier = Modifier
                            .clip(CircleShape)
                            .clickable { onSelectPage(idx) }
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
                        PAGE_CLOCK -> "Tap Nav or Cielo for 3D Maps, or swipe Web, Media & Messages"
                        PAGE_WEB -> "Swipe for Clock, Media or Messages"
                        PAGE_MEDIA -> "Swipe for Web Apps or Messages"
                        else -> "SMS & WhatsApp with Gemini Nano ASR"
                    },
                    color = palette.secondaryText,
                    fontSize = 12.sp,
                    fontWeight = FontWeight.Medium,
                )
            }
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
            .horizontalScroll(rememberScrollState())
            .padding(if (compact) 3.dp else 4.dp),
        horizontalArrangement = Arrangement.spacedBy(if (compact) 2.dp else 4.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        CarPageTab(
            label = "Nav",
            icon = CarIcons.Navigation,
            selected = currentPage == PAGE_NAV,
            palette = palette,
            compact = compact,
            onClick = { onSelectPage(PAGE_NAV) },
        )
        CarPageTab(
            label = "Cielo",
            icon = CarIcons.Dashboard,
            selected = currentPage == PAGE_CIELO,
            palette = palette,
            compact = compact,
            onClick = { onSelectPage(PAGE_CIELO) },
        )
        CarPageTab(
            label = "Clock",
            icon = CarIcons.AccessTime,
            selected = currentPage == PAGE_CLOCK,
            palette = palette,
            compact = compact,
            onClick = { onSelectPage(PAGE_CLOCK) },
        )
        CarPageTab(
            label = "Web",
            icon = CarIcons.Globe,
            selected = currentPage == PAGE_WEB,
            palette = palette,
            compact = compact,
            onClick = { onSelectPage(PAGE_WEB) },
        )
        CarPageTab(
            label = "Media",
            icon = CarIcons.MusicNote,
            selected = currentPage == PAGE_MEDIA,
            palette = palette,
            compact = compact,
            onClick = { onSelectPage(PAGE_MEDIA) },
        )
        CarPageTab(
            label = if (unreadCount > 0) "Msgs ($unreadCount)" else "Msgs",
            icon = CarIcons.Chat,
            selected = currentPage == PAGE_MESSAGES,
            palette = palette,
            compact = compact,
            onClick = { onSelectPage(PAGE_MESSAGES) },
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
            .defaultMinSize(minHeight = if (compact) 36.dp else 42.dp)
            .clip(CircleShape)
            .background(if (selected) palette.accent.copy(alpha = 0.24f) else Color.Transparent)
            .clickable(onClick = onClick)
            .padding(
                horizontal = if (compact) 8.dp else 14.dp,
                vertical = if (compact) 5.dp else 8.dp,
            ),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(if (compact) 3.dp else 6.dp),
    ) {
        Icon(
            imageVector = icon,
            contentDescription = null,
            tint = if (selected) palette.accent else palette.secondaryText,
            modifier = Modifier.size(if (compact) 14.dp else 17.dp),
        )
        Text(
            text = label,
            color = if (selected) palette.primaryText else palette.secondaryText,
            fontSize = if (compact) 12.sp else 14.sp,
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
    onOpenNavigation: () -> Unit,
    onOpenCielo: () -> Unit,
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
                text = "Shift into Park to resume Clock, Web, Media & Messages",
                color = palette.secondaryText,
                fontSize = 18.sp,
                textAlign = TextAlign.Center,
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
            Spacer(Modifier.height(4.dp))
            Row(
                horizontalArrangement = Arrangement.spacedBy(12.dp),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                CarPillButton(
                    label = "Open 3D Navigation",
                    active = true,
                    palette = palette,
                    icon = CarIcons.Navigation,
                    onClick = onOpenNavigation,
                )
                CarPillButton(
                    label = "Open Cielo",
                    active = true,
                    palette = palette,
                    icon = CarIcons.Dashboard,
                    onClick = onOpenCielo,
                )
            }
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
