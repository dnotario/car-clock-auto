package com.carclock.auto.messaging

import android.content.Context
import android.media.AudioAttributes
import android.os.Bundle
import android.speech.tts.TextToSpeech
import com.carclock.auto.AppLog
import java.util.Locale

/**
 * Reads incoming SMS and WhatsApp messages aloud using local Android [TextToSpeech] with
 * `USAGE_MEDIA` so speech automatically routes through the car's speakers over AAP when
 * Car Audio is enabled.
 */
object CarMessageSpeaker {

    private val lock = Any()
    private var tts: TextToSpeech? = null
    private var ready = false
    private var pendingText: String? = null

    fun speak(context: Context, text: String) {
        val clean = text.trim()
        if (clean.isEmpty()) return
        synchronized(lock) {
            if (tts == null) {
                pendingText = clean
                tts = TextToSpeech(context.applicationContext) { status ->
                    synchronized(lock) {
                        if (status == TextToSpeech.SUCCESS) {
                            ready = true
                            tts?.language = Locale.getDefault()
                            tts?.setAudioAttributes(
                                AudioAttributes.Builder()
                                    .setUsage(AudioAttributes.USAGE_MEDIA)
                                    .setContentType(AudioAttributes.CONTENT_TYPE_SPEECH)
                                    .build(),
                            )
                            pendingText?.let { speakLocked(it) }
                            pendingText = null
                        } else {
                            AppLog.w("TextToSpeech init failed (status=$status)")
                            pendingText = null
                        }
                    }
                }
            } else if (ready) {
                speakLocked(clean)
            } else {
                pendingText = clean
            }
        }
    }

    fun readThread(context: Context, thread: CarMessageStore.ConversationThread) {
        speak(context, CarMessageStore.formatSpokenSummary(thread))
    }

    /** Stops speech immediately (called before opening the microphone for voice dictation). */
    fun stop() {
        synchronized(lock) {
            pendingText = null
            if (ready) {
                runCatching { tts?.stop() }
            }
        }
    }

    private fun speakLocked(text: String) {
        val params = Bundle()
        runCatching {
            tts?.speak(text, TextToSpeech.QUEUE_FLUSH, params, "carclock-msg-${System.currentTimeMillis()}")
        }
    }
}
