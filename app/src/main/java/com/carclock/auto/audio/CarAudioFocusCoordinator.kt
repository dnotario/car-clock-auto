package com.carclock.auto.audio

import android.content.Context
import android.media.AudioAttributes
import android.media.AudioFocusRequest
import android.media.AudioManager
import com.carclock.auto.AppLog
import com.carclock.auto.media.CarMediaHub

/**
 * Coordinates Android audio focus and explicit media playback control across CarClock Auto's
 * three spoken-audio domains so music behaves exactly like Apple CarPlay & Android Auto:
 *
 * - **[PauseReason.MESSAGE_TTS] (reading incoming SMS/WhatsApp aloud):**
 *   Requests `AUDIOFOCUS_GAIN_TRANSIENT_EXCLUSIVE` and explicitly pauses active media playback
 *   via [CarMediaHub], then resumes music only if it was playing beforehand and no other pause
 *   holder remains active.
 * - **[PauseReason.VOICE_INPUT] (driver speaking for message reply or map voice search):**
 *   Immediately interrupts any active message TTS or navigation prompt so the microphone hears
 *   only the driver, acquires `AUDIOFOCUS_GAIN_TRANSIENT_EXCLUSIVE` + pauses active media, and
 *   resumes music cleanly once recording ends.
 * - **Navigation Prompts ([acquireNavDuck] / [releaseNavDuck]):**
 *   Requests `AUDIOFOCUS_GAIN_TRANSIENT_MAY_DUCK` with `USAGE_ASSISTANCE_NAVIGATION_GUIDANCE`
 *   so background music **ducks** cleanly underneath turn-by-turn callouts without ever pausing.
 *   Yields silently if [PauseReason.VOICE_INPUT] is actively recording.
 */
object CarAudioFocusCoordinator {

    enum class PauseReason {
        MESSAGE_TTS,
        VOICE_INPUT,
    }

    /** Effects emitted by the pure [FocusStateMachine] for each state transition. */
    internal data class TransitionEffects(
        val interruptMessageTts: Boolean = false,
        val interruptNavPrompt: Boolean = false,
        val requestExclusiveFocus: Boolean = false,
        val abandonExclusiveFocus: Boolean = false,
        val pauseMusic: Boolean = false,
        val resumeMusic: Boolean = false,
        val requestNavDuckFocus: Boolean = false,
        val abandonNavDuckFocus: Boolean = false,
        val allowNavPromptToSpeak: Boolean = true,
    )

    /**
     * Pure, thread-confined state machine backing [CarAudioFocusCoordinator] so every interaction
     * between message TTS, voice dictation, nav prompt ducking, and music pause/resume can be
     * exhaustively unit-tested without Android framework mocks.
     */
    internal class FocusStateMachine {
        private val activePauseHolders = LinkedHashSet<PauseReason>()
        private var exclusiveFocusHeld = false
        private var pausedMusicByUs = false
        private var navDuckHeld = false

        val isVoiceInputActive: Boolean
            get() = PauseReason.VOICE_INPUT in activePauseHolders

        val isPauseActive: Boolean
            get() = activePauseHolders.isNotEmpty()

        val isNavDuckActive: Boolean
            get() = navDuckHeld

        val willResumeMusicOnRelease: Boolean
            get() = pausedMusicByUs

        fun acquirePause(reason: PauseReason, musicCurrentlyPlaying: Boolean): TransitionEffects {
            val wasEmpty = activePauseHolders.isEmpty()
            val added = activePauseHolders.add(reason)
            val interruptTts = reason == PauseReason.VOICE_INPUT && PauseReason.MESSAGE_TTS in activePauseHolders
            val interruptNav = reason == PauseReason.VOICE_INPUT && navDuckHeld
            if (interruptNav) {
                navDuckHeld = false
            }

            if (wasEmpty && added) {
                exclusiveFocusHeld = true
                pausedMusicByUs = musicCurrentlyPlaying
                return TransitionEffects(
                    interruptMessageTts = interruptTts,
                    interruptNavPrompt = interruptNav,
                    requestExclusiveFocus = true,
                    pauseMusic = musicCurrentlyPlaying,
                    abandonNavDuckFocus = interruptNav,
                )
            }

            // Already holding exclusive focus (e.g., TTS -> Voice handoff): keep music paused seamlessly
            // without losing the original pausedMusicByUs flag.
            if (!pausedMusicByUs && musicCurrentlyPlaying) {
                pausedMusicByUs = true
                return TransitionEffects(
                    interruptMessageTts = interruptTts,
                    interruptNavPrompt = interruptNav,
                    pauseMusic = true,
                    abandonNavDuckFocus = interruptNav,
                )
            }

            return TransitionEffects(
                interruptMessageTts = interruptTts,
                interruptNavPrompt = interruptNav,
                abandonNavDuckFocus = interruptNav,
            )
        }

        fun releasePause(reason: PauseReason): TransitionEffects {
            if (!activePauseHolders.remove(reason)) {
                return TransitionEffects()
            }
            if (activePauseHolders.isNotEmpty()) {
                // Another pause-holder (e.g., VOICE_INPUT after MESSAGE_TTS stopped) still owns pause.
                return TransitionEffects()
            }
            val shouldAbandon = exclusiveFocusHeld
            val shouldResume = pausedMusicByUs
            exclusiveFocusHeld = false
            pausedMusicByUs = false
            return TransitionEffects(
                abandonExclusiveFocus = shouldAbandon,
                resumeMusic = shouldResume,
            )
        }

        fun acquireNavDuck(): TransitionEffects {
            // Never let turn-by-turn voice guidance speak over live microphone recording.
            if (isVoiceInputActive) {
                return TransitionEffects(allowNavPromptToSpeak = false)
            }
            if (navDuckHeld) {
                return TransitionEffects(allowNavPromptToSpeak = true)
            }
            navDuckHeld = true
            // Strictly duck — NEVER pause music.
            return TransitionEffects(
                requestNavDuckFocus = true,
                allowNavPromptToSpeak = true,
            )
        }

        fun releaseNavDuck(): TransitionEffects {
            if (!navDuckHeld) return TransitionEffects()
            navDuckHeld = false
            return TransitionEffects(abandonNavDuckFocus = true)
        }

        fun reset() {
            activePauseHolders.clear()
            exclusiveFocusHeld = false
            pausedMusicByUs = false
            navDuckHeld = false
        }
    }

    private val lock = Any()
    private val stateMachine = FocusStateMachine()

    private var appContext: Context? = null
    private var exclusiveFocusRequest: AudioFocusRequest? = null
    private var navDuckFocusRequest: AudioFocusRequest? = null

    @Volatile
    private var onInterruptMessageTts: (() -> Unit)? = null

    @Volatile
    private var onInterruptNavPrompt: (() -> Unit)? = null

    private val speechAttributes: AudioAttributes = AudioAttributes.Builder()
        .setUsage(AudioAttributes.USAGE_ASSISTANT)
        .setContentType(AudioAttributes.CONTENT_TYPE_SPEECH)
        .build()

    private val navPromptAttributes: AudioAttributes = AudioAttributes.Builder()
        .setUsage(AudioAttributes.USAGE_ASSISTANCE_NAVIGATION_GUIDANCE)
        .setContentType(AudioAttributes.CONTENT_TYPE_SPEECH)
        .build()

    fun registerInterruptCallbacks(
        stopMessageTts: (() -> Unit)? = null,
        stopNavPrompt: (() -> Unit)? = null,
    ) {
        if (stopMessageTts != null) onInterruptMessageTts = stopMessageTts
        if (stopNavPrompt != null) onInterruptNavPrompt = stopNavPrompt
    }

    fun isVoiceInputActive(): Boolean = synchronized(lock) { stateMachine.isVoiceInputActive }

    /** Acquires pause focus for reading incoming messages aloud; pauses active music. */
    fun acquireMessageTts(context: Context) {
        acquirePauseInternal(context, PauseReason.MESSAGE_TTS)
    }

    /** Releases message TTS pause focus; resumes music if we paused it and mic is not active. */
    fun releaseMessageTts() {
        releasePauseInternal(PauseReason.MESSAGE_TTS)
    }

    /**
     * Acquires pause focus for driver voice dictation (message reply or map voice search).
     * Immediately silences active message TTS / nav prompts and pauses music cleanly.
     */
    fun acquireVoiceInput(context: Context) {
        acquirePauseInternal(context, PauseReason.VOICE_INPUT)
    }

    /** Releases voice dictation pause focus; resumes music cleanly if we paused it. */
    fun releaseVoiceInput() {
        releasePauseInternal(PauseReason.VOICE_INPUT)
    }

    /**
     * Acquires transient ducking focus (`AUDIOFOCUS_GAIN_TRANSIENT_MAY_DUCK`) for a Drive3D
     * turn-by-turn navigation prompt. Never pauses music. Returns `false` if the driver is
     * actively speaking into the microphone so the prompt yields silently.
     */
    fun acquireNavDuck(context: Context): Boolean {
        val ctx = context.applicationContext
        val effects = synchronized(lock) {
            appContext = ctx
            stateMachine.acquireNavDuck()
        }
        if (effects.requestNavDuckFocus) {
            requestAndroidNavDuckFocus(ctx)
        }
        return effects.allowNavPromptToSpeak
    }

    /** Abandons navigation prompt ducking focus so background music returns to full volume. */
    fun releaseNavDuck() {
        val effects = synchronized(lock) { stateMachine.releaseNavDuck() }
        if (effects.abandonNavDuckFocus) {
            abandonAndroidNavDuckFocus()
        }
    }

    private fun acquirePauseInternal(context: Context, reason: PauseReason) {
        val ctx = context.applicationContext
        val musicPlaying = CarMediaHub.isPlaybackActive()
        val effects = synchronized(lock) {
            appContext = ctx
            stateMachine.acquirePause(reason, musicCurrentlyPlaying = musicPlaying)
        }

        if (effects.interruptNavPrompt) {
            onInterruptNavPrompt?.invoke()
        }
        if (effects.abandonNavDuckFocus) {
            abandonAndroidNavDuckFocus()
        }
        if (effects.interruptMessageTts) {
            onInterruptMessageTts?.invoke()
        }
        if (effects.requestExclusiveFocus) {
            requestAndroidExclusiveFocus(ctx)
        }
        if (effects.pauseMusic) {
            AppLog.i("CarAudioFocusCoordinator: pausing music for $reason")
            CarMediaHub.pauseForSpeechInteraction()
        }
    }

    private fun releasePauseInternal(reason: PauseReason) {
        val effects = synchronized(lock) {
            stateMachine.releasePause(reason)
        }
        if (effects.abandonExclusiveFocus) {
            abandonAndroidExclusiveFocus()
        }
        if (effects.resumeMusic) {
            AppLog.i("CarAudioFocusCoordinator: resuming music after $reason")
            CarMediaHub.resumeAfterSpeechInteraction()
        }
    }

    private fun requestAndroidExclusiveFocus(ctx: Context) {
        val am = ctx.getSystemService(AudioManager::class.java) ?: return
        synchronized(lock) {
            if (exclusiveFocusRequest != null) return
            val req = AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN_TRANSIENT_EXCLUSIVE)
                .setAudioAttributes(speechAttributes)
                .setAcceptsDelayedFocusGain(false)
                .setWillPauseWhenDucked(true)
                .setOnAudioFocusChangeListener { change ->
                    if (change == AudioManager.AUDIOFOCUS_LOSS || change == AudioManager.AUDIOFOCUS_LOSS_TRANSIENT) {
                        onInterruptMessageTts?.invoke()
                    }
                }
                .build()
            val granted = runCatching { am.requestAudioFocus(req) == AudioManager.AUDIOFOCUS_REQUEST_GRANTED }
                .getOrDefault(false)
            if (granted) {
                exclusiveFocusRequest = req
            }
        }
    }

    private fun abandonAndroidExclusiveFocus() {
        val req = synchronized(lock) {
            val existing = exclusiveFocusRequest
            exclusiveFocusRequest = null
            existing
        } ?: return
        val am = appContext?.getSystemService(AudioManager::class.java) ?: return
        runCatching { am.abandonAudioFocusRequest(req) }
    }

    private fun requestAndroidNavDuckFocus(ctx: Context) {
        val am = ctx.getSystemService(AudioManager::class.java) ?: return
        synchronized(lock) {
            if (navDuckFocusRequest != null) return
            val req = AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN_TRANSIENT_MAY_DUCK)
                .setAudioAttributes(navPromptAttributes)
                .setAcceptsDelayedFocusGain(false)
                .setOnAudioFocusChangeListener { change ->
                    if (change == AudioManager.AUDIOFOCUS_LOSS || change == AudioManager.AUDIOFOCUS_LOSS_TRANSIENT) {
                        onInterruptNavPrompt?.invoke()
                    }
                }
                .build()
            val granted = runCatching { am.requestAudioFocus(req) == AudioManager.AUDIOFOCUS_REQUEST_GRANTED }
                .getOrDefault(false)
            if (granted) {
                navDuckFocusRequest = req
            }
        }
    }

    private fun abandonAndroidNavDuckFocus() {
        val req = synchronized(lock) {
            val existing = navDuckFocusRequest
            navDuckFocusRequest = null
            existing
        } ?: return
        val am = appContext?.getSystemService(AudioManager::class.java) ?: return
        runCatching { am.abandonAudioFocusRequest(req) }
    }
}
