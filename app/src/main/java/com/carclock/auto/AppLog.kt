package com.carclock.auto

import android.util.Log
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import net.prototux.aare.aap.AapLog
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

/**
 * In-memory ring buffer + Logcat sink implementing `:aap`'s [AapLog].
 */
object AppLog : AapLog {
    private const val TAG = "CarClockAuto"
    private const val MAX_LINES = 150
    private val lock = Any()
    private val buffer = ArrayDeque<String>(MAX_LINES)
    private val _lines = MutableStateFlow<List<String>>(emptyList())
    val lines: StateFlow<List<String>> = _lines.asStateFlow()

    @Volatile
    var verbose: Boolean = false

    private fun append(level: String, msg: String, t: Throwable? = null) {
        val ts = SimpleDateFormat("HH:mm:ss", Locale.US).format(Date())
        val line = buildString {
            append(ts).append(" ").append(level).append(" ").append(msg)
            if (t != null) append(" (").append(t.javaClass.simpleName).append(": ").append(t.message).append(")")
        }
        synchronized(lock) {
            if (buffer.size >= MAX_LINES) buffer.removeFirst()
            buffer.addLast(line)
            _lines.value = buffer.toList()
        }
    }

    override fun d(msg: String) {
        if (!verbose) return
        Log.d(TAG, msg)
        append("D", msg)
    }

    override fun i(msg: String) {
        Log.i(TAG, msg)
        append("I", msg)
    }

    override fun w(msg: String, t: Throwable?) {
        Log.w(TAG, msg, t)
        append("W", msg, t)
    }

    override fun e(msg: String, t: Throwable?) {
        Log.e(TAG, msg, t)
        append("E", msg, t)
    }

    fun clear() {
        synchronized(lock) {
            buffer.clear()
            _lines.value = emptyList()
        }
    }
}
