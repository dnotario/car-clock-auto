package com.carclock.auto.ui

import androidx.activity.compose.BackHandler
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.defaultMinSize
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Icon
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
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
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.carclock.auto.media.CarMediaNotificationListener
import com.carclock.auto.messaging.CarMessageSpeaker
import com.carclock.auto.messaging.CarMessageStore
import com.carclock.auto.messaging.CarMessageStore.ChannelType
import com.carclock.auto.messaging.CarMessageStore.ConversationThread
import com.carclock.auto.speech.GemmaSpeechRecognizer
import com.carclock.auto.speech.GemmaSpeechRecognizer.EnginePhase
import com.carclock.auto.speech.VoiceRecorder
import kotlinx.coroutines.delay

private sealed interface VoiceReplyPhase {
    data object Idle : VoiceReplyPhase
    data class Recording(val sourceLabel: String) : VoiceReplyPhase
    data object Transcribing : VoiceReplyPhase
    data class DraftReady(val text: String, val engineLabel: String) : VoiceReplyPhase
    data class Error(val message: String) : VoiceReplyPhase
}

/**
 * In-car SMS & WhatsApp messaging screen (Page 3 of [ClockCarScreen]).
 *
 * Reads incoming messages aloud over the car audio stream, lets the driver dictate replies via
 * the car's AAP microphone (or phone mic) using local on-device Gemma speech recognition, and
 * sends direct replies back to WhatsApp or SMS via Android's `RemoteInput` API.
 */
@Composable
internal fun MessagesPage(
    palette: ClockPalette,
    compact: Boolean = false,
    modifier: Modifier = Modifier,
) {
    val context = LocalContext.current
    val threads by CarMessageStore.conversations.collectAsState()
    val gemmaStatus by GemmaSpeechRecognizer.status.collectAsState()
    val listenerConnected by CarMediaNotificationListener.connected.collectAsState()

    var channelFilter by remember { mutableStateOf<ChannelType?>(null) }
    var openThreadKey by remember { mutableStateOf<String?>(null) }
    var feedbackBanner by remember { mutableStateOf<Pair<String, Color>?>(null) }

    val recorder = remember { VoiceRecorder() }
    var voicePhase by remember { mutableStateOf<VoiceReplyPhase>(VoiceReplyPhase.Idle) }
    var micLevel by remember { mutableFloatStateOf(0f) }

    LaunchedEffect(Unit) {
        GemmaSpeechRecognizer.ensureLoadedAsync(context)
    }

    LaunchedEffect(feedbackBanner) {
        if (feedbackBanner != null) {
            delay(4_000L)
            feedbackBanner = null
        }
    }

    DisposableEffect(Unit) {
        onDispose {
            recorder.cancel()
            CarMessageSpeaker.stop()
        }
    }

    val openThread = threads.firstOrNull { it.key == openThreadKey }
    val filteredThreads = remember(threads, channelFilter) {
        CarMessageStore.filterByChannel(threads, channelFilter)
    }

    BackHandler(enabled = openThread != null) {
        recorder.cancel()
        voicePhase = VoiceReplyPhase.Idle
        openThreadKey = null
    }

    fun startVoiceDictation() {
        CarMessageSpeaker.stop()
        if (gemmaStatus.phase == EnginePhase.NO_MODEL) {
            voicePhase = VoiceReplyPhase.Error(
                "No Gemma .litertlm model loaded yet — download or import one in CarClock Auto on your phone.",
            )
            return
        }
        micLevel = 0f
        voicePhase = VoiceReplyPhase.Recording("Opening microphone…")
        recorder.start(
            context = context,
            onLevel = { lvl -> micLevel = lvl },
            onStarted = { label -> voicePhase = VoiceReplyPhase.Recording(label) },
            onComplete = { capture ->
                micLevel = 0f
                voicePhase = VoiceReplyPhase.Transcribing
                GemmaSpeechRecognizer.transcribeWavAsync(
                    context = context,
                    wavBytes = capture.wavBytes,
                    onResult = { outcome ->
                        voicePhase = VoiceReplyPhase.DraftReady(outcome.text, outcome.engineLabel)
                    },
                    onFailure = { err ->
                        voicePhase = VoiceReplyPhase.Error(err)
                    },
                )
            },
            onError = { err ->
                micLevel = 0f
                voicePhase = VoiceReplyPhase.Error(err)
            },
        )
    }

    Column(
        modifier = modifier.fillMaxSize(),
        verticalArrangement = Arrangement.spacedBy(if (compact) 6.dp else 10.dp),
    ) {
        if (openThread != null) {
            ThreadDetailView(
                thread = openThread,
                palette = palette,
                compact = compact,
                gemmaStatus = gemmaStatus,
                voicePhase = voicePhase,
                micLevel = micLevel,
                feedbackBanner = feedbackBanner,
                onBack = {
                    recorder.cancel()
                    voicePhase = VoiceReplyPhase.Idle
                    openThreadKey = null
                },
                onReadAloud = {
                    CarMessageSpeaker.readThread(context, openThread)
                    feedbackBanner = "Reading aloud…" to palette.accent
                },
                onMarkRead = {
                    recorder.cancel()
                    CarMessageSpeaker.stop()
                    CarMessageStore.markAsRead(openThread.key)
                    voicePhase = VoiceReplyPhase.Idle
                    openThreadKey = null
                    feedbackBanner = "Marked as read" to Color(0xFF22C55E)
                },
                onStartVoice = { startVoiceDictation() },
                onFinishVoice = { recorder.finishEarly() },
                onCancelVoice = {
                    recorder.cancel()
                    voicePhase = VoiceReplyPhase.Idle
                },
                onSendText = { replyText ->
                    val ok = CarMessageStore.sendReply(context, openThread.key, replyText)
                    if (ok) {
                        voicePhase = VoiceReplyPhase.Idle
                        feedbackBanner = "Sent via ${openThread.channel.label}" to Color(0xFF22C55E)
                    } else {
                        feedbackBanner = "Could not send reply to ${openThread.appLabel}" to Color(0xFFF87171)
                    }
                },
            )
        } else {
            InboxListView(
                threads = filteredThreads,
                totalCount = threads.size,
                channelFilter = channelFilter,
                listenerEnabled = listenerConnected || CarMediaNotificationListener.isEnabled(context),
                gemmaStatus = gemmaStatus,
                feedbackBanner = feedbackBanner,
                palette = palette,
                compact = compact,
                onSelectFilter = { channelFilter = it },
                onOpenThread = { thread ->
                    voicePhase = VoiceReplyPhase.Idle
                    openThreadKey = thread.key
                },
                onReadThread = { thread ->
                    CarMessageSpeaker.readThread(context, thread)
                    feedbackBanner = "Reading ${thread.title}…" to palette.accent
                },
            )
        }
    }
}

@Composable
private fun androidx.compose.foundation.layout.ColumnScope.InboxListView(
    threads: List<ConversationThread>,
    totalCount: Int,
    channelFilter: ChannelType?,
    listenerEnabled: Boolean,
    gemmaStatus: GemmaSpeechRecognizer.EngineStatus,
    feedbackBanner: Pair<String, Color>?,
    palette: ClockPalette,
    compact: Boolean,
    onSelectFilter: (ChannelType?) -> Unit,
    onOpenThread: (ConversationThread) -> Unit,
    onReadThread: (ConversationThread) -> Unit,
) {
    Row(
        modifier = Modifier.fillMaxWidth(),
        horizontalArrangement = Arrangement.SpaceBetween,
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Row(
            horizontalArrangement = Arrangement.spacedBy(6.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            FilterChipButton("All ($totalCount)", channelFilter == null, palette, compact) { onSelectFilter(null) }
            FilterChipButton("WhatsApp", channelFilter == ChannelType.WHATSAPP, palette, compact) {
                onSelectFilter(ChannelType.WHATSAPP)
            }
            FilterChipButton("SMS", channelFilter == ChannelType.SMS, palette, compact) {
                onSelectFilter(ChannelType.SMS)
            }
        }

        val badgeColor = when (gemmaStatus.phase) {
            EnginePhase.READY -> Color(0xFF22C55E)
            EnginePhase.LOADING -> Color(0xFF38BDF8)
            EnginePhase.NO_MODEL -> Color(0xFFF59E0B)
            EnginePhase.ERROR -> Color(0xFFF87171)
        }
        val badgeText = when (gemmaStatus.phase) {
            EnginePhase.READY -> if (compact) "Gemma Ready" else "Gemma ASR Ready"
            EnginePhase.LOADING -> "Loading Gemma…"
            EnginePhase.NO_MODEL -> "Load Gemma in App"
            EnginePhase.ERROR -> "Gemma Error"
        }
        Text(
            text = feedbackBanner?.first ?: badgeText,
            color = feedbackBanner?.second ?: badgeColor,
            fontSize = if (compact) 11.sp else 12.sp,
            fontWeight = FontWeight.SemiBold,
            maxLines = 1,
            overflow = TextOverflow.Ellipsis,
        )
    }

    if (!listenerEnabled) {
        Box(
            modifier = Modifier
                .weight(1f)
                .fillMaxWidth(),
            contentAlignment = Alignment.Center,
        ) {
            Text(
                text = "Enable Notification Access in CarClock Auto on your phone to receive SMS & WhatsApp messages here.",
                color = palette.secondaryText,
                fontSize = if (compact) 13.sp else 15.sp,
                textAlign = TextAlign.Center,
            )
        }
    } else if (threads.isEmpty()) {
        Box(
            modifier = Modifier
                .weight(1f)
                .fillMaxWidth(),
            contentAlignment = Alignment.Center,
        ) {
            Column(
                horizontalAlignment = Alignment.CenterHorizontally,
                verticalArrangement = Arrangement.spacedBy(6.dp),
            ) {
                Icon(
                    imageVector = CarIcons.Chat,
                    contentDescription = null,
                    tint = palette.secondaryText,
                    modifier = Modifier.size(34.dp),
                )
                Text(
                    text = "No unread SMS or WhatsApp messages",
                    color = palette.primaryText,
                    fontSize = if (compact) 14.sp else 16.sp,
                    fontWeight = FontWeight.Medium,
                )
                Text(
                    text = "Incoming texts and WhatsApp chats appear automatically for hands-free reading and local Gemma voice replies.",
                    color = palette.secondaryText,
                    fontSize = 12.sp,
                    textAlign = TextAlign.Center,
                )
            }
        }
    } else {
        LazyColumn(
            modifier = Modifier
                .weight(1f)
                .fillMaxWidth(),
            verticalArrangement = Arrangement.spacedBy(if (compact) 6.dp else 8.dp),
            contentPadding = PaddingValues(vertical = 2.dp),
        ) {
            items(threads, key = { it.key }) { thread ->
                val accent = Color(thread.channel.accentArgb)
                val latest = thread.latestMessage
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clip(RoundedCornerShape(14.dp))
                        .background(palette.chipBg)
                        .border(1.dp, palette.border, RoundedCornerShape(14.dp))
                        .clickable { onOpenThread(thread) }
                        .padding(horizontal = if (compact) 10.dp else 14.dp, vertical = if (compact) 8.dp else 12.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(10.dp),
                ) {
                    Box(
                        modifier = Modifier
                            .size(if (compact) 36.dp else 44.dp)
                            .clip(CircleShape)
                            .background(accent.copy(alpha = 0.2f))
                            .border(1.dp, accent, CircleShape),
                        contentAlignment = Alignment.Center,
                    ) {
                        Text(
                            text = thread.title.firstOrNull()?.uppercase() ?: "?",
                            color = accent,
                            fontSize = if (compact) 15.sp else 18.sp,
                            fontWeight = FontWeight.Bold,
                        )
                    }

                    Column(modifier = Modifier.weight(1f)) {
                        Row(
                            horizontalArrangement = Arrangement.spacedBy(6.dp),
                            verticalAlignment = Alignment.CenterVertically,
                        ) {
                            Text(
                                text = thread.title,
                                color = palette.primaryText,
                                fontSize = if (compact) 14.sp else 16.sp,
                                fontWeight = FontWeight.SemiBold,
                                maxLines = 1,
                                overflow = TextOverflow.Ellipsis,
                            )
                            Text(
                                text = thread.channel.label,
                                color = accent,
                                fontSize = 11.sp,
                                fontWeight = FontWeight.SemiBold,
                            )
                        }
                        if (latest != null) {
                            val prefix = if (thread.isGroup && latest.sender.isNotBlank()) "${latest.sender}: " else ""
                            Text(
                                text = "$prefix${latest.text}",
                                color = palette.secondaryText,
                                fontSize = if (compact) 12.sp else 13.sp,
                                maxLines = 1,
                                overflow = TextOverflow.Ellipsis,
                            )
                        }
                    }

                    Box(
                        modifier = Modifier
                            .size(if (compact) 34.dp else 40.dp)
                            .clip(CircleShape)
                            .background(palette.accent.copy(alpha = 0.2f))
                            .clickable { onReadThread(thread) },
                        contentAlignment = Alignment.Center,
                    ) {
                        Icon(
                            imageVector = CarIcons.VolumeUp,
                            contentDescription = "Read aloud",
                            tint = palette.accent,
                            modifier = Modifier.size(18.dp),
                        )
                    }
                }
            }
        }
    }
}

@Composable
private fun androidx.compose.foundation.layout.ColumnScope.ThreadDetailView(
    thread: ConversationThread,
    palette: ClockPalette,
    compact: Boolean,
    gemmaStatus: GemmaSpeechRecognizer.EngineStatus,
    voicePhase: VoiceReplyPhase,
    micLevel: Float,
    feedbackBanner: Pair<String, Color>?,
    onBack: () -> Unit,
    onReadAloud: () -> Unit,
    onMarkRead: () -> Unit,
    onStartVoice: () -> Unit,
    onFinishVoice: () -> Unit,
    onCancelVoice: () -> Unit,
    onSendText: (String) -> Unit,
) {
    val accent = Color(thread.channel.accentArgb)

    // Header row
    Row(
        modifier = Modifier.fillMaxWidth(),
        horizontalArrangement = Arrangement.spacedBy(8.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        ActionPill("Back", CarIcons.ArrowBack, false, palette, compact, onBack)
        Column(modifier = Modifier.weight(1f)) {
            Text(
                text = thread.title,
                color = palette.primaryText,
                fontSize = if (compact) 14.sp else 17.sp,
                fontWeight = FontWeight.SemiBold,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis,
            )
            Text(
                text = feedbackBanner?.first ?: "${thread.channel.label} • ${gemmaStatus.detail}",
                color = feedbackBanner?.second ?: accent,
                fontSize = 11.sp,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis,
            )
        }
        ActionPill("Read", CarIcons.VolumeUp, false, palette, compact, onReadAloud)
        ActionPill("Done", CarIcons.Check, false, palette, compact, onMarkRead)
    }

    // Recent messages
    LazyColumn(
        modifier = Modifier
            .weight(1f)
            .fillMaxWidth(),
        verticalArrangement = Arrangement.spacedBy(6.dp),
        contentPadding = PaddingValues(vertical = 4.dp),
    ) {
        items(thread.messages) { msg ->
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = if (msg.fromUser) Arrangement.End else Arrangement.Start,
            ) {
                Column(
                    modifier = Modifier
                        .clip(RoundedCornerShape(12.dp))
                        .background(if (msg.fromUser) accent.copy(alpha = 0.24f) else palette.chipBg)
                        .border(1.dp, if (msg.fromUser) accent else palette.border, RoundedCornerShape(12.dp))
                        .padding(horizontal = 12.dp, vertical = 8.dp),
                ) {
                    if (!msg.fromUser && thread.isGroup && msg.sender.isNotBlank()) {
                        Text(
                            text = msg.sender,
                            color = accent,
                            fontSize = 11.sp,
                            fontWeight = FontWeight.SemiBold,
                        )
                    }
                    Text(
                        text = msg.text,
                        color = palette.primaryText,
                        fontSize = if (compact) 13.sp else 15.sp,
                    )
                }
            }
        }
    }

    // Voice reply / quick reply footer
    if (thread.canReply) {
        when (voicePhase) {
            VoiceReplyPhase.Idle -> {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    ActionPill(
                        label = if (compact) "Gemma Voice Reply" else "Speak Reply (Gemma Local)",
                        icon = CarIcons.Mic,
                        highlighted = true,
                        palette = palette,
                        compact = compact,
                        onClick = onStartVoice,
                    )
                    LazyRow(
                        modifier = Modifier.weight(1f),
                        horizontalArrangement = Arrangement.spacedBy(6.dp),
                    ) {
                        items(CarMessageStore.QUICK_REPLIES) { quick ->
                            Box(
                                modifier = Modifier
                                    .defaultMinSize(minHeight = if (compact) 38.dp else 44.dp)
                                    .clip(RoundedCornerShape(10.dp))
                                    .background(palette.chipBg)
                                    .border(1.dp, palette.border, RoundedCornerShape(10.dp))
                                    .clickable { onSendText(quick) }
                                    .padding(horizontal = 12.dp, vertical = 8.dp),
                                contentAlignment = Alignment.Center,
                            ) {
                                Text(
                                    text = quick,
                                    color = palette.primaryText,
                                    fontSize = 12.sp,
                                    maxLines = 1,
                                )
                            }
                        }
                    }
                }
            }

            is VoiceReplyPhase.Recording -> {
                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clip(RoundedCornerShape(12.dp))
                        .background(palette.chipBg)
                        .border(1.25.dp, Color(0xFFEF4444), RoundedCornerShape(12.dp))
                        .padding(10.dp),
                    verticalArrangement = Arrangement.spacedBy(6.dp),
                ) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically,
                    ) {
                        Text(
                            text = "Listening on ${voicePhase.sourceLabel}…",
                            color = Color(0xFFFCA5A5),
                            fontSize = 13.sp,
                            fontWeight = FontWeight.SemiBold,
                        )
                        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            ActionPill("Finish", CarIcons.Check, true, palette, compact, onFinishVoice)
                            ActionPill("Cancel", CarIcons.Close, false, palette, compact, onCancelVoice)
                        }
                    }
                    LinearProgressIndicator(
                        progress = { micLevel.coerceIn(0.05f, 1f) },
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(6.dp)
                            .clip(CircleShape),
                        color = Color(0xFFEF4444),
                        trackColor = palette.border,
                    )
                }
            }

            VoiceReplyPhase.Transcribing -> {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clip(RoundedCornerShape(12.dp))
                        .background(palette.chipBg)
                        .border(1.dp, palette.accent, RoundedCornerShape(12.dp))
                        .padding(12.dp),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    Text(
                        text = "Transcribing voice locally with Gemma…",
                        color = palette.accent,
                        fontSize = 14.sp,
                        fontWeight = FontWeight.SemiBold,
                    )
                    ActionPill("Cancel", CarIcons.Close, false, palette, compact, onCancelVoice)
                }
            }

            is VoiceReplyPhase.DraftReady -> {
                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clip(RoundedCornerShape(12.dp))
                        .background(palette.chipBg)
                        .border(1.25.dp, Color(0xFF22C55E), RoundedCornerShape(12.dp))
                        .padding(10.dp),
                    verticalArrangement = Arrangement.spacedBy(8.dp),
                ) {
                    Text(
                        text = "\"${voicePhase.text}\"",
                        color = palette.primaryText,
                        fontSize = if (compact) 14.sp else 16.sp,
                        fontWeight = FontWeight.SemiBold,
                    )
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically,
                    ) {
                        Text(
                            text = voicePhase.engineLabel,
                            color = Color(0xFF4ADE80),
                            fontSize = 11.sp,
                        )
                        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            ActionPill("Send", CarIcons.Send, true, palette, compact) {
                                onSendText(voicePhase.text)
                            }
                            ActionPill("Retry", CarIcons.Mic, false, palette, compact, onStartVoice)
                            ActionPill("Cancel", CarIcons.Close, false, palette, compact, onCancelVoice)
                        }
                    }
                }
            }

            is VoiceReplyPhase.Error -> {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clip(RoundedCornerShape(12.dp))
                        .background(palette.chipBg)
                        .border(1.dp, Color(0xFFF59E0B), RoundedCornerShape(12.dp))
                        .padding(10.dp),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    Text(
                        text = voicePhase.message,
                        color = Color(0xFFFBBF24),
                        fontSize = 12.sp,
                        modifier = Modifier.weight(1f).padding(end = 8.dp),
                    )
                    Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                        ActionPill("Retry", CarIcons.Mic, true, palette, compact, onStartVoice)
                        ActionPill("Close", CarIcons.Close, false, palette, compact, onCancelVoice)
                    }
                }
            }
        }
    } else {
        Text(
            text = "${thread.appLabel} did not attach a direct-reply action to this notification.",
            color = palette.secondaryText,
            fontSize = 12.sp,
        )
    }
}

@Composable
private fun FilterChipButton(
    label: String,
    selected: Boolean,
    palette: ClockPalette,
    compact: Boolean,
    onClick: () -> Unit,
) {
    Box(
        modifier = Modifier
            .defaultMinSize(minHeight = if (compact) 36.dp else 42.dp)
            .clip(CircleShape)
            .background(if (selected) palette.accent.copy(alpha = 0.24f) else palette.chipBg)
            .border(1.dp, if (selected) palette.accent else palette.border, CircleShape)
            .clickable(onClick = onClick)
            .padding(horizontal = if (compact) 12.dp else 14.dp, vertical = if (compact) 6.dp else 8.dp),
        contentAlignment = Alignment.Center,
    ) {
        Text(
            text = label,
            color = if (selected) palette.primaryText else palette.secondaryText,
            fontSize = if (compact) 12.sp else 13.sp,
            fontWeight = if (selected) FontWeight.SemiBold else FontWeight.Medium,
            maxLines = 1,
        )
    }
}

@Composable
private fun ActionPill(
    label: String,
    icon: ImageVector,
    highlighted: Boolean,
    palette: ClockPalette,
    compact: Boolean,
    onClick: () -> Unit,
) {
    Row(
        modifier = Modifier
            .defaultMinSize(minHeight = if (compact) 38.dp else 44.dp)
            .clip(RoundedCornerShape(12.dp))
            .background(if (highlighted) palette.accent.copy(alpha = 0.26f) else palette.chipBg)
            .border(1.dp, if (highlighted) palette.accent else palette.border, RoundedCornerShape(12.dp))
            .clickable(onClick = onClick)
            .padding(horizontal = if (compact) 10.dp else 14.dp, vertical = if (compact) 7.dp else 9.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(5.dp),
    ) {
        Icon(
            imageVector = icon,
            contentDescription = label,
            tint = if (highlighted) palette.accent else palette.primaryText,
            modifier = Modifier.size(if (compact) 16.dp else 18.dp),
        )
        Text(
            text = label,
            color = palette.primaryText,
            fontSize = if (compact) 12.sp else 14.sp,
            fontWeight = FontWeight.SemiBold,
            maxLines = 1,
            softWrap = false,
        )
    }
}
