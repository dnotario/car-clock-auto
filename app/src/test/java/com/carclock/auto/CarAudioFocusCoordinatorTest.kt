package com.carclock.auto

import com.carclock.auto.audio.CarAudioFocusCoordinator
import com.carclock.auto.audio.CarAudioFocusCoordinator.PauseReason
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

/**
 * Unit tests verifying the automotive spoken-audio focus policy:
 * - Reading messages aloud pauses music and resumes afterward (only if music was playing).
 * - Driver voice dictation pauses music, interrupts any active TTS/nav prompt, and resumes afterward.
 * - Seamless TTS -> Voice handoff keeps music continuously paused with zero spurious resume blip.
 * - Turn-by-turn navigation prompts strictly duck music (never pause) and yield while mic is open.
 */
class CarAudioFocusCoordinatorTest {

    @Test
    fun messageTtsPausesPlayingMusicAndResumesOnFinish() {
        val sm = CarAudioFocusCoordinator.FocusStateMachine()

        val acquire = sm.acquirePause(PauseReason.MESSAGE_TTS, musicCurrentlyPlaying = true)
        assertTrue(acquire.requestExclusiveFocus)
        assertTrue(acquire.pauseMusic)
        assertFalse(acquire.resumeMusic)
        assertTrue(sm.isPauseActive)
        assertTrue(sm.willResumeMusicOnRelease)

        val release = sm.releasePause(PauseReason.MESSAGE_TTS)
        assertTrue(release.abandonExclusiveFocus)
        assertTrue(release.resumeMusic)
        assertFalse(sm.isPauseActive)
    }

    @Test
    fun messageTtsDoesNotStartMusicThatWasAlreadyPaused() {
        val sm = CarAudioFocusCoordinator.FocusStateMachine()

        val acquire = sm.acquirePause(PauseReason.MESSAGE_TTS, musicCurrentlyPlaying = false)
        assertTrue(acquire.requestExclusiveFocus)
        assertFalse(acquire.pauseMusic)

        val release = sm.releasePause(PauseReason.MESSAGE_TTS)
        assertTrue(release.abandonExclusiveFocus)
        assertFalse("Must not auto-play music that was not playing beforehand", release.resumeMusic)
    }

    @Test
    fun voiceInputPausesMusicAndInterruptsActiveMessageTtsWithoutMusicBlip() {
        val sm = CarAudioFocusCoordinator.FocusStateMachine()

        // 1. User taps Listen on an incoming message -> music pauses
        val ttsStart = sm.acquirePause(PauseReason.MESSAGE_TTS, musicCurrentlyPlaying = true)
        assertTrue(ttsStart.pauseMusic)
        assertTrue(ttsStart.requestExclusiveFocus)

        // 2. Mid-TTS, user taps Reply -> Voice input acquires BEFORE TTS stops
        val voiceStart = sm.acquirePause(PauseReason.VOICE_INPUT, musicCurrentlyPlaying = false)
        assertTrue("Voice input must immediately interrupt message TTS", voiceStart.interruptMessageTts)
        assertFalse("Exclusive focus already held — do not double-request", voiceStart.requestExclusiveFocus)
        assertFalse(voiceStart.resumeMusic)

        // 3. Message TTS stops and releases -> music MUST stay paused because Voice input is active
        val ttsEnd = sm.releasePause(PauseReason.MESSAGE_TTS)
        assertFalse("Must not abandon focus while driver is speaking", ttsEnd.abandonExclusiveFocus)
        assertFalse("Must not resume music while driver is speaking", ttsEnd.resumeMusic)
        assertTrue(sm.isVoiceInputActive)

        // 4. Driver finishes speaking -> focus abandons and music resumes cleanly once
        val voiceEnd = sm.releasePause(PauseReason.VOICE_INPUT)
        assertTrue(voiceEnd.abandonExclusiveFocus)
        assertTrue(voiceEnd.resumeMusic)
        assertFalse(sm.isPauseActive)
    }

    @Test
    fun navPromptDucksMusicWithoutEverPausingIt() {
        val sm = CarAudioFocusCoordinator.FocusStateMachine()

        val duckStart = sm.acquireNavDuck()
        assertTrue(duckStart.allowNavPromptToSpeak)
        assertTrue(duckStart.requestNavDuckFocus)
        assertFalse("Nav prompts must strictly duck, never pause music", duckStart.pauseMusic)
        assertFalse(duckStart.requestExclusiveFocus)
        assertTrue(sm.isNavDuckActive)

        val duckEnd = sm.releaseNavDuck()
        assertTrue(duckEnd.abandonNavDuckFocus)
        assertFalse(duckEnd.resumeMusic)
        assertFalse(sm.isNavDuckActive)
    }

    @Test
    fun navPromptYieldsWhileDriverIsSpeakingAndGetsInterruptedWhenMicOpens() {
        val sm = CarAudioFocusCoordinator.FocusStateMachine()

        // Active nav prompt ducking music
        assertTrue(sm.acquireNavDuck().requestNavDuckFocus)

        // Driver opens microphone -> nav prompt is interrupted immediately and music pauses
        val voiceStart = sm.acquirePause(PauseReason.VOICE_INPUT, musicCurrentlyPlaying = true)
        assertTrue(voiceStart.interruptNavPrompt)
        assertTrue(voiceStart.abandonNavDuckFocus)
        assertTrue(voiceStart.pauseMusic)
        assertFalse(sm.isNavDuckActive)

        // Another turn prompt fires while driver is still speaking -> yields silently
        val blockedNav = sm.acquireNavDuck()
        assertFalse(blockedNav.allowNavPromptToSpeak)
        assertFalse(blockedNav.requestNavDuckFocus)

        // Driver finishes speaking -> music resumes and nav prompts are allowed again
        val voiceEnd = sm.releasePause(PauseReason.VOICE_INPUT)
        assertTrue(voiceEnd.resumeMusic)
        assertTrue(sm.acquireNavDuck().allowNavPromptToSpeak)
    }
}
