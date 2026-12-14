package com.carclock.auto.messaging

import android.app.Notification
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.os.Bundle
import android.service.notification.StatusBarNotification
import androidx.core.app.NotificationCompat
import androidx.core.app.RemoteInput
import com.carclock.auto.AppLog
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow

/**
 * Holds active SMS/RCS and WhatsApp conversations extracted from Android's
 * [NotificationCompat.MessagingStyle] (and `CarExtender`) notifications via
 * [com.carclock.auto.media.CarMediaNotificationListener], and sends replies directly via
 * Android's [RemoteInput] direct-reply API without ever opening an app on the phone screen.
 */
object CarMessageStore {

    enum class ChannelType(val label: String, val accentArgb: Long) {
        WHATSAPP("WhatsApp", 0xFF22C55EL),
        SMS("SMS / Text", 0xFF38BDF8L),
        OTHER("Chat", 0xFFA855F7L),
    }

    data class MessageLine(
        val sender: String,
        val text: String,
        val timeMs: Long,
        val fromUser: Boolean = false,
    )

    data class ConversationThread(
        val key: String,
        val packageName: String,
        val appLabel: String,
        val channel: ChannelType,
        val title: String,
        val isGroup: Boolean,
        val messages: List<MessageLine>,
        val lastTimeMs: Long,
        val canReply: Boolean,
        val canMarkRead: Boolean,
    ) {
        val latestMessage: MessageLine? get() = messages.lastOrNull()
    }

    private class ActionBundle(
        val replyAction: NotificationCompat.Action?,
        val markReadIntent: PendingIntent?,
    )

    private val _conversations = MutableStateFlow<List<ConversationThread>>(emptyList())
    val conversations: StateFlow<List<ConversationThread>> = _conversations.asStateFlow()

    private val actionsByKey = HashMap<String, ActionBundle>()
    private val dismissedKeys = HashSet<String>()

    /** Known WhatsApp package names (personal + Business). */
    val WHATSAPP_PACKAGES = setOf(
        "com.whatsapp",
        "com.whatsapp.w4b",
    )

    /** Common Android SMS/RCS messaging package names. */
    val SMS_PACKAGES = setOf(
        "com.google.android.apps.messaging",
        "com.samsung.android.messaging",
        "com.android.mms",
        "com.android.messaging",
        "com.oneplus.mms",
        "com.motorola.messaging",
        "com.sonyericsson.conversations",
        "com.htc.sense.mms",
        "org.smssecure.smssecure",
        "com.simplemobiletools.smsmessenger",
        "org.fossify.messages",
        "com.moez.QKSMS",
        "dev.octoshrimpy.quik",
        "xyz.klinker.messenger",
    )

    val QUICK_REPLIES = listOf(
        "On my way!",
        "I'm driving right now, I'll reply soon.",
        "Sounds good!",
        "Can I call you in a few minutes?",
    )

    /** Rebuilds the active conversation list from the notification shade. */
    @Synchronized
    fun syncFromNotifications(context: Context, notifications: Array<StatusBarNotification>?) {
        val list = notifications.orEmpty()
        val parsed = ArrayList<ConversationThread>()
        val nextActions = HashMap<String, ActionBundle>()
        val activeKeys = HashSet<String>()

        for (sbn in list) {
            if (sbn.packageName == context.packageName) continue
            activeKeys += sbn.key
            if (sbn.key in dismissedKeys) continue
            val (thread, actions) = parseNotification(context, sbn) ?: continue
            parsed += thread
            nextActions[thread.key] = actions
        }

        // Clean up dismissed keys that are no longer in the shade.
        dismissedKeys.retainAll(activeKeys)
        actionsByKey.clear()
        actionsByKey.putAll(nextActions)
        _conversations.value = parsed.sortedByDescending { it.lastTimeMs }
    }

    /** Clears all conversations when notification access is disconnected. */
    @Synchronized
    fun clearAll() {
        actionsByKey.clear()
        dismissedKeys.clear()
        _conversations.value = emptyList()
    }

    /** Sends [text] back to WhatsApp or SMS directly through the notification's [RemoteInput]. */
    fun sendReply(context: Context, conversationKey: String, text: String): Boolean {
        val trimmed = text.trim()
        if (trimmed.isEmpty()) return false

        val action = synchronized(this) { actionsByKey[conversationKey]?.replyAction } ?: return false
        val remoteInputs = action.remoteInputs?.takeIf { it.isNotEmpty() } ?: return false
        val replyIntent = Intent()
        val results = Bundle().apply {
            for (input in remoteInputs) {
                putCharSequence(input.resultKey, trimmed)
            }
        }
        RemoteInput.addResultsToIntent(remoteInputs, replyIntent, results)

        val ok = runCatching {
            action.actionIntent?.send(context.applicationContext, 0, replyIntent)
        }.onFailure { e ->
            AppLog.w("Direct reply failed for $conversationKey: ${e.message}", e)
        }.isSuccess

        if (ok) {
            AppLog.i("Sent direct reply (${trimmed.length} chars) to $conversationKey")
            appendOptimisticReply(conversationKey, trimmed)
        }
        return ok
    }

    /** Marks [conversationKey] as read via its semantic action and removes it from the car inbox. */
    fun markAsRead(conversationKey: String) {
        val intent = synchronized(this) {
            dismissedKeys += conversationKey
            actionsByKey.remove(conversationKey)?.markReadIntent
        }
        runCatching { intent?.send() }
        synchronized(this) {
            _conversations.value = _conversations.value.filterNot { it.key == conversationKey }
        }
    }

    @Synchronized
    private fun appendOptimisticReply(conversationKey: String, text: String) {
        val now = System.currentTimeMillis()
        _conversations.value = _conversations.value.map { thread ->
            if (thread.key != conversationKey) thread
            else thread.copy(
                messages = thread.messages + MessageLine("You", text, now, fromUser = true),
                lastTimeMs = now,
            )
        }
    }

    private fun parseNotification(
        context: Context,
        sbn: StatusBarNotification,
    ): Pair<ConversationThread, ActionBundle>? {
        val n = sbn.notification
        if ((n.flags and Notification.FLAG_GROUP_SUMMARY) != 0) return null

        val style = NotificationCompat.MessagingStyle.extractMessagingStyleFromNotification(n)
        val replyAction = findReplyAction(n)
        val markReadIntent = findMarkReadIntent(n)

        val appLabel = resolveAppLabel(context, sbn.packageName)
        val channel = classifyChannel(sbn.packageName, appLabel)

        if (style != null) {
            val user = style.user
            val lines = style.messages.mapNotNull { m ->
                val body = m.text?.toString()?.trim().orEmpty()
                if (body.isEmpty()) return@mapNotNull null
                val p = m.person
                val fromUser = p == null ||
                    p === user ||
                    (p.key != null && p.key == user.key) ||
                    (p.key == null && p.name != null && p.name.toString() == user.name?.toString())
                MessageLine(
                    sender = if (fromUser) "You" else p?.name?.toString()?.trim().orEmpty(),
                    text = body,
                    timeMs = if (m.timestamp > 0) m.timestamp else sbn.postTime,
                    fromUser = fromUser,
                )
            }
            if (lines.isEmpty()) return null

            val title = style.conversationTitle?.toString()?.trim()?.takeIf { it.isNotEmpty() }
                ?: lines.lastOrNull { !it.fromUser && it.sender.isNotEmpty() }?.sender
                ?: n.extras.getCharSequence(Notification.EXTRA_TITLE)?.toString()?.trim().orEmpty().ifBlank { appLabel }

            val thread = ConversationThread(
                key = sbn.key,
                packageName = sbn.packageName,
                appLabel = appLabel,
                channel = channel,
                title = title,
                isGroup = style.isGroupConversation,
                messages = lines.takeLast(12),
                lastTimeMs = lines.maxOf { it.timeMs },
                canReply = replyAction != null,
                canMarkRead = markReadIntent != null,
            )
            return thread to ActionBundle(replyAction, markReadIntent)
        }

        // Fallback for CarExtender or WhatsApp/SMS notifications that have a RemoteInput reply action.
        val carUnread = runCatching { NotificationCompat.CarExtender(n).unreadConversation }.getOrNull()
        if (carUnread != null && !carUnread.messages.isNullOrEmpty()) {
            val sender = carUnread.participant?.trim().orEmpty().ifBlank { appLabel }
            val ts = if (carUnread.latestTimestamp > 0) carUnread.latestTimestamp else sbn.postTime
            val lines = carUnread.messages.orEmpty()
                .mapNotNull { it?.trim()?.takeIf(String::isNotEmpty) }
                .map { MessageLine(sender = sender, text = it, timeMs = ts, fromUser = false) }
            if (lines.isEmpty()) return null

            val carReply = replyAction ?: carUnread.replyPendingIntent?.let { pi ->
                carUnread.remoteInput?.let { ri ->
                    NotificationCompat.Action.Builder(0, "Reply", pi)
                        .addRemoteInput(ri)
                        .build()
                }
            }
            val thread = ConversationThread(
                key = sbn.key,
                packageName = sbn.packageName,
                appLabel = appLabel,
                channel = channel,
                title = sender,
                isGroup = false,
                messages = lines.takeLast(12),
                lastTimeMs = ts,
                canReply = carReply != null,
                canMarkRead = (markReadIntent ?: carUnread.readPendingIntent) != null,
            )
            return thread to ActionBundle(carReply, markReadIntent ?: carUnread.readPendingIntent)
        }

        // Plain SMS / WhatsApp notification with a RemoteInput reply action (even without MessagingStyle).
        if (replyAction != null && (channel == ChannelType.WHATSAPP || channel == ChannelType.SMS)) {
            val title = n.extras.getCharSequence(Notification.EXTRA_TITLE)?.toString()?.trim().orEmpty().ifBlank { appLabel }
            val text = (n.extras.getCharSequence(Notification.EXTRA_BIG_TEXT)
                ?: n.extras.getCharSequence(Notification.EXTRA_TEXT))?.toString()?.trim().orEmpty()
            if (text.isEmpty()) return null

            val thread = ConversationThread(
                key = sbn.key,
                packageName = sbn.packageName,
                appLabel = appLabel,
                channel = channel,
                title = title,
                isGroup = false,
                messages = listOf(MessageLine(sender = title, text = text, timeMs = sbn.postTime)),
                lastTimeMs = sbn.postTime,
                canReply = true,
                canMarkRead = markReadIntent != null,
            )
            return thread to ActionBundle(replyAction, markReadIntent)
        }

        return null
    }

    private fun findReplyAction(n: Notification): NotificationCompat.Action? {
        val count = NotificationCompat.getActionCount(n)
        for (i in 0 until count) {
            val a = NotificationCompat.getAction(n, i) ?: continue
            if (!a.remoteInputs.isNullOrEmpty() && a.actionIntent != null) return a
        }
        // Check invisible actions (Android 10+ messaging apps sometimes place Car reply actions there).
        for (a in NotificationCompat.getInvisibleActions(n)) {
            if (!a.remoteInputs.isNullOrEmpty() && a.actionIntent != null) return a
        }
        return null
    }

    private fun findMarkReadIntent(n: Notification): PendingIntent? {
        val count = NotificationCompat.getActionCount(n)
        for (i in 0 until count) {
            val a = NotificationCompat.getAction(n, i) ?: continue
            if (a.semanticAction == NotificationCompat.Action.SEMANTIC_ACTION_MARK_AS_READ && a.actionIntent != null) {
                return a.actionIntent
            }
        }
        for (a in NotificationCompat.getInvisibleActions(n)) {
            if (a.semanticAction == NotificationCompat.Action.SEMANTIC_ACTION_MARK_AS_READ && a.actionIntent != null) {
                return a.actionIntent
            }
        }
        return null
    }

    private fun resolveAppLabel(context: Context, packageName: String): String =
        runCatching {
            val pm = context.packageManager
            pm.getApplicationLabel(pm.getApplicationInfo(packageName, 0)).toString().trim()
        }.getOrNull().orEmpty().ifBlank { packageName }

    /** Pure helper: classifies a notification package into WhatsApp, SMS/Text, or Other Chat. */
    fun classifyChannel(packageName: String, appLabel: String = ""): ChannelType {
        val pkg = packageName.lowercase()
        val lbl = appLabel.lowercase()
        return when {
            pkg in WHATSAPP_PACKAGES || pkg.contains("whatsapp") || lbl.contains("whatsapp") -> ChannelType.WHATSAPP
            pkg in SMS_PACKAGES || pkg.contains("mms") || pkg.contains("sms") || pkg.contains("messaging") -> ChannelType.SMS
            else -> ChannelType.OTHER
        }
    }

    /** Pure helper: formats a natural spoken summary for reading a conversation aloud in the car. */
    fun formatSpokenSummary(thread: ConversationThread): String {
        val channelPrefix = when (thread.channel) {
            ChannelType.WHATSAPP -> "WhatsApp message from ${thread.title}"
            ChannelType.SMS -> "Text message from ${thread.title}"
            ChannelType.OTHER -> "${thread.appLabel} message from ${thread.title}"
        }
        val unread = thread.messages.filterNot { it.fromUser }.takeLast(3)
        val lines = if (unread.isNotEmpty()) unread else thread.messages.takeLast(2)
        val body = lines.joinToString(". ") { line ->
            if (thread.isGroup && line.sender.isNotBlank() && line.sender != thread.title) {
                "${line.sender} says: ${line.text}"
            } else {
                line.text
            }
        }
        return if (body.isBlank()) channelPrefix else "$channelPrefix. $body"
    }

    /** Pure helper: filters threads by channel tab (null = All). */
    fun filterByChannel(
        threads: List<ConversationThread>,
        channel: ChannelType?,
    ): List<ConversationThread> =
        if (channel == null) threads else threads.filter { it.channel == channel }
}
