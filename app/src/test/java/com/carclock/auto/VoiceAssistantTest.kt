package com.carclock.auto

import android.view.KeyEvent
import com.carclock.auto.media.SpotifyWebApi
import com.carclock.auto.messaging.CarMessageStore
import com.carclock.auto.messaging.CarMessageStore.ChannelType
import com.carclock.auto.messaging.CarMessageStore.ConversationThread
import com.carclock.auto.messaging.CarMessageStore.MessageLine
import com.carclock.auto.messaging.CarSmsSender
import com.carclock.auto.speech.CarVoiceAssistant
import com.carclock.auto.speech.CarVoiceAssistant.MediaCommand
import com.carclock.auto.speech.CarVoiceAssistant.VoiceIntent
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

class VoiceAssistantTest {

    @Test
    fun buildsContextAwareIntentPromptAndCloudGeminiPayloads() {
        val prompt = CarVoiceAssistant.buildIntentPrompt(
            transcript = "Text Maya I'm five minutes away",
            activeSenders = listOf("Maya Lin", "Alex Rivera"),
            nowPlayingTitle = "Midnight City by M83",
            focusedThreadTitle = "Maya Lin",
        )
        assertTrue(prompt.contains("Active message threads: Maya Lin, Alex Rivera"))
        assertTrue(prompt.contains("Currently open chat thread: Maya Lin"))
        assertTrue(prompt.contains("Currently playing: Midnight City by M83"))
        assertTrue(prompt.contains("Text Maya I'm five minutes away"))

        val body = CarVoiceAssistant.buildCloudGeminiRequestBody(prompt)
        assertTrue(body.contains("\"responseMimeType\":\"application/json\""))
        assertTrue(body.contains("\"contents\""))

        val sampleResp = """
            {
              "candidates": [
                {
                  "content": {
                    "parts": [
                      {"text": "{\"intent\":\"navigate\",\"destination\":\"Pike Place Market\",\"along_route\":false}"}
                    ]
                  }
                }
              ]
            }
        """.trimIndent()
        val extracted = CarVoiceAssistant.extractCloudGeminiText(sampleResp)
        assertEquals(
            "{\"intent\":\"navigate\",\"destination\":\"Pike Place Market\",\"along_route\":false}",
            extracted,
        )
    }

    @Test
    fun parsesLlmIntentJsonAcrossAllDomainsIncludingFencedResponses() {
        val navFenced = """
            Sure, here is the JSON:
            ```json
            {"intent":"navigate","destination":"Pike Place Market","along_route":false}
            ```
        """.trimIndent()
        assertEquals(
            VoiceIntent.Navigate("Pike Place Market", alongRoute = false),
            CarVoiceAssistant.parseIntentJson(navFenced, "navigate to pike place market"),
        )

        val alongRoute = """{"intent":"navigate","destination":"coffee","along_route":true}"""
        assertEquals(
            VoiceIntent.Navigate("coffee", alongRoute = true),
            CarVoiceAssistant.parseIntentJson(alongRoute, "find coffee along the way"),
        )

        val msg = """{"intent":"send_message","recipient":"Alex","message":"I'm 5 minutes away.","channel":"whatsapp"}"""
        assertEquals(
            VoiceIntent.SendMessage("Alex", "I'm 5 minutes away.", channelHint = "whatsapp"),
            CarVoiceAssistant.parseIntentJson(msg, "whatsapp alex im 5 minutes away"),
        )

        val read = """{"intent":"read_messages","recipient":"Maya"}"""
        assertEquals(
            VoiceIntent.ReadMessages("Maya"),
            CarVoiceAssistant.parseIntentJson(read, "read messages from maya"),
        )

        val music = """{"intent":"play_music","query":"Daft Punk","media_type":"artist"}"""
        assertEquals(
            VoiceIntent.PlayMusic("Daft Punk", mediaType = "artist"),
            CarVoiceAssistant.parseIntentJson(music, "play daft punk"),
        )

        val pause = """{"intent":"media_control","command":"pause"}"""
        assertEquals(
            VoiceIntent.MediaControl(MediaCommand.PAUSE),
            CarVoiceAssistant.parseIntentJson(pause, "pause music"),
        )

        val next = """{"intent":"media_control","command":"skip"}"""
        assertEquals(
            VoiceIntent.MediaControl(MediaCommand.NEXT),
            CarVoiceAssistant.parseIntentJson(next, "skip track"),
        )
    }

    @Test
    fun fallsBackToDeterministicLocalParserForNavigationMessagesAndMusic() {
        // Navigation
        assertEquals(
            VoiceIntent.Navigate("Pike Place Market", alongRoute = false),
            CarVoiceAssistant.parseIntentLocally("Hey car, navigate to Pike Place Market."),
        )
        assertEquals(
            VoiceIntent.Navigate("coffee shops", alongRoute = true),
            CarVoiceAssistant.parseIntentLocally("Find coffee shops along the way"),
        )

        // Messages
        assertEquals(
            VoiceIntent.SendMessage("Maya Lin", "I'm almost there", channelHint = "whatsapp"),
            CarVoiceAssistant.parseIntentLocally(
                "WhatsApp Maya Lin I'm almost there",
                activeSenders = listOf("Maya Lin", "Alex Rivera"),
            ),
        )
        assertEquals(
            VoiceIntent.SendMessage("Mom", "On my way home", channelHint = "sms"),
            CarVoiceAssistant.parseIntentLocally("Text Mom saying On my way home"),
        )
        assertEquals(
            VoiceIntent.SendMessage("Alex", "Sounds good", channelHint = null),
            CarVoiceAssistant.parseIntentLocally("Reply to Alex that Sounds good"),
        )
        assertEquals(
            VoiceIntent.SendMessage("Jordan", "Be there in 10", channelHint = null),
            CarVoiceAssistant.parseIntentLocally("Reply Be there in 10", focusedThreadTitle = "Jordan"),
        )
        assertEquals(
            VoiceIntent.ReadMessages("Alex"),
            CarVoiceAssistant.parseIntentLocally("Read my messages from Alex"),
        )

        // Music & playback controls
        assertEquals(
            VoiceIntent.PlayMusic("Bohemian Rhapsody", mediaType = null),
            CarVoiceAssistant.parseIntentLocally("Play Bohemian Rhapsody on Spotify"),
        )
        assertEquals(
            VoiceIntent.PlayMusic("workout", mediaType = "playlist"),
            CarVoiceAssistant.parseIntentLocally("Play my workout playlist"),
        )
        assertEquals(
            VoiceIntent.PlayMusic("Waveform", mediaType = "podcast"),
            CarVoiceAssistant.parseIntentLocally("Play the Waveform podcast"),
        )
        assertEquals(
            VoiceIntent.MediaControl(MediaCommand.PAUSE),
            CarVoiceAssistant.parseIntentLocally("Pause the music"),
        )
        assertEquals(
            VoiceIntent.MediaControl(MediaCommand.PLAY),
            CarVoiceAssistant.parseIntentLocally("Resume music"),
        )
        assertEquals(
            VoiceIntent.MediaControl(MediaCommand.NEXT),
            CarVoiceAssistant.parseIntentLocally("Skip this song"),
        )
        assertEquals(
            VoiceIntent.MediaControl(MediaCommand.PREVIOUS),
            CarVoiceAssistant.parseIntentLocally("Previous track"),
        )
    }

    @Test
    fun matchesContactsAndActiveNotificationThreadsAccurately() {
        val contacts = listOf(
            CarSmsSender.ContactMatch("Alex Rivera", "+1 (206) 555-0142", "Home"),
            CarSmsSender.ContactMatch("Alex Rivera", "+1 206-555-0199", "Mobile"),
            CarSmsSender.ContactMatch("Alexander Smith", "+1 206-555-0188", "Mobile"),
            CarSmsSender.ContactMatch("José García", "+1 415-555-0101", "Mobile"),
        )

        val alexMatches = CarSmsSender.matchContactsPure(contacts, "Alex")
        assertTrue(alexMatches.isNotEmpty())
        assertEquals("+1 206-555-0199", alexMatches.first().phoneNumber) // Prefers Mobile

        val joseMatches = CarSmsSender.matchContactsPure(contacts, "Jose Garcia")
        assertEquals(1, joseMatches.size)
        assertEquals("José García", joseMatches.first().displayName)

        assertEquals("***0199", CarSmsSender.maskPhoneForLog("+1 206-555-0199"))

        val waThread = ConversationThread(
            key = "wa-maya",
            packageName = "com.whatsapp",
            appLabel = "WhatsApp",
            channel = ChannelType.WHATSAPP,
            title = "Maya Lin",
            isGroup = false,
            messages = listOf(MessageLine("Maya Lin", "Almost here?", 2000L)),
            lastTimeMs = 2000L,
            canReply = true,
            canMarkRead = true,
        )
        val smsThread = ConversationThread(
            key = "sms-maya",
            packageName = "com.google.android.apps.messaging",
            appLabel = "Messages",
            channel = ChannelType.SMS,
            title = "Maya Lin",
            isGroup = false,
            messages = listOf(MessageLine("Maya Lin", "Parking is open", 1000L)),
            lastTimeMs = 1000L,
            canReply = true,
            canMarkRead = true,
        )

        assertEquals("wa-maya", CarSmsSender.findMatchingThread(listOf(smsThread, waThread), "Maya")?.key)
        assertEquals("sms-maya", CarSmsSender.findMatchingThread(listOf(smsThread, waThread), "Maya", "sms")?.key)
        assertEquals("wa-maya", CarSmsSender.findMatchingThread(listOf(smsThread, waThread), "Maya", "whatsapp")?.key)
        assertNull(CarSmsSender.findMatchingThread(listOf(smsThread), "Maya", "whatsapp"))
    }

    @Test
    fun buildsSpotifySearchUrlAndParsesTopPlayableResultByMediaType() {
        assertEquals(
            "/search?q=Daft+Punk&type=artist,track&limit=5",
            SpotifyWebApi.buildSearchQueryPath("Daft Punk", "artist"),
        )
        assertEquals(
            "/search?q=road+trip&type=playlist,track&limit=5",
            SpotifyWebApi.buildSearchQueryPath("road trip", "playlist"),
        )

        val searchJson = """
            {
              "tracks": {
                "items": [
                  {
                    "id": "trk1",
                    "name": "Get Lucky",
                    "uri": "spotify:track:trk1",
                    "type": "track",
                    "artists": [{"name": "Daft Punk"}],
                    "album": {"name": "Random Access Memories", "images": []}
                  }
                ]
              },
              "artists": {
                "items": [
                  {
                    "id": "art1",
                    "name": "Daft Punk",
                    "uri": "spotify:artist:art1",
                    "images": []
                  }
                ]
              },
              "playlists": {
                "items": [
                  {
                    "id": "pl1",
                    "name": "Daft Punk Essentials",
                    "uri": "spotify:playlist:pl1",
                    "owner": {"display_name": "Spotify"},
                    "images": []
                  }
                ]
              }
            }
        """.trimIndent()

        val defaultPick = SpotifyWebApi.parseSearchResultsJson(searchJson, null)
        assertNotNull(defaultPick)
        assertEquals("spotify:track:trk1", defaultPick!!.spotifyUri)
        assertEquals("Get Lucky", defaultPick.title)

        val artistPick = SpotifyWebApi.parseSearchResultsJson(searchJson, "artist")
        assertNotNull(artistPick)
        assertEquals("spotify:artist:art1", artistPick!!.spotifyUri)

        val playlistPick = SpotifyWebApi.parseSearchResultsJson(searchJson, "playlist")
        assertNotNull(playlistPick)
        assertEquals("spotify:playlist:pl1", playlistPick!!.spotifyUri)
    }

    @Test
    fun recognizesSteeringWheelVoiceTriggerKeyCodes() {
        assertTrue(CarVoiceAssistant.isVoiceTriggerKeyCode(KeyEvent.KEYCODE_VOICE_ASSIST))
        assertTrue(CarVoiceAssistant.isVoiceTriggerKeyCode(KeyEvent.KEYCODE_ASSIST))
        assertTrue(CarVoiceAssistant.isVoiceTriggerKeyCode(KeyEvent.KEYCODE_SEARCH))
        assertFalse(CarVoiceAssistant.isVoiceTriggerKeyCode(KeyEvent.KEYCODE_MEDIA_NEXT))
        assertFalse(CarVoiceAssistant.isVoiceTriggerKeyCode(KeyEvent.KEYCODE_BACK))
    }
}
