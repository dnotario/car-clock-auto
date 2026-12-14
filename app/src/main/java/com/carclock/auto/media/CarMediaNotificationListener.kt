package com.carclock.auto.media

import android.content.ComponentName
import android.content.Context
import android.provider.Settings
import android.service.notification.NotificationListenerService
import com.carclock.auto.AppLog
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow

/**
 * Lightweight [NotificationListenerService] required by Android's
 * [android.media.session.MediaSessionManager.getActiveSessions] so CarClock Auto can discover
 * and control any currently active media session on the phone directly from the car screen.
 */
class CarMediaNotificationListener : NotificationListenerService() {

    override fun onListenerConnected() {
        super.onListenerConnected()
        _connected.value = true
        AppLog.i("Media Notification Listener connected (MediaSessionManager active)")
        CarMediaHub.refreshSessions(applicationContext)
    }

    override fun onListenerDisconnected() {
        _connected.value = false
        AppLog.i("Media Notification Listener disconnected")
        super.onListenerDisconnected()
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
