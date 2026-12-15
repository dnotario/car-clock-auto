package com.carclock.auto.ui

import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.os.Build
import android.os.Bundle
import android.view.WindowManager
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawingPadding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardActions
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
import androidx.compose.material3.Text
import androidx.compose.material3.darkColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.focus.FocusRequester
import androidx.compose.ui.focus.focusRequester
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalSoftwareKeyboardController
import androidx.compose.ui.text.TextRange
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.input.TextFieldValue
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.core.app.NotificationCompat
import com.carclock.auto.AppLog
import com.carclock.auto.R
import com.carclock.auto.media.CarMediaHub
import com.carclock.auto.nav.CarNavHub
import kotlinx.coroutines.delay

/**
 * Lightweight phone keyboard handoff screen launched when the user taps destination or Spotify
 * search on the projected car display (where Android's VirtualDisplay has no soft keyboard).
 *
 * Every keystroke mirrors live into Drive3D or Spotify search on the car screen, and submitting
 * sends the final query and dismisses immediately.
 */
class PhoneKeyboardActivity : ComponentActivity() {

    private val activeMode = mutableStateOf(MODE_DESTINATION)
    private val initialText = mutableStateOf("")

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O_MR1) {
            setShowWhenLocked(true)
            setTurnScreenOn(true)
        } else {
            @Suppress("DEPRECATION")
            window.addFlags(
                WindowManager.LayoutParams.FLAG_SHOW_WHEN_LOCKED or
                    WindowManager.LayoutParams.FLAG_TURN_SCREEN_ON,
            )
        }
        applyIntentExtras(intent)
        cancelFallbackNotification(this)

        setContent {
            MaterialTheme(colorScheme = darkColorScheme(primary = Color(0xFF38BDF8))) {
                val mode = activeMode.value
                var recentQueries by remember(mode) {
                    mutableStateOf(PhoneKeyboardHistory.load(this, mode))
                }
                PhoneCarKeyboardScreen(
                    mode = mode,
                    initialQuery = initialText.value,
                    recentQueries = recentQueries,
                    onClearRecents = {
                        PhoneKeyboardHistory.clear(this, mode)
                        recentQueries = emptyList()
                    },
                    onQueryChanged = { q ->
                        if (activeMode.value == MODE_SPOTIFY_SEARCH) {
                            CarMediaHub.updateLiveSpotifySearchQuery(q)
                        } else {
                            CarNavHub.updateLiveSearchQuery(activeMode.value, q)
                        }
                    },
                    onSubmit = { q ->
                        val trimmed = q.trim()
                        if (trimmed.isNotEmpty()) {
                            PhoneKeyboardHistory.saveQuery(this, activeMode.value, trimmed)
                            if (activeMode.value == MODE_SPOTIFY_SEARCH) {
                                CarMediaHub.searchSpotify(this, trimmed)
                            } else {
                                CarNavHub.submitSearchQuery(activeMode.value, trimmed)
                            }
                        }
                        finish()
                    },
                    onClose = { finish() },
                )
            }
        }
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        setIntent(intent)
        applyIntentExtras(intent)
        cancelFallbackNotification(this)
    }

    private fun applyIntentExtras(intent: Intent?) {
        val mode = intent?.getStringExtra(EXTRA_MODE)
        activeMode.value = when (mode) {
            MODE_ALONG_ROUTE -> MODE_ALONG_ROUTE
            MODE_SPOTIFY_SEARCH -> MODE_SPOTIFY_SEARCH
            else -> MODE_DESTINATION
        }
        initialText.value = intent?.getStringExtra(EXTRA_INITIAL_QUERY).orEmpty()
    }

    companion object {
        const val MODE_DESTINATION = "destination"
        const val MODE_ALONG_ROUTE = "along-route"
        const val MODE_SPOTIFY_SEARCH = "spotify-search"
        private const val EXTRA_MODE = "mode"
        private const val EXTRA_INITIAL_QUERY = "initial_query"
        private const val NOTIF_CHANNEL_ID = "car_keyboard_handoff"
        private const val NOTIF_ID = 4209

        fun createIntent(context: Context, mode: String, initialQuery: String): Intent {
            val normalizedMode = when (mode) {
                MODE_ALONG_ROUTE -> MODE_ALONG_ROUTE
                MODE_SPOTIFY_SEARCH -> MODE_SPOTIFY_SEARCH
                else -> MODE_DESTINATION
            }
            return Intent(context, PhoneKeyboardActivity::class.java)
                .putExtra(EXTRA_MODE, normalizedMode)
                .putExtra(EXTRA_INITIAL_QUERY, initialQuery)
                .addFlags(
                    Intent.FLAG_ACTIVITY_NEW_TASK or
                        Intent.FLAG_ACTIVITY_SINGLE_TOP or
                        Intent.FLAG_ACTIVITY_CLEAR_TOP,
                )
        }

        /**
         * Opens [PhoneKeyboardActivity] directly on the phone display. If Android's background
         * activity launch restrictions block direct launch, posts a high-priority tap-to-type
         * notification so the user can open the keyboard in 1 tap.
         */
        fun launchOrNotify(context: Context, mode: String, initialQuery: String = ""): Boolean {
            val appCtx = context.applicationContext
            val intent = createIntent(appCtx, mode, initialQuery)
            val started = runCatching {
                appCtx.startActivity(intent)
                true
            }.onFailure { e ->
                AppLog.w("Direct phone keyboard launch blocked (${e.message}); posting tap-to-type notification")
            }.getOrDefault(false)

            // Always ensure a fallback notification is available if direct launch failed
            if (!started) {
                postFallbackNotification(appCtx, mode, intent)
            }
            return started
        }

        private fun postFallbackNotification(context: Context, mode: String, intent: Intent) {
            val nm = context.getSystemService(NotificationManager::class.java) ?: return
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                val ch = NotificationChannel(
                    NOTIF_CHANNEL_ID,
                    "Car Screen Keyboard",
                    NotificationManager.IMPORTANCE_HIGH,
                ).apply {
                    description = "Tap to type destinations or Spotify searches on your phone for the car display"
                }
                nm.createNotificationChannel(ch)
            }
            val pending = PendingIntent.getActivity(
                context,
                NOTIF_ID,
                intent,
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE,
            )
            val title = when (mode) {
                MODE_ALONG_ROUTE -> "Type stop along route for Car Screen"
                MODE_SPOTIFY_SEARCH -> "Search Spotify for Car Screen"
                else -> "Type destination for Car Screen"
            }
            val notif = NotificationCompat.Builder(context, NOTIF_CHANNEL_ID)
                .setSmallIcon(R.drawable.ic_launcher_foreground)
                .setContentTitle(title)
                .setContentText("Tap here to open your phone keyboard and search live on the car screen.")
                .setPriority(NotificationCompat.PRIORITY_HIGH)
                .setCategory(NotificationCompat.CATEGORY_NAVIGATION)
                .setAutoCancel(true)
                .setContentIntent(pending)
                .build()
            try { nm.notify(NOTIF_ID, notif) } catch (_: Throwable) {}
        }

        private fun cancelFallbackNotification(context: Context) {
            try {
                context.getSystemService(NotificationManager::class.java)?.cancel(NOTIF_ID)
            } catch (_: Throwable) {}
        }
    }
}

internal object PhoneKeyboardHistory {
    private const val PREFS_NAME = "carclock_keyboard_history"
    private const val DELIM = "\u001F"
    const val MAX_ITEMS = 6

    private fun keyFor(mode: String): String =
        if (mode == PhoneKeyboardActivity.MODE_SPOTIFY_SEARCH) "recent_spotify" else "recent_nav"

    fun record(existing: List<String>, query: String, maxItems: Int = MAX_ITEMS): List<String> {
        val trimmed = query.trim()
        if (trimmed.isEmpty()) return existing.take(maxItems)
        val filtered = existing.filterNot { it.equals(trimmed, ignoreCase = true) }
        return (listOf(trimmed) + filtered).take(maxItems)
    }

    fun load(context: Context, mode: String): List<String> {
        val raw = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
            .getString(keyFor(mode), null)
            .orEmpty()
        if (raw.isBlank()) return emptyList()
        return raw.split(DELIM).map { it.trim() }.filter { it.isNotEmpty() }.take(MAX_ITEMS)
    }

    fun saveQuery(context: Context, mode: String, query: String) {
        val updated = record(load(context, mode), query)
        context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
            .edit()
            .putString(keyFor(mode), updated.joinToString(DELIM))
            .apply()
    }

    fun clear(context: Context, mode: String) {
        context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
            .edit()
            .remove(keyFor(mode))
            .apply()
    }
}

@Composable
private fun PhoneCarKeyboardScreen(
    mode: String,
    initialQuery: String,
    recentQueries: List<String>,
    onClearRecents: () -> Unit,
    onQueryChanged: (String) -> Unit,
    onSubmit: (String) -> Unit,
    onClose: () -> Unit,
) {
    var fieldValue by remember(initialQuery, mode) {
        mutableStateOf(TextFieldValue(text = initialQuery, selection = TextRange(initialQuery.length)))
    }
    val focusRequester = remember { FocusRequester() }
    val keyboardController = LocalSoftwareKeyboardController.current

    LaunchedEffect(mode, initialQuery) {
        delay(80L)
        try { focusRequester.requestFocus() } catch (_: Throwable) {}
        keyboardController?.show()
    }

    val isAlong = mode == PhoneKeyboardActivity.MODE_ALONG_ROUTE
    val isSpotify = mode == PhoneKeyboardActivity.MODE_SPOTIFY_SEARCH
    val accent = if (isSpotify) Color(0xFF22C55E) else Color(0xFF38BDF8)
    val quickCategories = remember(isSpotify) {
        if (isSpotify) {
            listOf(
                "Road Trip" to "road trip",
                "Focus" to "focus instrumental",
                "Chill" to "chill hits",
                "Tech Podcast" to "tech podcast",
                "News" to "daily news podcast",
                "Workout" to "workout",
            )
        } else {
            listOf(
                "Gas" to "gas station",
                "Coffee" to "coffee",
                "Food" to "restaurant",
                "EV Charge" to "ev charging",
                "Parking" to "parking",
                "Grocery" to "grocery",
            )
        }
    }

    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(Brush.verticalGradient(listOf(Color(0xFF0A1224), Color(0xFF050811))))
            .safeDrawingPadding()
            .imePadding()
            .padding(20.dp),
    ) {
        Column(
            modifier = Modifier.fillMaxSize(),
            verticalArrangement = Arrangement.spacedBy(14.dp),
        ) {
            // Header with clear car-screen handoff callout
            Row(
                modifier = Modifier.fillMaxWidth(),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.SpaceBetween,
            ) {
                Row(
                    modifier = Modifier
                        .weight(1f)
                        .padding(end = 10.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(12.dp),
                ) {
                    Box(
                        modifier = Modifier
                            .size(46.dp)
                            .clip(CircleShape)
                            .background(accent.copy(alpha = 0.16f))
                            .border(1.dp, accent.copy(alpha = 0.45f), CircleShape),
                        contentAlignment = Alignment.Center,
                    ) {
                        Icon(
                            imageVector = if (isSpotify) CarIcons.MusicNote else CarIcons.Navigation,
                            contentDescription = null,
                            tint = accent,
                            modifier = Modifier.size(22.dp),
                        )
                    }
                    Column(modifier = Modifier.weight(1f)) {
                        Text(
                            text = when {
                                isSpotify -> "Spotify Car Search"
                                isAlong -> "Search Along Route"
                                else -> "Car Destination Keyboard"
                            },
                            color = Color(0xFFF8FAFC),
                            fontSize = 20.sp,
                            fontWeight = FontWeight.Bold,
                            maxLines = 1,
                            overflow = androidx.compose.ui.text.style.TextOverflow.Ellipsis,
                        )
                        Text(
                            text = if (isSpotify) {
                                "Search songs, albums, playlists & podcasts for your car"
                            } else {
                                "Mirrors live to your car screen as you type"
                            },
                            color = Color(0xFF94A3B8),
                            fontSize = 13.sp,
                            maxLines = 2,
                            overflow = androidx.compose.ui.text.style.TextOverflow.Ellipsis,
                        )
                    }
                }

                Box(
                    modifier = Modifier
                        .size(48.dp)
                        .clip(CircleShape)
                        .background(Color(0xFF1E293B))
                        .clickable(onClick = onClose),
                    contentAlignment = Alignment.Center,
                ) {
                    Icon(
                        imageVector = CarIcons.Close,
                        contentDescription = "Close",
                        tint = Color(0xFFE2E8F0),
                        modifier = Modifier.size(22.dp),
                    )
                }
            }

            OutlinedTextField(
                value = fieldValue,
                onValueChange = { updated ->
                    fieldValue = updated
                    onQueryChanged(updated.text)
                },
                modifier = Modifier
                    .fillMaxWidth()
                    .focusRequester(focusRequester),
                singleLine = true,
                placeholder = {
                    Text(
                        text = when {
                            isSpotify -> "Song, artist, album, or podcast…"
                            isAlong -> "Coffee, gas, restaurants along route…"
                            else -> "Type address, place, or category…"
                        },
                        color = Color(0xFF94A3B8),
                    )
                },
                trailingIcon = if (fieldValue.text.isNotEmpty()) {
                    {
                        Box(
                            modifier = Modifier
                                .size(38.dp)
                                .clip(CircleShape)
                                .background(Color(0xFF1E293B))
                                .clickable {
                                    fieldValue = TextFieldValue("")
                                    onQueryChanged("")
                                },
                            contentAlignment = Alignment.Center,
                        ) {
                            Icon(
                                imageVector = CarIcons.Close,
                                contentDescription = "Clear search",
                                tint = Color(0xFFE2E8F0),
                                modifier = Modifier.size(18.dp),
                            )
                        }
                    }
                } else {
                    null
                },
                colors = OutlinedTextFieldDefaults.colors(
                    focusedTextColor = Color(0xFFF8FAFC),
                    unfocusedTextColor = Color(0xFFF8FAFC),
                    focusedBorderColor = accent,
                    unfocusedBorderColor = Color(0xFF334155),
                    focusedContainerColor = Color(0xFF0F172A),
                    unfocusedContainerColor = Color(0xFF0F172A),
                    cursorColor = accent,
                ),
                shape = RoundedCornerShape(18.dp),
                keyboardOptions = KeyboardOptions(imeAction = ImeAction.Search),
                keyboardActions = KeyboardActions(
                    onSearch = { onSubmit(fieldValue.text) },
                ),
            )

            // 1-tap Recent Searches section (persisted across drives)
            if (recentQueries.isNotEmpty()) {
                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically,
                    ) {
                        Text(
                            text = "Recent",
                            color = Color(0xFF94A3B8),
                            fontSize = 13.sp,
                            fontWeight = FontWeight.Bold,
                        )
                        Box(
                            modifier = Modifier
                                .height(36.dp)
                                .clip(CircleShape)
                                .clickable(onClick = onClearRecents)
                                .padding(horizontal = 12.dp),
                            contentAlignment = Alignment.Center,
                        ) {
                            Text(
                                text = "Clear",
                                color = accent,
                                fontSize = 13.sp,
                                fontWeight = FontWeight.SemiBold,
                            )
                        }
                    }
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .horizontalScroll(rememberScrollState()),
                        horizontalArrangement = Arrangement.spacedBy(8.dp),
                    ) {
                        recentQueries.forEach { recent ->
                            Row(
                                modifier = Modifier
                                    .height(44.dp)
                                    .clip(CircleShape)
                                    .background(accent.copy(alpha = 0.14f))
                                    .border(1.dp, accent.copy(alpha = 0.42f), CircleShape)
                                    .clickable {
                                        fieldValue = TextFieldValue(recent, TextRange(recent.length))
                                        onQueryChanged(recent)
                                        onSubmit(recent)
                                    }
                                    .padding(horizontal = 14.dp),
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(6.dp),
                            ) {
                                Icon(
                                    imageVector = CarIcons.Search,
                                    contentDescription = null,
                                    tint = accent,
                                    modifier = Modifier.size(16.dp),
                                )
                                Text(
                                    text = recent,
                                    color = Color(0xFFF8FAFC),
                                    fontSize = 14.sp,
                                    fontWeight = FontWeight.SemiBold,
                                )
                            }
                        }
                    }
                }
            }

            // Quick 1-tap category pills
            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Text(
                    text = if (isSpotify) "Quick Picks" else "Quick Categories",
                    color = Color(0xFF94A3B8),
                    fontSize = 12.sp,
                    fontWeight = FontWeight.Bold,
                )
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .horizontalScroll(rememberScrollState()),
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                ) {
                    quickCategories.forEach { (label, query) ->
                        Box(
                            modifier = Modifier
                                .clip(CircleShape)
                                .background(Color(0xFF1E293B))
                                .border(1.dp, Color(0xFF334155), CircleShape)
                                .clickable {
                                    fieldValue = TextFieldValue(query, TextRange(query.length))
                                    onQueryChanged(query)
                                    onSubmit(query)
                                }
                                .padding(horizontal = 16.dp, vertical = 10.dp),
                        ) {
                            Text(
                                text = label,
                                color = Color(0xFFE2E8F0),
                                fontSize = 14.sp,
                                fontWeight = FontWeight.SemiBold,
                            )
                        }
                    }
                }
            }

            Spacer(modifier = Modifier.weight(1f))

            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(12.dp),
            ) {
                Button(
                    onClick = { onSubmit(fieldValue.text) },
                    enabled = fieldValue.text.isNotBlank(),
                    modifier = Modifier
                        .weight(1f)
                        .height(54.dp),
                    shape = RoundedCornerShape(18.dp),
                    colors = ButtonDefaults.buttonColors(
                        containerColor = if (isSpotify) Color(0xFF22C55E) else Color(0xFF0EA5E9),
                        contentColor = Color(0xFF04101C),
                    ),
                ) {
                    Text(
                        text = when {
                            isSpotify -> "Search Spotify on Car"
                            isAlong -> "Search Along Route on Car"
                            else -> "Search on Car Screen"
                        },
                        fontSize = 16.sp,
                        fontWeight = FontWeight.Bold,
                    )
                }
            }
        }
    }
}
