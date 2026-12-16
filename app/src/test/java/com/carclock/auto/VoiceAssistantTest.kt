package com.carclock.auto

import android.view.KeyEvent
import com.carclock.auto.media.SpotifyWebApi
import com.carclock.auto.messaging.CarContactsStore
import com.carclock.auto.messaging.CarContactsStore.PhoneEntry
import com.carclock.auto.messaging.CarContactsStore.SyncedContact
import com.carclock.auto.messaging.CarMessageStore
import com.carclock.auto.messaging.CarMessageStore.ChannelType
import com.carclock.auto.messaging.CarMessageStore.ConversationThread
import com.carclock.auto.messaging.CarMessageStore.MessageLine
import com.carclock.auto.messaging.CarPhoneCaller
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
            contactHints = listOf("c1|Maya Lin [Mobile]", "c2|Alex Rivera (aka Al) [Mobile, Work]"),
        )
        assertTrue(prompt.contains("Active message threads: Maya Lin, Alex Rivera"))
        assertTrue(prompt.contains("Currently open chat thread: Maya Lin"))
        assertTrue(prompt.contains("Currently playing: Midnight City by M83"))
        assertTrue(prompt.contains("c1|Maya Lin"))
        assertTrue(prompt.contains("make_call"))
        assertTrue(prompt.contains("Contact matching rule"))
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

        val msg = """{"intent":"send_message","recipient":"Alex Rivera","contact_id":"c7","phone_label":"mobile","message":"I'm 5 minutes away.","channel":"whatsapp"}"""
        assertEquals(
            VoiceIntent.SendMessage("Alex Rivera", "I'm 5 minutes away.", channelHint = "whatsapp", contactId = "c7", phoneLabel = "mobile"),
            CarVoiceAssistant.parseIntentJson(msg, "whatsapp alex im 5 minutes away"),
        )

        val call = """{"intent":"make_call","recipient":"John Smith","contact_id":"c12","phone_label":"work"}"""
        assertEquals(
            VoiceIntent.MakeCall("John Smith", contactId = "c12", phoneLabel = "work"),
            CarVoiceAssistant.parseIntentJson(call, "call jon smith at work"),
        )

        val read = """{"intent":"read_messages","recipient":"Maya","contact_id":"c3"}"""
        assertEquals(
            VoiceIntent.ReadMessages("Maya", contactId = "c3"),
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
    fun parsesStage2LlmContactMatchPromptAndJson() {
        val prompt = CarVoiceAssistant.buildContactMatchPrompt(
            spokenRecipient = "Jon Smith",
            contactHints = listOf("c12|John Smith [Mobile, Work]", "c19|Jonathan Smith"),
            actionLabel = "make a phone call",
            phoneLabelHint = "work",
        )
        assertTrue(prompt.contains("Spoken recipient: \"Jon Smith\""))
        assertTrue(prompt.contains("Requested phone type: work"))
        assertTrue(prompt.contains("c12|John Smith"))

        val raw = """
            ```json
            {"contact_id":"c12","phone_label":"work","alternates":["c19"],"confidence":"high"}
            ```
        """.trimIndent()
        val parsed = CarVoiceAssistant.parseContactMatchJson(raw)
        assertNotNull(parsed)
        assertEquals("c12", parsed!!.contactId)
        assertEquals("work", parsed.phoneLabel)
        assertEquals(listOf("c19"), parsed.alternateIds)
        assertEquals("high", parsed.confidence)

        val noMatch = CarVoiceAssistant.parseContactMatchJson("""{"contact_id":"","alternates":[],"confidence":"low"}""")
        assertNotNull(noMatch)
        assertNull(noMatch!!.contactId)
        assertTrue(noMatch.alternateIds.isEmpty())
    }

    @Test
    fun fallsBackToDeterministicLocalParserForNavigationCallsMessagesAndMusic() {
        // Navigation
        assertEquals(
            VoiceIntent.Navigate("Pike Place Market", alongRoute = false),
            CarVoiceAssistant.parseIntentLocally("Hey car, navigate to Pike Place Market."),
        )
        assertEquals(
            VoiceIntent.Navigate("coffee shops", alongRoute = true),
            CarVoiceAssistant.parseIntentLocally("Find coffee shops along the way"),
        )

        // Phone Calls
        assertEquals(
            VoiceIntent.MakeCall("Mom", phoneLabel = null),
            CarVoiceAssistant.parseIntentLocally("Call Mom"),
        )
        assertEquals(
            VoiceIntent.MakeCall("Alex Rivera", phoneLabel = "work"),
            CarVoiceAssistant.parseIntentLocally("Call Alex Rivera at work"),
        )
        assertEquals(
            VoiceIntent.MakeCall("Sarah", phoneLabel = null),
            CarVoiceAssistant.parseIntentLocally("Give Sarah a call"),
        )
        assertEquals(
            VoiceIntent.MakeCall("206-555-0199", phoneLabel = null),
            CarVoiceAssistant.parseIntentLocally("Dial 206-555-0199"),
        )
        assertEquals(
            VoiceIntent.MakeCall("my wife", phoneLabel = "mobile"),
            CarVoiceAssistant.parseIntentLocally("Phone my wife on mobile"),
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
            VoiceIntent.SendMessage("Elena Martinez", "Picking up groceries", channelHint = "sms"),
            CarVoiceAssistant.parseIntentLocally(
                "Text Elena Martinez Picking up groceries",
                contactNames = listOf("Elena Martinez", "John Smith"),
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
    fun matchesContactsAndActiveNotificationThreadsAccuratelyIncludingFuzzyAsrErrors() {
        val contacts = listOf(
            CarSmsSender.ContactMatch("Alex Rivera", "+1 (206) 555-0142", "Home"),
            CarSmsSender.ContactMatch("Alex Rivera", "+1 206-555-0199", "Mobile"),
            CarSmsSender.ContactMatch("Alexander Smith", "+1 206-555-0188", "Mobile"),
            CarSmsSender.ContactMatch("José García", "+1 415-555-0101", "Mobile"),
            CarSmsSender.ContactMatch("Stephen Wright", "+1 415-555-0102", "Mobile"),
            CarSmsSender.ContactMatch("Kaitlyn Brooks", "+1 415-555-0103", "Mobile"),
        )

        val alexMatches = CarSmsSender.matchContactsPure(contacts, "Alex")
        assertTrue(alexMatches.isNotEmpty())
        assertEquals("+1 206-555-0199", alexMatches.first().phoneNumber) // Prefers Mobile

        val joseMatches = CarSmsSender.matchContactsPure(contacts, "Jose Garcia")
        assertEquals(1, joseMatches.size)
        assertEquals("José García", joseMatches.first().displayName)

        // Fuzzy / phonetic ASR mistakes should now match instead of failing exact lookup!
        assertEquals("Stephen Wright", CarSmsSender.matchContactsPure(contacts, "Steven").firstOrNull()?.displayName)
        assertEquals("Kaitlyn Brooks", CarSmsSender.matchContactsPure(contacts, "Caitlin").firstOrNull()?.displayName)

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
        assertEquals("wa-maya", CarSmsSender.findMatchingThread(listOf(smsThread, waThread), "Maja")?.key) // ASR typo
        assertEquals("sms-maya", CarSmsSender.findMatchingThread(listOf(smsThread, waThread), "Maya", "sms")?.key)
        assertEquals("wa-maya", CarSmsSender.findMatchingThread(listOf(smsThread, waThread), "Maya", "whatsapp")?.key)
        assertNull(CarSmsSender.findMatchingThread(listOf(smsThread), "Maya", "whatsapp"))
    }

    @Test
    fun syncedContactsStoreCachesSerializesAndMatchesPhoneticNicknamesAndRelations() {
        val synced = listOf(
            SyncedContact(
                id = "c1",
                displayName = "John Smith",
                phones = listOf(
                    PhoneEntry("+1 206-555-0101", "Mobile", isPrimary = true),
                    PhoneEntry("+1 206-555-0102", "Work", isPrimary = false),
                ),
                nicknames = listOf("Johnny"),
                organization = "Acme Corp",
                starred = true,
                timesContacted = 15,
            ),
            SyncedContact(
                id = "c2",
                displayName = "Elena Martinez",
                phones = listOf(PhoneEntry("+1 206-555-0200", "Mobile", isPrimary = true)),
                relations = listOf("Spouse"),
                starred = true,
                timesContacted = 40,
            ),
            SyncedContact(
                id = "c3",
                displayName = "Maria Notario",
                phones = listOf(PhoneEntry("+1 206-555-0300", "Mobile")),
                nicknames = listOf("Mom"),
                relations = listOf("Mother"),
            ),
            SyncedContact(
                id = "c4",
                displayName = "David Chen",
                phones = listOf(PhoneEntry("+1 206-555-0400", "Mobile")),
            ),
            SyncedContact(
                id = "c5",
                displayName = "Shawn O'Connor",
                phones = listOf(PhoneEntry("+1 206-555-0500", "Mobile")),
            ),
            SyncedContact(
                id = "c6",
                displayName = "Dr. Priya Patel",
                phones = listOf(PhoneEntry("+1 206-555-0600", "Work")),
                organization = "Smile Dental - Dentist",
            ),
            SyncedContact(
                id = "c7",
                displayName = "Kristen Lee",
                phones = listOf(PhoneEntry("+1 206-555-0700", "Mobile")),
            ),
            SyncedContact(
                id = "c8",
                displayName = "Catherine Park",
                phones = listOf(PhoneEntry("+1 206-555-0800", "Mobile")),
            ),
        )

        // 1. JSON persistence round-trip
        val cacheState = CarContactsStore.SyncState(contacts = synced, syncedAtMs = 1_700_000_000_000L)
        val json = CarContactsStore.serializeCacheJson(cacheState)
        val restored = CarContactsStore.parseCacheJson(json)
        assertNotNull(restored)
        assertEquals(synced.size, restored!!.contacts.size)
        assertEquals(1_700_000_000_000L, restored.syncedAtMs)
        assertEquals("Elena Martinez", restored.contacts[1].displayName)
        assertEquals(listOf("Spouse"), restored.contacts[1].relations)

        // 2. Privacy-friendly promptLine never exposes phone digits
        val promptLine = synced[0].promptLine()
        assertTrue(promptLine.contains("c1|John Smith"))
        assertTrue(promptLine.contains("aka Johnny"))
        assertTrue(promptLine.contains("Acme Corp"))
        assertTrue(promptLine.contains("[Mobile, Work]"))
        assertFalse(promptLine.contains("555-0101"))

        // 3. Phone label selection
        assertEquals("+1 206-555-0102", synced[0].preferredPhone("work")?.number)
        assertEquals("+1 206-555-0101", synced[0].preferredPhone("mobile")?.number)
        assertEquals("+1 206-555-0101", synced[0].preferredPhone(null)?.number)

        // 4. Fuzzy, phonetic, transposition, nickname, relation & organization matching
        assertEquals("c1", CarContactsStore.rankContacts(synced, "Jon Smith").firstOrNull()?.contact?.id)
        assertEquals("c2", CarContactsStore.rankContacts(synced, "my wife").firstOrNull()?.contact?.id)
        assertEquals("c3", CarContactsStore.rankContacts(synced, "Mom").firstOrNull()?.contact?.id)
        assertEquals("c4", CarContactsStore.rankContacts(synced, "Dave").firstOrNull()?.contact?.id)
        assertEquals("c5", CarContactsStore.rankContacts(synced, "Sean").firstOrNull()?.contact?.id)
        assertEquals("c6", CarContactsStore.rankContacts(synced, "dentist").firstOrNull()?.contact?.id)
        assertEquals("c7", CarContactsStore.rankContacts(synced, "Kirsten").firstOrNull()?.contact?.id)
        assertEquals("c8", CarContactsStore.rankContacts(synced, "Kathy").firstOrNull()?.contact?.id)

        // 5. Large-book transcript candidate shortlisting pulls ASR-misspelled contact into Nano budget
        val largeDirectory = buildList {
            for (i in 1..95) {
                add(SyncedContact("filler$i", "Person Number$i", listOf(PhoneEntry("+1 555-000-${1000 + i}", "Mobile"))))
            }
            addAll(synced)
        }
        val nanoShortlist = CarContactsStore.buildCandidatesForTranscript(
            contacts = largeDirectory,
            transcript = "Call Jon Smith at work",
            maxCount = 10,
        )
        assertEquals(10, nanoShortlist.size)
        assertTrue(
            "Shortlist should include John Smith for ASR-misspelled 'Jon Smith'",
            nanoShortlist.any { it.id == "c1" },
        )

        val cloudAll = CarContactsStore.buildCandidatesForTranscript(
            contacts = largeDirectory,
            transcript = "Call Jon Smith",
            maxCount = CarVoiceAssistant.CLOUD_CONTACT_PROMPT_LIMIT,
        )
        assertEquals(largeDirectory.size, cloudAll.size)
    }

    @Test
    fun normalizesDialablePhoneNumbersSafely() {
        assertEquals("+12065550199", CarPhoneCaller.normalizeDialableNumber("+1 (206) 555-0199"))
        assertEquals("2065550199", CarPhoneCaller.normalizeDialableNumber("206-555-0199"))
        assertEquals("", CarPhoneCaller.normalizeDialableNumber("   ---  "))
    }

    @Test
    fun disablesThinkingBudgetForGemini25FlashAndSupportsNBestHybridFusion() {
        // 1. Gemini 2.5 Flash request disables hidden thinking tokens so JSON is never truncated
        val flashBody = CarVoiceAssistant.buildCloudGeminiRequestBody(
            prompt = "test",
            model = "gemini-2.5-flash",
        )
        assertTrue(flashBody.contains("\"thinkingBudget\":0"))
        assertTrue(flashBody.contains("\"maxOutputTokens\":512"))

        val proBody = CarVoiceAssistant.buildCloudGeminiRequestBody(
            prompt = "test",
            model = "gemini-2.5-pro",
        )
        assertFalse(proBody.contains("\"thinkingBudget\":0"))

        // 2. N-best ASR hearings included in both Stage-1 and Stage-2 prompts
        val intentPrompt = CarVoiceAssistant.buildIntentPrompt(
            transcript = "Call a mirror",
            contactHints = listOf("c1|Amira Hassan"),
            alternativeTranscripts = listOf("Call Amira", "Call Ameera"),
        )
        assertTrue(intentPrompt.contains("Other speech hearings (N-best ASR): \"Call Amira\" | \"Call Ameera\""))

        val stage2Prompt = CarVoiceAssistant.buildContactMatchPrompt(
            spokenRecipient = "a mirror",
            contactHints = listOf("c1|Amira Hassan"),
            fullTranscript = "Call a mirror",
            alternativeTranscripts = listOf("Call Amira"),
        )
        assertTrue(stage2Prompt.contains("Full spoken command: \"Call a mirror\""))
        assertTrue(stage2Prompt.contains("Other speech hearings: \"Call Amira\""))

        // 3. Hybrid Code + LLM fusion: guards against Nano hallucinations while trusting Cloud semantic hits
        val john = SyncedContact("c1", "John Smith", listOf(PhoneEntry("+1 206-555-0101", "Mobile", true)))
        val bob = SyncedContact("c2", "Bob Evans", listOf(PhoneEntry("+1 206-555-0202", "Mobile")), note = "gym buddy")
        val byId = mapOf("c1" to john, "c2" to bob)
        val strongJohnCode = listOf(CarContactsStore.ScoredContact(john, 90))

        // Small model (Nano) hallucinates Bob with medium confidence despite strong code hit for John -> code wins #1
        val guarded = CarVoiceAssistant.fuseCodeAndLlmContactChoice(
            contactsById = byId,
            codeRanked = strongJohnCode,
            llmMatch = CarVoiceAssistant.LlmContactMatch("c2", null, emptyList(), "medium"),
            llmWasSmallModel = true,
            phoneLabelHint = null,
        )
        assertEquals("c1", guarded.first().contactId)
        assertEquals("c2", guarded[1].contactId)

        // Cloud Gemini resolves semantic query ("my gym buddy") -> Cloud wins #1
        val cloudSemantic = CarVoiceAssistant.fuseCodeAndLlmContactChoice(
            contactsById = byId,
            codeRanked = emptyList(),
            llmMatch = CarVoiceAssistant.LlmContactMatch("c2", null, emptyList(), "high"),
            llmWasSmallModel = false,
            phoneLabelHint = null,
        )
        assertEquals("c2", cloudSemantic.first().contactId)

        // 4. Offline local SMS parser uses fuzzy prefix matching so ASR typos don't leak surnames into message body
        val parsedSms = CarVoiceAssistant.parseIntentLocally(
            transcript = "Text Jon Smith I'm 5 minutes away",
            syncedContacts = listOf(john, bob),
        ) as VoiceIntent.SendMessage
        assertEquals("John Smith", parsedSms.recipient)
        assertEquals("I'm 5 minutes away", parsedSms.body)
        assertEquals("c1", parsedSms.contactId)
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
