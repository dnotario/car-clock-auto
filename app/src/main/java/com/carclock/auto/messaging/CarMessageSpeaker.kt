package com.carclock.auto.messaging

import android.content.Context
import android.media.AudioAttributes
import android.media.AudioFocusRequest
import android.media.AudioManager
import android.os.Bundle
import android.speech.tts.TextToSpeech
import android.speech.tts.UtteranceProgressListener
import com.carclock.auto.AppLog
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import java.util.Locale

/**
 * Reads incoming SMS and WhatsApp messages aloud using local Android [TextToSpeech] with
 * `USAGE_MEDIA` so speech routes through the car's speakers over AAP when Car Audio is enabled,
 * while properly requesting and abandoning Android transient ducking audio focus
 * (`AUDIOFOCUS_GAIN_TRANSIENT_MAY_DUCK`) so background music ducks cleanly and resumes afterward.
 */
object CarMessageSpeaker {

    private val lock = Any()
    private var tts: TextToSpeech? = null
    private var ready = false
    private var pendingText: String? = null
    private var pendingThreadKey: String? = null
    private var activeUtteranceId: String? = null
    private var appContext: Context? = null
    private var activeFocusRequest: AudioFocusRequest? = null

    private val _speakingThreadKey = MutableStateFlow<String?>(null)
    val speakingThreadKey: StateFlow<String?> = _speakingThreadKey.asStateFlow()

    private val _isSpeaking = MutableStateFlow(false)
    val isSpeaking: StateFlow<Boolean> = _isSpeaking.asStateFlow()

    private val speechAttributes: AudioAttributes = AudioAttributes.Builder()
        .setUsage(AudioAttributes.USAGE_MEDIA)
        .setContentType(AudioAttributes.CONTENT_TYPE_SPEECH)
        .build()

    fun speak(context: Context, text: String, threadKey: String? = null) {
        val clean = text.trim()
        if (clean.isEmpty()) return
        val appCtx = context.applicationContext
        synchronized(lock) {
            appContext = appCtx
            if (tts == null) {
                pendingText = clean
                pendingThreadKey = threadKey
                _speakingThreadKey.value = threadKey
                _isSpeaking.value = true
                tts = TextToSpeech(appCtx) { status ->
                    synchronized(lock) {
                        if (status == TextToSpeech.SUCCESS) {
                            ready = true
                            tts?.language = Locale.getDefault()
                            tts?.setAudioAttributes(speechAttributes)
                            tts?.setOnUtteranceProgressListener(utteranceListener)
                            val nextText = pendingText
                            val nextKey = pendingThreadKey
                            pendingText = null
                            pendingThreadKey = null
                            if (nextText != null) {
                                speakLocked(nextText, nextKey)
                            }
                        } else {
                            AppLog.w("TextToSpeech init failed (status=$status)")
                            pendingText = null
                            pendingThreadKey = null
                            clearSpeakingLocked()
                        }
                    }
                }
            } else if (ready) {
                speakLocked(clean, threadKey)
            } else {
                pendingText = clean
                pendingThreadKey = threadKey
                _speakingThreadKey.value = threadKey
                _isSpeaking.value = true
            }
        }
    }

    fun readThread(context: Context, thread: CarMessageStore.ConversationThread) {
        speak(context, CarMessageStore.formatSpokenSummary(thread), threadKey = thread.key)
    }

    /** Stops speech immediately and abandons transient ducking audio focus. */
    fun stop() {
        synchronized(lock) {
            pendingText = null
            pendingThreadKey = null
            activeUtteranceId = null
            if (ready) {
                runCatching { tts?.stop() }
            }
            clearSpeakingLocked()
            abandonFocusLocked()
        }
    }

    private val utteranceListener = object : UtteranceProgressListener() {
        override fun onStart(utteranceId: String?) = Unit

        override fun onDone(utteranceId: String?) {
            synchronized(lock) {
                if (utteranceId == null || utteranceId == activeUtteranceId) {
                    activeUtteranceId = null
                    clearSpeakingLocked()
                    abandonFocusLocked()
                }
            }
        }

        @Deprecated("Deprecated in Java")
        override fun onError(utteranceId: String?) {
            synchronized(lock) {
                if (utteranceId == null || utteranceId == activeUtteranceId) {
                    activeUtteranceId = null
                    clearSpeakingLocked()
                    abandonFocusLocked()
                }
            }
        }

        override fun onError(utteranceId: String?, errorCode: Int) {
            synchronized(lock) {
                if (utteranceId == null || utteranceId == activeUtteranceId) {
                    activeUtteranceId = null
                    clearSpeakingLocked()
                    abandonFocusLocked()
                }
            }
        }

        override fun onStop(utteranceId: String?, interrupted: Boolean) {
            synchronized(lock) {
                if (!interrupted && (utteranceId == null || utteranceId == activeUtteranceId)) {
                    activeUtteranceId = null
                    clearSpeakingLocked()
                    abandonFocusLocked()
                }
            }
        }
    }

    private fun clearSpeakingLocked() {
        _isSpeaking.value = false
        _speakingThreadKey.value = null
    }

    private fun speakLocked(text: String, threadKey: String?) {
        requestTransientDuckFocusLocked()
        val id = "carclock-msg-${System.currentTimeMillis()}"
        activeUtteranceId = id
        _speakingThreadKey.value = threadKey
        _isSpeaking.value = true
        val params = Bundle()
        runCatching {
            tts?.speak(text, TextToSpeech.QUEUE_FLUSH, params, id)
        }.onFailure {
            activeUtteranceId = null
            clearSpeakingLocked()
            abandonFocusLocked()
        }
    }

    private fun requestTransientDuckFocusLocked() {
        val ctx = appContext ?: return
        val am = ctx.getSystemService(AudioManager::class.java) ?: return
        if (activeFocusRequest != null) return
        val req = AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN_TRANSIENT_MAY_DUCK)
            .setAudioAttributes(speechAttributes)
            .setAcceptsDelayedFocusGain(false)
            .setOnAudioFocusChangeListener { change ->
                if (change == AudioManager.AUDIOFOCUS_LOSS || change == AudioManager.AUDIOFOCUS_LOSS_TRANSIENT) {
                    stop()
                }
            }
            .build()
        val granted = runCatching { am.requestAudioFocus(req) == AudioManager.AUDIOFOCUS_REQUEST_GRANTED }
            .getOrDefault(false)
        if (granted) {
            activeFocusRequest = req
        }
    }

    private fun abandonFocusLocked() {
        val req = activeFocusRequest ?: return
        activeFocusRequest = null
        val am = appContext?.getSystemService(AudioManager::class.java) ?: return
        runCatching { am.abandonAudioFocusRequest(req) }
    }
}
