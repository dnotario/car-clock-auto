package com.carclock.auto.nav

import android.content.Context
import android.media.AudioAttributes
import android.os.Bundle
import android.speech.tts.TextToSpeech
import android.speech.tts.UtteranceProgressListener
import com.carclock.auto.AppLog
import com.carclock.auto.audio.CarAudioFocusCoordinator
import java.util.Locale

/**
 * Speaks Drive3D turn-by-turn navigation prompts using native Android [TextToSpeech] with
 * `USAGE_ASSISTANCE_NAVIGATION_GUIDANCE` and transient ducking focus
 * (`AUDIOFOCUS_GAIN_TRANSIENT_MAY_DUCK` via [CarAudioFocusCoordinator]).
 *
 * Background music smoothly ducks underneath turn prompts without pausing, and navigation
 * prompts yield silently whenever the driver is speaking into the microphone.
 */
object CarNavPromptSpeaker {

    private val lock = Any()
    private var tts: TextToSpeech? = null
    private var ready = false
    private var pendingText: String? = null
    private var activeUtteranceId: String? = null
    private var appContext: Context? = null

    private val navAttributes: AudioAttributes = AudioAttributes.Builder()
        .setUsage(AudioAttributes.USAGE_ASSISTANCE_NAVIGATION_GUIDANCE)
        .setContentType(AudioAttributes.CONTENT_TYPE_SPEECH)
        .build()

    init {
        CarAudioFocusCoordinator.registerInterruptCallbacks(stopNavPrompt = { stop() })
    }

    fun speak(context: Context, text: String) {
        val clean = text.trim()
        if (clean.isEmpty()) return
        val appCtx = context.applicationContext

        // Never interrupt or bleed into live driver voice dictation
        if (CarAudioFocusCoordinator.isVoiceInputActive()) return

        synchronized(lock) {
            appContext = appCtx
            if (tts == null) {
                pendingText = clean
                tts = TextToSpeech(appCtx) { status ->
                    synchronized(lock) {
                        if (status == TextToSpeech.SUCCESS) {
                            ready = true
                            tts?.language = Locale.getDefault()
                            tts?.setAudioAttributes(navAttributes)
                            tts?.setSpeechRate(1.04f)
                            tts?.setOnUtteranceProgressListener(utteranceListener)
                            val nextText = pendingText
                            pendingText = null
                            if (nextText != null) {
                                speakLocked(appCtx, nextText)
                            }
                        } else {
                            AppLog.w("NavPrompt TTS init failed (status=$status)")
                            pendingText = null
                            CarAudioFocusCoordinator.releaseNavDuck()
                        }
                    }
                }
            } else if (ready) {
                speakLocked(appCtx, clean)
            } else {
                pendingText = clean
            }
        }
    }

    fun stop() {
        synchronized(lock) {
            pendingText = null
            activeUtteranceId = null
            if (ready) {
                runCatching { tts?.stop() }
            }
        }
        CarAudioFocusCoordinator.releaseNavDuck()
    }

    private val utteranceListener = object : UtteranceProgressListener() {
        override fun onStart(utteranceId: String?) = Unit

        override fun onDone(utteranceId: String?) = finishUtterance(utteranceId)

        @Deprecated("Deprecated in Java")
        override fun onError(utteranceId: String?) = finishUtterance(utteranceId)

        override fun onError(utteranceId: String?, errorCode: Int) = finishUtterance(utteranceId)

        override fun onStop(utteranceId: String?, interrupted: Boolean) {
            if (!interrupted) finishUtterance(utteranceId)
        }
    }

    private fun finishUtterance(utteranceId: String?) {
        val shouldRelease = synchronized(lock) {
            if (utteranceId == null || utteranceId == activeUtteranceId) {
                activeUtteranceId = null
                true
            } else {
                false
            }
        }
        if (shouldRelease) {
            CarAudioFocusCoordinator.releaseNavDuck()
        }
    }

    private fun speakLocked(ctx: Context, text: String) {
        if (!CarAudioFocusCoordinator.acquireNavDuck(ctx)) {
            return
        }
        val id = "carclock-nav-${System.currentTimeMillis()}"
        activeUtteranceId = id
        val params = Bundle()
        runCatching {
            tts?.speak(text, TextToSpeech.QUEUE_FLUSH, params, id)
        }.onFailure {
            activeUtteranceId = null
            CarAudioFocusCoordinator.releaseNavDuck()
        }
    }
}
