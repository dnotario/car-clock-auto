package com.carclock.auto.ui

import androidx.compose.animation.animateColorAsState
import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.tween
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.gestures.detectDragGestures
import androidx.compose.foundation.gestures.detectVerticalDragGestures
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.defaultMinSize
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Icon
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.carclock.auto.messaging.CarMessageStore
import com.carclock.auto.messaging.CarMessageStore.ChannelType
import com.carclock.auto.messaging.CarMessageStore.ConversationThread
import com.carclock.auto.speech.GeminiNanoSpeechEngine
import com.carclock.auto.speech.GeminiNanoSpeechEngine.EnginePhase
import kotlin.math.abs

internal sealed interface CieloVoiceReplyPhase {
    data object Idle : CieloVoiceReplyPhase
    data class Streaming(
        val threadKey: String,
        val threadTitle: String,
        val sourceLabel: String,
        val modeLabel: String,
        val liveText: String,
    ) : CieloVoiceReplyPhase

    data class Polishing(
        val threadKey: String,
        val threadTitle: String,
        val rawText: String,
    ) : CieloVoiceReplyPhase

    data class DraftReady(
        val threadKey: String,
        val threadTitle: String,
        val text: String,
        val cleanedByNano: Boolean,
    ) : CieloVoiceReplyPhase

    data class Error(
        val threadKey: String,
        val message: String,
    ) : CieloVoiceReplyPhase
}

/**
 * Floating Cielo Heads-Up incoming message notification banner that springs down at the top edge
 * over the live 3D map whenever a new SMS or WhatsApp message arrives.
 *
 * Includes live 1:1 swipe-up-to-dismiss follow-through, live Speaking/Stop feedback while reading
 * aloud, car-safe 44dp+ hit targets, and a subtle countdown hairline at the bottom edge.
 */
@Composable
internal fun CieloMessageHeadsUpBanner(
    thread: ConversationThread,
    isSpeakingThisThread: Boolean,
    autoDismissDurationMs: Long,
    tokens: CieloTokens,
    compact: Boolean,
    onToggleListen: () -> Unit,
    onVoiceReply: () -> Unit,
    onOpenThread: () -> Unit,
    onDismiss: () -> Unit,
    modifier: Modifier = Modifier,
) {
    val channelAccent = channelAccentForMode(thread.channel, tokens)
    val latest = thread.latestMessage
    val shape = RoundedCornerShape(CieloShape.BannerRadius)

    var dragY by remember(thread.key) { mutableFloatStateOf(0f) }
    val animatedDragY by animateFloatAsState(
        targetValue = dragY,
        animationSpec = CieloMotion.snappySpring(),
        label = "cieloHeadsUpDragY",
    )

    var countdownTarget by remember(thread.key, thread.lastTimeMs) { mutableFloatStateOf(1f) }
    LaunchedEffect(thread.key, thread.lastTimeMs, isSpeakingThisThread) {
        countdownTarget = if (isSpeakingThisThread) 1f else 0f
    }
    val countdownProgress by animateFloatAsState(
        targetValue = countdownTarget,
        animationSpec = if (isSpeakingThisThread) {
            CieloMotion.snappySpring()
        } else {
            tween(durationMillis = autoDismissDurationMs.toInt().coerceAtLeast(1000), easing = LinearEasing)
        },
        label = "cieloHeadsUpCountdown",
    )

    Column(
        modifier = modifier
            .widthIn(max = 700.dp)
            .graphicsLayer {
                translationY = animatedDragY.coerceAtMost(14f)
                alpha = (1f - (-animatedDragY / 130f).coerceIn(0f, 0.7f))
            }
            .cieloStainedGlass(
                shape = shape,
                baseColor = tokens.bannerSurface,
                accentColor = channelAccent,
                tokens = tokens,
                glassId = "headsup",
                cornerRadiusDp = 26,
                borderWidth = 1.6.dp,
                elevation = 22.dp,
            )
            .cieloSwipeInterceptor(
                key1 = thread.key,
                allowHorizontal = false,
                allowVertical = true,
                verticalDirection = -1,
                onDragStart = { dragY = 0f },
                onVerticalDrag = { _, totalY ->
                    dragY = totalY.coerceIn(-140f, 0f)
                },
                onVerticalDragEnd = { totalY ->
                    if (totalY < -44f) onDismiss()
                    dragY = 0f
                },
                onDragCancel = { dragY = 0f },
            )
            .cieloTactileClickable(pressedScale = 0.985f, onClick = onOpenThread),
    ) {
        BoxWithConstraints(modifier = Modifier.fillMaxWidth()) {
            val iconOnlyActions = maxWidth < 480.dp
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = if (compact) 14.dp else 16.dp, vertical = if (compact) 10.dp else 12.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(if (compact) 10.dp else 12.dp),
            ) {
                CieloContactAvatar(
                    title = thread.title,
                    channelAccent = channelAccent,
                    sizeDp = if (compact) 48 else 56,
                )

                Column(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(2.dp)) {
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(8.dp),
                    ) {
                        Text(
                            text = thread.title,
                            color = tokens.textPrimary,
                            fontSize = if (compact) CieloType.TitleCompact else CieloType.BannerTitle,
                            fontWeight = FontWeight.Bold,
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis,
                            modifier = Modifier.weight(1f, fill = false),
                        )
                        Text(
                            text = thread.channel.label,
                            color = channelAccent,
                            fontSize = CieloType.Meta,
                            fontWeight = FontWeight.Bold,
                            maxLines = 1,
                            softWrap = false,
                        )
                        val rel = formatRelativeTime(thread.lastTimeMs)
                        if (rel.isNotEmpty() && !iconOnlyActions) {
                            Text(
                                text = "• $rel",
                                color = tokens.textMuted,
                                style = TextStyle(
                                    fontSize = CieloType.Meta,
                                    fontWeight = FontWeight.SemiBold,
                                    fontFeatureSettings = "tnum",
                                ),
                                maxLines = 1,
                                softWrap = false,
                            )
                        }
                    }
                    if (latest != null) {
                        val prefix = if (thread.isGroup && latest.sender.isNotBlank()) "${latest.sender}: " else ""
                        Text(
                            text = "$prefix${latest.text}",
                            color = tokens.textSecondary,
                            fontSize = if (compact) CieloType.Label else CieloType.BodyCompact,
                            lineHeight = if (compact) 20.sp else 22.sp,
                            fontWeight = FontWeight.Medium,
                            maxLines = 2,
                            overflow = TextOverflow.Ellipsis,
                        )
                    }
                }

                // Car-safe >= 56dp Listen / Stop toggle (icon-only on narrow banners)
                Row(
                    modifier = Modifier
                        .defaultMinSize(minWidth = CieloTouch.CompactTarget, minHeight = CieloTouch.CompactTarget)
                        .clip(CircleShape)
                        .background(if (isSpeakingThisThread) tokens.primaryContainer else tokens.tonalContainer)
                        .semantics { contentDescription = if (isSpeakingThisThread) "Stop reading" else "Read aloud" }
                        .cieloTactileClickable(onClick = onToggleListen)
                        .padding(horizontal = if (isSpeakingThisThread && !iconOnlyActions) 14.dp else 13.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(7.dp, Alignment.CenterHorizontally),
                ) {
                    if (isSpeakingThisThread) {
                        CieloPlayingEqualizer(color = tokens.onPrimaryContainer)
                        if (!iconOnlyActions) {
                            Text(
                                text = "Stop",
                                color = tokens.onPrimaryContainer,
                                fontSize = CieloType.ActionCompact,
                                fontWeight = FontWeight.Bold,
                                maxLines = 1,
                                softWrap = false,
                            )
                        }
                    } else {
                        Icon(
                            imageVector = CarIcons.VolumeUp,
                            contentDescription = null,
                            tint = tokens.primary,
                            modifier = Modifier.size(25.dp),
                        )
                    }
                }

                if (thread.canReply) {
                    Row(
                        modifier = Modifier
                            .defaultMinSize(minWidth = CieloTouch.CompactTarget, minHeight = CieloTouch.CompactTarget)
                            .clip(CircleShape)
                            .background(tokens.primary)
                            .semantics { contentDescription = "Reply" }
                            .cieloTactileClickable(onClick = onVoiceReply)
                            .padding(
                                horizontal = if (iconOnlyActions) 0.dp else if (compact) 12.dp else 15.dp,
                                vertical = 10.dp,
                            ),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(6.dp, Alignment.CenterHorizontally),
                    ) {
                        Icon(
                            imageVector = CarIcons.Mic,
                            contentDescription = null,
                            tint = tokens.onPrimary,
                            modifier = Modifier.size(if (iconOnlyActions) 25.dp else 22.dp),
                        )
                        if (!iconOnlyActions) {
                            Text(
                                text = "Reply",
                                color = tokens.onPrimary,
                                fontSize = CieloType.ActionCompact,
                                fontWeight = FontWeight.Bold,
                                maxLines = 1,
                                softWrap = false,
                            )
                        }
                    }
                }

                Box(
                    modifier = Modifier
                        .size(CieloTouch.CompactTarget)
                        .clip(CircleShape)
                        .background(tokens.tonalContainer.copy(alpha = 0.80f))
                        .cieloTactileClickable(onClick = onDismiss),
                    contentAlignment = Alignment.Center,
                ) {
                    Icon(
                        imageVector = CarIcons.Close,
                        contentDescription = "Dismiss",
                        tint = tokens.textPrimary,
                        modifier = Modifier.size(25.dp),
                    )
                }
            }
        }

        // Subtle bottom countdown progress hairline
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .height(3.5.dp)
                .background(tokens.outlineSubtle),
        ) {
            Box(
                modifier = Modifier
                    .fillMaxHeight()
                    .fillMaxWidth(countdownProgress.coerceIn(0f, 1f))
                    .background(channelAccent.copy(alpha = 0.90f)),
            )
        }
    }
}

/**
 * Floating Material 3 Expressive Messaging card in Cielo's vertically swipeable dashboard deck
 * (companion to [CieloMediaCard]). Gives glanceable access to the latest unread SMS / WhatsApp
 * conversation with relative timestamp, live Listen/Stop TTS feedback, and Gemini Nano Voice Reply.
 */
@Composable
internal fun CieloMessagesCard(
    threads: List<ConversationThread>,
    speakingThreadKey: String?,
    listenerEnabled: Boolean,
    speechStatus: GeminiNanoSpeechEngine.EngineStatus,
    tokens: CieloTokens,
    compact: Boolean,
    fillHeight: Boolean = false,
    onToggleReadThread: (ConversationThread) -> Unit,
    onVoiceReplyThread: (ConversationThread) -> Unit,
    onQuickReply: (ConversationThread, String) -> Unit = { _, _ -> },
    onMarkRead: (ConversationThread) -> Unit,
    onOpenMessagingWindow: (ConversationThread?) -> Unit,
    modifier: Modifier = Modifier,
) {
    val cardBg by animateColorAsState(
        targetValue = tokens.cardSurface,
        animationSpec = CieloMotion.snappySpring(),
        label = "cieloMsgCardBg",
    )
    val latestThread = threads.firstOrNull()
    val cardAccent = latestThread?.let { channelAccentForMode(it.channel, tokens) } ?: tokens.primary
    val cardShape = RoundedCornerShape(CieloShape.CardRadius)

    Column(
        modifier = modifier
            .cieloStainedGlass(
                shape = cardShape,
                baseColor = cardBg,
                accentColor = cardAccent,
                tokens = tokens,
                glassId = "messages_card",
                cornerRadiusDp = 26,
                elevation = 18.dp,
            )
            .padding(if (compact) 12.dp else 14.dp),
        verticalArrangement = if (fillHeight) {
            Arrangement.SpaceBetween
        } else {
            Arrangement.spacedBy(if (compact) 8.dp else 10.dp)
        },
    ) {
        // Header row: Messages count pill + vivid WhatsApp/SMS channel badge + expand inbox button
        BoxWithConstraints(modifier = Modifier.fillMaxWidth()) {
            val showChannelBadge = maxWidth >= 330.dp
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Row(
                    modifier = Modifier.weight(1f, fill = false),
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    Row(
                        modifier = Modifier
                            .defaultMinSize(minHeight = if (compact) 46.dp else 50.dp)
                            .clip(CircleShape)
                            .background(tokens.tonalContainer)
                            .cieloTactileClickable { onOpenMessagingWindow(null) }
                            .padding(horizontal = 14.dp, vertical = 8.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(7.dp),
                    ) {
                        Icon(
                            imageVector = CarIcons.Chat,
                            contentDescription = null,
                            tint = tokens.primary,
                            modifier = Modifier.size(20.dp),
                        )
                        Text(
                            text = if (threads.isEmpty()) "Messages" else "Messages • ${threads.size}",
                            color = tokens.textPrimary,
                            style = TextStyle(
                                fontSize = if (compact) CieloType.LabelCompact else CieloType.ActionCompact,
                                fontWeight = FontWeight.Bold,
                                fontFeatureSettings = "tnum",
                            ),
                            maxLines = 1,
                            softWrap = false,
                        )
                    }

                    if (latestThread != null && showChannelBadge) {
                        val channelAccent = channelAccentForMode(latestThread.channel, tokens)
                        Row(
                            modifier = Modifier
                                .clip(CircleShape)
                                .background(channelAccent.copy(alpha = if (tokens.isDark) 0.22f else 0.14f))
                                .border(
                                    1.dp,
                                    channelAccent.copy(alpha = if (tokens.isDark) 0.45f else 0.36f),
                                    CircleShape,
                                )
                                .padding(horizontal = 10.dp, vertical = 6.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(5.dp),
                        ) {
                            Box(
                                modifier = Modifier
                                    .size(7.dp)
                                    .clip(CircleShape)
                                    .background(channelAccent),
                            )
                            Text(
                                text = latestThread.channel.label,
                                color = channelAccent,
                                fontSize = 14.sp,
                                fontWeight = FontWeight.ExtraBold,
                                maxLines = 1,
                                softWrap = false,
                            )
                        }
                    }
                }

                Box(
                    modifier = Modifier
                        .size(if (compact) 46.dp else 50.dp)
                        .clip(CircleShape)
                        .background(tokens.tonalContainer)
                        .border(1.dp, tokens.glassRim.copy(alpha = if (tokens.isDark) 0.18f else 0.55f), CircleShape)
                        .cieloTactileClickable { onOpenMessagingWindow(latestThread) },
                    contentAlignment = Alignment.Center,
                ) {
                    Icon(
                        imageVector = CarIcons.ChevronRight,
                        contentDescription = "Open Messages",
                        tint = tokens.primary,
                        modifier = Modifier.size(24.dp),
                    )
                }
            }
        }

        if (latestThread != null) {
            val accent = channelAccentForMode(latestThread.channel, tokens)
            val latestMsg = latestThread.latestMessage
            val isSpeakingThis = speakingThreadKey == latestThread.key

            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .clip(RoundedCornerShape(CieloShape.ArtRadius))
                    .cieloTactileClickable(pressedScale = 0.98f) { onOpenMessagingWindow(latestThread) },
                horizontalArrangement = Arrangement.spacedBy(12.dp),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                CieloContactAvatar(
                    title = latestThread.title,
                    channelAccent = accent,
                    sizeDp = if (compact) 48 else 56,
                )
                Column(
                    modifier = Modifier.weight(1f),
                    verticalArrangement = Arrangement.spacedBy(2.dp),
                ) {
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(8.dp),
                    ) {
                        Text(
                            text = latestThread.title,
                            color = tokens.textPrimary,
                            fontSize = if (compact) CieloType.TitleCompact else CieloType.Title,
                            fontWeight = FontWeight.Bold,
                            minLines = 1,
                            maxLines = 1,
                            softWrap = false,
                            overflow = TextOverflow.Ellipsis,
                            modifier = Modifier.weight(1f, fill = false),
                        )
                        val rel = formatRelativeTime(latestThread.lastTimeMs)
                        if (rel.isNotEmpty()) {
                            Text(
                                text = rel,
                                color = tokens.textMuted,
                                style = TextStyle(
                                    fontSize = CieloType.Meta,
                                    fontWeight = FontWeight.SemiBold,
                                    fontFeatureSettings = "tnum",
                                ),
                            )
                        }
                    }
                    val prefix = if (latestMsg != null && latestThread.isGroup && latestMsg.sender.isNotBlank()) {
                        "${latestMsg.sender}: "
                    } else {
                        ""
                    }
                    Text(
                        text = if (latestMsg != null) "$prefix${latestMsg.text}" else " ",
                        color = tokens.textSecondary,
                        fontSize = if (compact) CieloType.BodyCompact else CieloType.Action,
                        lineHeight = if (compact) 22.sp else 25.sp,
                        fontWeight = FontWeight.Medium,
                        minLines = 2,
                        maxLines = 2,
                        overflow = TextOverflow.Ellipsis,
                    )
                }
            }

            // 1-Tap CarPlay Tapback + Android Auto Smart Quick Reply Strip (zero typing, never cropped)
            if (latestThread.canReply) {
                BoxWithConstraints(modifier = Modifier.fillMaxWidth()) {
                    val chipTextBudget = ((maxWidth - 56.dp - 16.dp) / 2f - 20.dp).coerceAtLeast(0.dp)
                    val bothNormalFit = rememberCieloTextFits("On my way", 15.5.sp, availableWidthDp = chipTextBudget) &&
                        rememberCieloTextFits("5 min", 15.5.sp, availableWidthDp = chipTextBudget)
                    val omwSmallFits = !bothNormalFit && rememberCieloTextFits("On my way", 13.5.sp, availableWidthDp = chipTextBudget)
                    val chipFontSize = if (bothNormalFit) 15.5.sp else 13.5.sp
                    val omwLabel = if (bothNormalFit || omwSmallFits) "On my way" else "OMW"
                    val quickChips = listOf(
                        "👍" to "👍",
                        omwLabel to "On my way!",
                        "5 min" to "Be there in 5 min",
                    )
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(8.dp),
                        verticalAlignment = Alignment.CenterVertically,
                    ) {
                        quickChips.forEachIndexed { idx, (label, payload) ->
                            Box(
                                modifier = Modifier
                                    .then(if (idx == 0) Modifier.width(56.dp) else Modifier.weight(1f))
                                    .defaultMinSize(minHeight = if (compact) 46.dp else 48.dp)
                                    .clip(CircleShape)
                                    .background(tokens.tonalContainer.copy(alpha = if (tokens.isDark) 0.92f else 0.96f))
                                    .border(
                                        1.dp,
                                        tokens.glassRim.copy(alpha = if (tokens.isDark) 0.22f else 0.65f),
                                        CircleShape,
                                    )
                                    .cieloTactileClickable { onQuickReply(latestThread, payload) }
                                    .padding(horizontal = 8.dp, vertical = 8.dp),
                                contentAlignment = Alignment.Center,
                            ) {
                                Text(
                                    text = label,
                                    color = tokens.textPrimary,
                                    fontSize = if (idx == 0) 19.sp else chipFontSize,
                                    fontWeight = FontWeight.Bold,
                                    maxLines = 1,
                                    softWrap = false,
                                    overflow = TextOverflow.Ellipsis,
                                )
                            }
                        }
                    }
                }
            }

            // Hands-free car-safe action row: 56dp Listen/Stop (with live TTS waveform) + Voice Reply
            BoxWithConstraints(modifier = Modifier.fillMaxWidth()) {
                val actionFont = if (compact) CieloType.ActionCompact else CieloType.Action
                val hPad = if (compact) 14.dp else 16.dp
                val iconSize = if (compact) 22.dp else 25.dp
                val halfSlotBudget = ((maxWidth - CieloTouch.MinSpacing) / 2f - hPad * 2 - iconSize - 8.dp).coerceAtLeast(0.dp)
                val listenLabel = if (isSpeakingThis) "Stop" else "Listen"
                val rightLabel = if (latestThread.canReply) "Reply" else "Done"
                val rowIconOnly = !(
                    rememberCieloTextFits(listenLabel, actionFont, availableWidthDp = halfSlotBudget) &&
                        rememberCieloTextFits(rightLabel, actionFont, availableWidthDp = halfSlotBudget)
                    )

                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(CieloTouch.MinSpacing),
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    Row(
                        modifier = Modifier
                            .weight(1f)
                            .defaultMinSize(
                                minHeight = if (compact) CieloTouch.CompactTarget else CieloTouch.StandardTarget,
                            )
                            .clip(CircleShape)
                            .background(if (isSpeakingThis) tokens.primaryContainer else tokens.tonalContainer)
                            .border(
                                1.dp,
                                if (isSpeakingThis) {
                                    tokens.primary.copy(alpha = 0.45f)
                                } else {
                                    tokens.glassRim.copy(alpha = if (tokens.isDark) 0.20f else 0.58f)
                                },
                                CircleShape,
                            )
                            .semantics { contentDescription = listenLabel }
                            .cieloTactileClickable { onToggleReadThread(latestThread) }
                            .padding(horizontal = if (rowIconOnly) 0.dp else hPad, vertical = 10.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(8.dp, Alignment.CenterHorizontally),
                    ) {
                        if (isSpeakingThis) {
                            CieloPlayingEqualizer(color = tokens.onPrimaryContainer)
                        } else {
                            Icon(
                                imageVector = CarIcons.VolumeUp,
                                contentDescription = null,
                                tint = tokens.textPrimary,
                                modifier = Modifier.size(if (rowIconOnly) 26.dp else iconSize),
                            )
                        }
                        if (!rowIconOnly) {
                            Text(
                                text = listenLabel,
                                color = if (isSpeakingThis) tokens.onPrimaryContainer else tokens.textPrimary,
                                fontSize = actionFont,
                                fontWeight = FontWeight.Bold,
                                maxLines = 1,
                                softWrap = false,
                            )
                        }
                    }

                    if (latestThread.canReply) {
                        CieloActionPill(
                            label = "Reply",
                            icon = CarIcons.Mic,
                            filled = true,
                            accentColor = tokens.primary,
                            tokens = tokens,
                            compact = compact,
                            iconOnly = rowIconOnly,
                            onClick = { onVoiceReplyThread(latestThread) },
                            modifier = Modifier.weight(1f),
                        )
                    } else {
                        CieloActionPill(
                            label = "Done",
                            icon = CarIcons.Check,
                            filled = false,
                            accentColor = tokens.primary,
                            tokens = tokens,
                            compact = compact,
                            iconOnly = rowIconOnly,
                            onClick = { onMarkRead(latestThread) },
                            modifier = Modifier.weight(1f),
                        )
                    }
                }
            }
        } else {
            // Expressive empty state
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(12.dp),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Box(
                    modifier = Modifier
                        .size(if (compact) 52.dp else 58.dp)
                        .clip(RoundedCornerShape(CieloShape.ArtRadius))
                        .background(tokens.tonalContainer),
                    contentAlignment = Alignment.Center,
                ) {
                    Icon(
                        imageVector = CarIcons.Chat,
                        contentDescription = null,
                        tint = tokens.primary,
                        modifier = Modifier.size(26.dp),
                    )
                }
                Column(
                    modifier = Modifier.weight(1f),
                    verticalArrangement = Arrangement.spacedBy(3.dp),
                ) {
                    Text(
                        text = if (listenerEnabled) "All Caught Up" else "Notification Access Off",
                        color = tokens.textPrimary,
                        fontSize = if (compact) CieloType.TitleCompact else CieloType.Title,
                        fontWeight = FontWeight.Bold,
                        maxLines = 1,
                    )
                    Text(
                        text = if (listenerEnabled) {
                            "SMS & WhatsApp ready • ${speechStatus.speechMode.shortLabel}"
                        } else {
                            "Enable Notification Access in CarClock Auto"
                        },
                        color = tokens.textSecondary,
                        fontSize = CieloType.Label,
                        maxLines = 2,
                        overflow = TextOverflow.Ellipsis,
                    )
                }
            }

            CieloActionPill(
                label = "Open Inbox",
                icon = CarIcons.Chat,
                filled = false,
                accentColor = tokens.primary,
                tokens = tokens,
                compact = compact,
                onClick = { onOpenMessagingWindow(null) },
                modifier = Modifier.fillMaxWidth(),
            )
        }
    }
}

/**
 * Floating overlapping Messaging Window rendered directly over the edge-to-edge 3D map canvas.
 * Adapts automatically when driving (`drivingRestricted = true`) to minimize reading distraction
 * by capping displayed history to recent messages and elevating hands-free Listen & Voice Reply.
 */
@Composable
internal fun CieloMessagingWindow(
    threads: List<ConversationThread>,
    channelFilter: ChannelType?,
    openThread: ConversationThread?,
    speakingThreadKey: String?,
    drivingRestricted: Boolean,
    isWideLayout: Boolean,
    listenerEnabled: Boolean,
    speechStatus: GeminiNanoSpeechEngine.EngineStatus,
    voiceReplyPhase: CieloVoiceReplyPhase,
    micLevel: Float,
    feedbackBanner: Pair<String, Color>?,
    tokens: CieloTokens,
    compact: Boolean,
    onSelectFilter: (ChannelType?) -> Unit,
    onOpenThread: (ConversationThread) -> Unit,
    onBackToInbox: () -> Unit,
    onToggleReadThread: (ConversationThread) -> Unit,
    onMarkRead: (ConversationThread) -> Unit,
    onStartVoiceReply: (ConversationThread) -> Unit,
    onFinishVoiceReply: () -> Unit,
    onCancelVoiceReply: () -> Unit,
    onSendReply: (ConversationThread, String) -> Unit,
    onCloseWindow: () -> Unit,
    modifier: Modifier = Modifier,
) {
    val windowShape = RoundedCornerShape(CieloShape.WindowRadius)
    val filteredThreads = CarMessageStore.filterByChannel(threads, channelFilter)

    var dismissDragPx by remember { mutableFloatStateOf(0f) }
    val animatedDrag by animateFloatAsState(
        targetValue = dismissDragPx,
        animationSpec = CieloMotion.snappySpring(),
        label = "cieloMsgWindowDrag",
    )

    val windowAccent = openThread?.let { channelAccentForMode(it.channel, tokens) } ?: tokens.primary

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
                accentColor = windowAccent,
                tokens = tokens,
                glassId = "messages_window",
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
            // Left grab-pill visual cue on wide screens (entire window surface is swipeable)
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
                        end = if (compact) 12.dp else 16.dp,
                        top = if (compact) 10.dp else 14.dp,
                        bottom = if (compact) 12.dp else 16.dp,
                    ),
                verticalArrangement = Arrangement.spacedBy(if (compact) 8.dp else 12.dp),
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

                // Window header (adaptive 44-46dp on narrow phones, 56dp on wide car displays)
                BoxWithConstraints(modifier = Modifier.fillMaxWidth()) {
                    val ultraNarrowHeader = maxWidth < 380.dp
                    val headerBtnSize = when {
                        ultraNarrowHeader -> 44.dp
                        compact -> 46.dp
                        else -> CieloTouch.CompactTarget
                    }
                    val headerIconSize = if (compact || ultraNarrowHeader) 22.dp else 24.dp
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(if (compact || ultraNarrowHeader) 8.dp else CieloTouch.MinSpacing),
                    ) {
                        if (openThread != null) {
                            Box(
                                modifier = Modifier
                                    .size(headerBtnSize)
                                    .clip(CircleShape)
                                    .background(tokens.tonalContainer)
                                    .cieloTactileClickable(onClick = onBackToInbox),
                                contentAlignment = Alignment.Center,
                            ) {
                                Icon(
                                    imageVector = CarIcons.ArrowBack,
                                    contentDescription = "Back to inbox",
                                    tint = tokens.textPrimary,
                                    modifier = Modifier.size(headerIconSize),
                                )
                            }
                        } else {
                            Box(
                                modifier = Modifier
                                    .size(if (compact) 44.dp else 48.dp)
                                    .clip(CircleShape)
                                    .background(tokens.primaryContainer),
                                contentAlignment = Alignment.Center,
                            ) {
                                Icon(
                                    imageVector = CarIcons.Chat,
                                    contentDescription = null,
                                    tint = tokens.onPrimaryContainer,
                                    modifier = Modifier.size(headerIconSize),
                                )
                            }
                        }

                        val accessibleGreen = if (tokens.isDark) tokens.playingGreen else Color(0xFF047857)
                        Column(modifier = Modifier.weight(1f)) {
                            Text(
                                text = openThread?.title ?: "Messages",
                                color = tokens.textPrimary,
                                fontSize = if (compact) CieloType.HeroCompact else CieloType.Hero,
                                fontWeight = FontWeight.Bold,
                                letterSpacing = (-0.3).sp,
                                maxLines = 1,
                                overflow = TextOverflow.Ellipsis,
                            )
                            val statusColor = feedbackBanner?.second ?: when (speechStatus.phase) {
                                EnginePhase.READY -> accessibleGreen
                                EnginePhase.PREPARING, EnginePhase.UNCHECKED -> tokens.primary
                                EnginePhase.UNAVAILABLE -> Color(0xFFD97706)
                                EnginePhase.ERROR -> Color(0xFFDC2626)
                            }
                            val subtitle = feedbackBanner?.first ?: if (openThread != null) {
                                val modeTag = if (drivingRestricted) "Hands-Free" else speechStatus.speechMode.shortLabel
                                if (ultraNarrowHeader) openThread.channel.label else "${openThread.channel.label} • $modeTag"
                            } else {
                                "${threads.size} unread • ${speechStatus.speechMode.shortLabel}"
                            }
                            Text(
                                text = subtitle,
                                color = statusColor,
                                fontSize = if (compact) CieloType.LabelCompact else CieloType.Label,
                                fontWeight = FontWeight.Bold,
                                maxLines = 1,
                                overflow = TextOverflow.Ellipsis,
                            )
                        }

                        if (openThread != null) {
                            if (!drivingRestricted) {
                                val isSpeakingThis = speakingThreadKey == openThread.key
                                Box(
                                    modifier = Modifier
                                        .size(headerBtnSize)
                                        .clip(CircleShape)
                                        .background(if (isSpeakingThis) tokens.primaryContainer else tokens.tonalContainer)
                                        .cieloTactileClickable { onToggleReadThread(openThread) },
                                    contentAlignment = Alignment.Center,
                                ) {
                                    if (isSpeakingThis) {
                                        CieloPlayingEqualizer(color = tokens.onPrimaryContainer)
                                    } else {
                                        Icon(
                                            imageVector = CarIcons.VolumeUp,
                                            contentDescription = "Read aloud",
                                            tint = tokens.primary,
                                            modifier = Modifier.size(headerIconSize),
                                        )
                                    }
                                }
                            }
                            if (!ultraNarrowHeader) {
                                Box(
                                    modifier = Modifier
                                        .size(headerBtnSize)
                                        .clip(CircleShape)
                                        .background(tokens.tonalContainer)
                                        .cieloTactileClickable { onMarkRead(openThread) },
                                    contentAlignment = Alignment.Center,
                                ) {
                                    Icon(
                                        imageVector = CarIcons.Check,
                                        contentDescription = "Mark done",
                                        tint = accessibleGreen,
                                        modifier = Modifier.size(headerIconSize),
                                    )
                                }
                            }
                        }

                        Box(
                            modifier = Modifier
                                .size(headerBtnSize)
                                .clip(CircleShape)
                                .background(tokens.tonalContainer)
                                .cieloTactileClickable(onClick = onCloseWindow),
                            contentAlignment = Alignment.Center,
                        ) {
                            Icon(
                                imageVector = CarIcons.Close,
                                contentDescription = "Close messages window",
                                tint = tokens.textPrimary,
                                modifier = Modifier.size(headerIconSize),
                            )
                        }
                    }
                }

                if (openThread == null) {
                    // Car-safe channel filter chips (>= 52dp height, swipe-excluded scroll on narrow widths)
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .cieloExcludeHorizontalSwipe("messaging_filter_chips", enabled = true)
                            .horizontalScroll(rememberScrollState()),
                        horizontalArrangement = Arrangement.spacedBy(CieloTouch.MinSpacing),
                        verticalAlignment = Alignment.CenterVertically,
                    ) {
                        CieloFilterChip("All (${threads.size})", channelFilter == null, tokens) {
                            onSelectFilter(null)
                        }
                        CieloFilterChip("WhatsApp", channelFilter == ChannelType.WHATSAPP, tokens) {
                            onSelectFilter(ChannelType.WHATSAPP)
                        }
                        CieloFilterChip("SMS", channelFilter == ChannelType.SMS, tokens) {
                            onSelectFilter(ChannelType.SMS)
                        }
                    }

                    // Inbox list
                    Box(
                        modifier = Modifier
                            .weight(1f)
                            .fillMaxWidth(),
                    ) {
                        if (!listenerEnabled) {
                            Column(
                                modifier = Modifier
                                    .fillMaxSize()
                                    .padding(16.dp),
                                horizontalAlignment = Alignment.CenterHorizontally,
                                verticalArrangement = Arrangement.Center,
                            ) {
                                Text(
                                    text = "Notification Access Required",
                                    color = tokens.textPrimary,
                                    fontSize = CieloType.Title,
                                    fontWeight = FontWeight.Bold,
                                )
                                Spacer(Modifier.height(8.dp))
                                Text(
                                    text = "Enable Notification Access in CarClock Auto on your phone to surface SMS & WhatsApp messages here.",
                                    color = tokens.textSecondary,
                                    fontSize = CieloType.Label,
                                    textAlign = TextAlign.Center,
                                )
                            }
                        } else if (filteredThreads.isEmpty()) {
                            Column(
                                modifier = Modifier
                                    .fillMaxSize()
                                    .padding(16.dp),
                                horizontalAlignment = Alignment.CenterHorizontally,
                                verticalArrangement = Arrangement.Center,
                            ) {
                                Icon(
                                    imageVector = CarIcons.Chat,
                                    contentDescription = null,
                                    tint = tokens.textMuted,
                                    modifier = Modifier.size(44.dp),
                                )
                                Spacer(Modifier.height(10.dp))
                                Text(
                                    text = "No unread messages",
                                    color = tokens.textPrimary,
                                    fontSize = CieloType.Title,
                                    fontWeight = FontWeight.Bold,
                                )
                                Text(
                                    text = "Incoming texts & WhatsApp messages pop up automatically over the map.",
                                    color = tokens.textSecondary,
                                    fontSize = CieloType.Label,
                                    textAlign = TextAlign.Center,
                                )
                            }
                        } else {
                            BoxWithConstraints(modifier = Modifier.fillMaxSize()) {
                                val narrowInbox = maxWidth < 370.dp
                                LazyColumn(
                                    modifier = Modifier.fillMaxSize(),
                                    verticalArrangement = Arrangement.spacedBy(CieloTouch.MinSpacing),
                                    contentPadding = PaddingValues(vertical = 2.dp),
                                ) {
                                    items(filteredThreads, key = { it.key }) { thread ->
                                        val accent = channelAccentForMode(thread.channel, tokens)
                                        val latest = thread.latestMessage
                                        val isSpeakingThis = speakingThreadKey == thread.key
                                        Row(
                                            modifier = Modifier
                                                .fillMaxWidth()
                                                .defaultMinSize(minHeight = if (compact) 72.dp else 88.dp)
                                                .clip(RoundedCornerShape(CieloShape.TileRadius))
                                                .background(tokens.tonalContainer.copy(alpha = 0.74f))
                                                .border(1.dp, tokens.outlineSubtle, RoundedCornerShape(CieloShape.TileRadius))
                                                .cieloTactileClickable(pressedScale = 0.985f) { onOpenThread(thread) }
                                                .padding(
                                                    horizontal = if (narrowInbox) 12.dp else 16.dp,
                                                    vertical = if (narrowInbox) 10.dp else 12.dp,
                                                ),
                                            verticalAlignment = Alignment.CenterVertically,
                                            horizontalArrangement = Arrangement.spacedBy(if (narrowInbox) 10.dp else 14.dp),
                                        ) {
                                            CieloContactAvatar(
                                                title = thread.title,
                                                channelAccent = accent,
                                                sizeDp = when {
                                                    narrowInbox -> 44
                                                    compact -> 50
                                                    else -> 58
                                                },
                                            )
                                            Column(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(2.dp)) {
                                                Row(
                                                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                                                    verticalAlignment = Alignment.CenterVertically,
                                                ) {
                                                    Text(
                                                        text = thread.title,
                                                        color = tokens.textPrimary,
                                                        fontSize = if (narrowInbox) CieloType.TitleCompact else CieloType.BodyLarge,
                                                        fontWeight = FontWeight.Bold,
                                                        maxLines = 1,
                                                        overflow = TextOverflow.Ellipsis,
                                                        modifier = Modifier.weight(1f, fill = false),
                                                    )
                                                    if (thread.messages.size > 1) {
                                                        Box(
                                                            modifier = Modifier
                                                                .clip(CircleShape)
                                                                .background(accent.copy(alpha = 0.22f))
                                                                .padding(horizontal = 9.dp, vertical = 2.dp),
                                                        ) {
                                                            Text(
                                                                text = "${thread.messages.size}",
                                                                color = accent,
                                                                style = TextStyle(
                                                                    fontSize = CieloType.Meta,
                                                                    fontWeight = FontWeight.Bold,
                                                                    fontFeatureSettings = "tnum",
                                                                ),
                                                            )
                                                        }
                                                    }
                                                    val rel = formatRelativeTime(thread.lastTimeMs)
                                                    if (rel.isNotEmpty()) {
                                                        Text(
                                                            text = rel,
                                                            color = tokens.textMuted,
                                                            style = TextStyle(
                                                                fontSize = CieloType.Meta,
                                                                fontWeight = FontWeight.SemiBold,
                                                                fontFeatureSettings = "tnum",
                                                            ),
                                                        )
                                                    }
                                                }
                                                val prefix = if (latest != null && thread.isGroup && latest.sender.isNotBlank()) {
                                                    "${latest.sender}: "
                                                } else {
                                                    ""
                                                }
                                                Text(
                                                    text = if (latest != null) "$prefix${latest.text}" else " ",
                                                    color = tokens.textSecondary,
                                                    fontSize = if (narrowInbox) CieloType.LabelCompact else CieloType.Label,
                                                    lineHeight = if (narrowInbox) 20.sp else 22.sp,
                                                    fontWeight = FontWeight.Medium,
                                                    minLines = 2,
                                                    maxLines = 2,
                                                    overflow = TextOverflow.Ellipsis,
                                                )
                                            }
                                            Box(
                                                modifier = Modifier
                                                    .size(if (narrowInbox) 48.dp else CieloTouch.CompactTarget)
                                                    .clip(CircleShape)
                                                    .background(if (isSpeakingThis) tokens.primary else tokens.primaryContainer)
                                                    .cieloTactileClickable { onToggleReadThread(thread) },
                                                contentAlignment = Alignment.Center,
                                            ) {
                                                if (isSpeakingThis) {
                                                    CieloPlayingEqualizer(color = tokens.onPrimary)
                                                } else {
                                                    Icon(
                                                        imageVector = CarIcons.VolumeUp,
                                                        contentDescription = "Read aloud",
                                                        tint = tokens.onPrimaryContainer,
                                                        modifier = Modifier.size(if (narrowInbox) 23.dp else 26.dp),
                                                    )
                                                }
                                            }
                                        }
                                    }
                                }
                            }
                        }
                    }
                } else {
                    // Driving distraction minimization: cap visible bubbles to most recent 2 while moving
                    val accent = channelAccentForMode(openThread.channel, tokens)
                    val visibleMessages = if (drivingRestricted && openThread.messages.size > 2) {
                        openThread.messages.takeLast(2)
                    } else {
                        openThread.messages
                    }
                    val isSpeakingThis = speakingThreadKey == openThread.key

                    if (drivingRestricted) {
                        CieloActionPill(
                            label = if (isSpeakingThis) "Stop Reading Aloud" else "Read Thread Aloud",
                            shortLabel = if (isSpeakingThis) "Stop" else "Read Aloud",
                            icon = if (isSpeakingThis) CarIcons.Close else CarIcons.VolumeUp,
                            filled = isSpeakingThis,
                            accentColor = tokens.primary,
                            tokens = tokens,
                            compact = compact,
                            onClick = { onToggleReadThread(openThread) },
                            modifier = Modifier.fillMaxWidth(),
                        )
                    }

                    LazyColumn(
                        modifier = Modifier
                            .weight(1f)
                            .fillMaxWidth(),
                        verticalArrangement = Arrangement.spacedBy(12.dp),
                        contentPadding = PaddingValues(vertical = 4.dp),
                    ) {
                        if (drivingRestricted && openThread.messages.size > 2) {
                            item {
                                Box(
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .clip(RoundedCornerShape(14.dp))
                                        .background(tokens.tonalContainer.copy(alpha = 0.55f))
                                        .padding(horizontal = 14.dp, vertical = 8.dp),
                                    contentAlignment = Alignment.Center,
                                ) {
                                    Text(
                                        text = "Latest 2 shown while driving • Music pauses to read",
                                        color = tokens.textSecondary,
                                        fontSize = CieloType.Meta,
                                        fontWeight = FontWeight.SemiBold,
                                        textAlign = TextAlign.Center,
                                    )
                                }
                            }
                        }
                        items(visibleMessages) { msg ->
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = if (msg.fromUser) Arrangement.End else Arrangement.Start,
                            ) {
                                val bubbleShape = RoundedCornerShape(
                                    topStart = 22.dp,
                                    topEnd = 22.dp,
                                    bottomStart = if (msg.fromUser) 22.dp else 6.dp,
                                    bottomEnd = if (msg.fromUser) 6.dp else 22.dp,
                                )
                                Column(
                                    modifier = Modifier
                                        .clip(bubbleShape)
                                        .background(
                                            if (msg.fromUser) tokens.primaryContainer else tokens.tonalContainer,
                                        )
                                        .padding(horizontal = 18.dp, vertical = 14.dp),
                                    verticalArrangement = Arrangement.spacedBy(4.dp),
                                ) {
                                    if (!msg.fromUser && openThread.isGroup && msg.sender.isNotBlank()) {
                                        Text(
                                            text = msg.sender,
                                            color = accent,
                                            fontSize = CieloType.Meta,
                                            fontWeight = FontWeight.Bold,
                                        )
                                    }
                                    Text(
                                        text = msg.text,
                                        color = if (msg.fromUser) tokens.onPrimaryContainer else tokens.textPrimary,
                                        fontSize = if (compact) CieloType.BodyCompact else CieloType.BodyLarge,
                                        lineHeight = if (compact) 24.sp else 30.sp,
                                        fontWeight = FontWeight.Medium,
                                        maxLines = if (drivingRestricted) 3 else Int.MAX_VALUE,
                                        overflow = TextOverflow.Ellipsis,
                                    )
                                }
                            }
                        }
                    }

                    if (openThread.canReply) {
                        CieloThreadReplyFooter(
                            thread = openThread,
                            voiceReplyPhase = voiceReplyPhase,
                            micLevel = micLevel,
                            tokens = tokens,
                            compact = compact,
                            onStartVoice = { onStartVoiceReply(openThread) },
                            onFinishVoice = onFinishVoiceReply,
                            onCancelVoice = onCancelVoiceReply,
                            onSendReply = { text -> onSendReply(openThread, text) },
                        )
                    }
                }
            }
        }
    }
}

@Composable
private fun CieloThreadReplyFooter(
    thread: ConversationThread,
    voiceReplyPhase: CieloVoiceReplyPhase,
    micLevel: Float,
    tokens: CieloTokens,
    compact: Boolean,
    onStartVoice: () -> Unit,
    onFinishVoice: () -> Unit,
    onCancelVoice: () -> Unit,
    onSendReply: (String) -> Unit,
) {
    when (voiceReplyPhase) {
        CieloVoiceReplyPhase.Idle -> {
            Column(verticalArrangement = Arrangement.spacedBy(CieloTouch.MinSpacing)) {
                CieloActionPill(
                    label = "Voice Reply",
                    shortLabel = "Reply",
                    icon = CarIcons.Mic,
                    filled = true,
                    accentColor = tokens.primary,
                    tokens = tokens,
                    compact = compact,
                    onClick = onStartVoice,
                    modifier = Modifier.fillMaxWidth(),
                )
                LazyRow(
                    modifier = Modifier.cieloExcludeHorizontalSwipe("messaging_quick_replies", enabled = true),
                    horizontalArrangement = Arrangement.spacedBy(CieloTouch.MinSpacing),
                ) {
                    items(CarMessageStore.QUICK_REPLIES) { reply ->
                        Box(
                            modifier = Modifier
                                .defaultMinSize(minHeight = CieloTouch.CompactTarget)
                                .clip(CircleShape)
                                .background(tokens.tonalContainer)
                                .border(1.dp, tokens.outlineSubtle, CircleShape)
                                .cieloTactileClickable { onSendReply(reply) }
                                .padding(horizontal = 18.dp, vertical = 12.dp),
                            contentAlignment = Alignment.Center,
                        ) {
                            Text(
                                text = reply,
                                color = tokens.textPrimary,
                                fontSize = CieloType.Label,
                                fontWeight = FontWeight.SemiBold,
                                maxLines = 1,
                            )
                        }
                    }
                }
            }
        }

        is CieloVoiceReplyPhase.Streaming -> {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .clip(RoundedCornerShape(CieloShape.TileRadius))
                    .background(tokens.tonalContainer)
                    .padding(14.dp),
                verticalArrangement = Arrangement.spacedBy(10.dp),
            ) {
                Text(
                    text = if (voiceReplyPhase.liveText.isNotBlank()) "“${voiceReplyPhase.liveText}”" else "Listening…",
                    color = tokens.textPrimary,
                    fontSize = CieloType.BodyLarge,
                    lineHeight = 30.sp,
                    fontWeight = FontWeight.Bold,
                    maxLines = 2,
                    overflow = TextOverflow.Ellipsis,
                )
                LinearProgressIndicator(
                    progress = { micLevel.coerceIn(0.08f, 1f) },
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(6.dp)
                        .clip(CircleShape),
                    color = Color(0xFFEF4444),
                    trackColor = tokens.outlineSubtle,
                )
                Row(horizontalArrangement = Arrangement.spacedBy(CieloTouch.MinSpacing)) {
                    CieloActionPill(
                        label = "Finish",
                        icon = CarIcons.Check,
                        filled = true,
                        accentColor = if (tokens.isDark) tokens.playingGreen else Color(0xFF15803D),
                        tokens = tokens,
                        compact = true,
                        onClick = onFinishVoice,
                        modifier = Modifier.weight(1f),
                    )
                    CieloActionPill(
                        label = "Cancel",
                        icon = CarIcons.Close,
                        filled = false,
                        accentColor = tokens.primary,
                        tokens = tokens,
                        compact = true,
                        onClick = onCancelVoice,
                        modifier = Modifier.weight(1f),
                    )
                }
            }
        }

        is CieloVoiceReplyPhase.Polishing -> {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .clip(RoundedCornerShape(CieloShape.TileRadius))
                    .background(tokens.tonalContainer)
                    .padding(14.dp),
                verticalArrangement = Arrangement.spacedBy(8.dp),
            ) {
                Text(
                    text = "Polishing “${voiceReplyPhase.rawText}”…",
                    color = tokens.textPrimary,
                    fontSize = CieloType.Body,
                    lineHeight = 28.sp,
                    fontWeight = FontWeight.Bold,
                    maxLines = 2,
                )
                LinearProgressIndicator(
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(6.dp)
                        .clip(CircleShape),
                    color = tokens.primary,
                    trackColor = tokens.outlineSubtle,
                )
            }
        }

        is CieloVoiceReplyPhase.DraftReady -> {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .clip(RoundedCornerShape(CieloShape.TileRadius))
                    .background(tokens.primaryContainer.copy(alpha = 0.78f))
                    .border(1.25.dp, tokens.primary.copy(alpha = 0.55f), RoundedCornerShape(CieloShape.TileRadius))
                    .padding(16.dp),
                verticalArrangement = Arrangement.spacedBy(12.dp),
            ) {
                Text(
                    text = "“${voiceReplyPhase.text}”",
                    color = tokens.onPrimaryContainer,
                    fontSize = CieloType.BodyLarge,
                    lineHeight = 30.sp,
                    fontWeight = FontWeight.Bold,
                    maxLines = 3,
                    overflow = TextOverflow.Ellipsis,
                )
                BoxWithConstraints(modifier = Modifier.fillMaxWidth()) {
                    val secondaryIconOnly = maxWidth < 420.dp
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(CieloTouch.MinSpacing),
                        verticalAlignment = Alignment.CenterVertically,
                    ) {
                        CieloActionPill(
                            label = "Send to ${thread.title}",
                            shortLabel = "Send",
                            icon = CarIcons.Send,
                            filled = true,
                            accentColor = tokens.primary,
                            tokens = tokens,
                            compact = secondaryIconOnly,
                            onClick = { onSendReply(voiceReplyPhase.text) },
                            modifier = Modifier.weight(if (secondaryIconOnly) 1f else 1.6f),
                        )
                        CieloActionPill(
                            label = "Redo",
                            icon = CarIcons.Mic,
                            filled = false,
                            accentColor = tokens.primary,
                            tokens = tokens,
                            compact = true,
                            iconOnly = secondaryIconOnly,
                            onClick = onStartVoice,
                            modifier = if (secondaryIconOnly) Modifier.size(CieloTouch.CompactTarget) else Modifier.weight(0.75f),
                        )
                        CieloActionPill(
                            label = "Cancel",
                            icon = CarIcons.Close,
                            filled = false,
                            accentColor = tokens.primary,
                            tokens = tokens,
                            compact = true,
                            iconOnly = secondaryIconOnly,
                            onClick = onCancelVoice,
                            modifier = if (secondaryIconOnly) Modifier.size(CieloTouch.CompactTarget) else Modifier.weight(0.88f),
                        )
                    }
                }
            }
        }

        is CieloVoiceReplyPhase.Error -> {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .clip(RoundedCornerShape(CieloShape.TileRadius))
                    .background(Color(0xFFF59E0B).copy(alpha = 0.18f))
                    .padding(horizontal = 14.dp, vertical = 12.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(CieloTouch.MinSpacing),
            ) {
                Text(
                    text = voiceReplyPhase.message,
                    color = tokens.textPrimary,
                    fontSize = CieloType.Label,
                    fontWeight = FontWeight.SemiBold,
                    modifier = Modifier.weight(1f),
                    maxLines = 2,
                )
                CieloActionPill(
                    label = "Retry",
                    icon = CarIcons.Mic,
                    filled = true,
                    accentColor = tokens.primary,
                    tokens = tokens,
                    compact = true,
                    onClick = onStartVoice,
                )
            }
        }
    }
}

@Composable
private fun CieloContactAvatar(
    title: String,
    channelAccent: Color,
    sizeDp: Int,
) {
    Box(
        modifier = Modifier
            .size(sizeDp.dp)
            .clip(CircleShape)
            .background(channelAccent.copy(alpha = 0.22f))
            .border(1.75.dp, channelAccent, CircleShape),
        contentAlignment = Alignment.Center,
    ) {
        Text(
            text = title.firstOrNull()?.uppercase() ?: "?",
            color = channelAccent,
            fontSize = (sizeDp * 0.44f).sp,
            fontWeight = FontWeight.Bold,
        )
    }
}

@Composable
private fun CieloFilterChip(
    label: String,
    selected: Boolean,
    tokens: CieloTokens,
    onClick: () -> Unit,
) {
    Box(
        modifier = Modifier
            .defaultMinSize(minHeight = CieloTouch.CompactTarget)
            .clip(CircleShape)
            .background(if (selected) tokens.primaryContainer else tokens.tonalContainer)
            .border(
                width = 1.25.dp,
                color = if (selected) tokens.primary else tokens.outlineSubtle,
                shape = CircleShape,
            )
            .cieloTactileClickable(onClick = onClick)
            .padding(horizontal = 16.dp, vertical = 12.dp),
        contentAlignment = Alignment.Center,
    ) {
        Text(
            text = label,
            color = if (selected) tokens.onPrimaryContainer else tokens.textSecondary,
            style = TextStyle(
                fontSize = CieloType.Action,
                fontWeight = if (selected) FontWeight.Bold else FontWeight.SemiBold,
                fontFeatureSettings = "tnum",
            ),
            maxLines = 1,
        )
    }
}
