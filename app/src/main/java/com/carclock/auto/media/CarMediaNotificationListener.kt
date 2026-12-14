package com.carclock.auto.media

import android.content.ComponentName
import android.content.Context
import android.provider.Settings
import android.service.notification.NotificationListenerService
import android.service.notification.StatusBarNotification
import com.carclock.auto.AppLog
import com.carclock.auto.messaging.CarMessageStore
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow

/**
 * Shared [NotificationListenerService] enabling both:
 * 1. `MediaSessionManager.getActiveSessions(...)` for active car media controls, and
 * 2. SMS/RCS and WhatsApp `MessagingStyle` + `RemoteInput` direct-reply messaging in the car.
 */
class CarMediaNotificationListener : NotificationListenerService() {

    override fun onListenerConnected() {
        super.onListenerConnected()
        _connected.value = true
        AppLog.i("Notification Listener connected (Media Sessions + SMS/WhatsApp Messages active)")
        CarMediaHub.refreshSessions(applicationContext)
        syncMessages()
    }

    override fun onListenerDisconnected() {
        _connected.value = false
        CarMessageStore.clearAll()
        AppLog.i("Notification Listener disconnected")
        super.onListenerDisconnected()
    }

    override fun onNotificationPosted(sbn: StatusBarNotification?) {
        syncMessages()
    }

    override fun onNotificationRemoved(sbn: StatusBarNotification?) {
        syncMessages()
    }

    private fun syncMessages() {
        val active = runCatching { activeNotifications }.getOrNull()
        CarMessageStore.syncFromNotifications(applicationContext, active)
    }

    companion object {
        private val _connected = MutableStateFlow(false)
        val connected: StateFlow<Boolean> = _connected.asStateFlow()

        fun componentName(context: Context): ComponentName =
            ComponentName(context.applicationContext, CarMediaNotificationListener::class.java)

        /** Checks whether the user has enabled Notification Access for this service in Android Settings. */
        fun isEnabled(context: Context): Boolean {
            if (_connected.value) return true
            val flat = runCatching {
                Settings.Secure.getString(context.contentResolver, "enabled_notification_listeners")
            }.getOrNull().orEmpty()
            val expected = componentName(context).flattenToString()
            val shortName = componentName(context).flattenToShortString()
            return flat.split(':').any { it == expected || it == shortName }
        }
    }
}
