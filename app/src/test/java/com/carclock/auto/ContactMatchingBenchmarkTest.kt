package com.carclock.auto

import com.carclock.auto.messaging.CarContactsStore
import com.carclock.auto.messaging.CarContactsStore.PhoneEntry
import com.carclock.auto.messaging.CarContactsStore.SyncedContact
import org.junit.Assert.assertTrue
import org.junit.Test

/**
 * Speech-to-contact hill-climbing benchmark across a realistic 500-contact phonebook containing
 * English, Spanish, European, South Asian, and East Asian names, nicknames, relations,
 * organizations, emojis, and heavy ASR noise (phonetic substitutions, word splits/merges,
 * homophones, N-best alternatives, and negative out-of-book queries).
 */
class ContactMatchingBenchmarkTest {

    data class BenchmarkCase(
        val category: String,
        val spokenQuery: String,
        val fullTranscript: String,
        val expectedContactId: String?, // null = out-of-book negative case (should NOT match)
        val nBestTranscripts: List<String> = emptyList(),
    )

    private fun buildRealisticPhonebook(): List<SyncedContact> {
        val core = listOf(
            // English & common variants + distractors
            SyncedContact("c_john_smith", "John Smith", listOf(PhoneEntry("+1 206-555-0101", "Mobile", true), PhoneEntry("+1 206-555-0102", "Work")), nicknames = listOf("Johnny"), organization = "Acme Corp", starred = true, timesContacted = 20),
            SyncedContact("c_jon_miller", "Jon Miller", listOf(PhoneEntry("+1 206-555-0103", "Mobile"))),
            SyncedContact("c_stephen_wright", "Stephen Wright", listOf(PhoneEntry("+1 206-555-0104", "Mobile")), timesContacted = 8),
            SyncedContact("c_kathy_jones", "Katherine Jones", listOf(PhoneEntry("+1 206-555-0105", "Mobile")), nicknames = listOf("Kathy")),
            SyncedContact("c_caitlin_brooks", "Kaitlyn Brooks", listOf(PhoneEntry("+1 206-555-0106", "Mobile"))),
            SyncedContact("c_shawn_oconnor", "Shawn O'Connor", listOf(PhoneEntry("+1 206-555-0107", "Mobile"))),
            SyncedContact("c_geoff_adams", "Geoffrey Adams", listOf(PhoneEntry("+1 206-555-0108", "Mobile"))),
            SyncedContact("c_kristen_lee", "Kristen Lee", listOf(PhoneEntry("+1 206-555-0109", "Mobile"))),
            SyncedContact("c_michael_brown", "Michael Brown", listOf(PhoneEntry("+1 206-555-0110", "Mobile")), timesContacted = 12),
            SyncedContact("c_sarah_davis", "Sarah Davis", listOf(PhoneEntry("+1 206-555-0111", "Mobile"))),
            SyncedContact("c_bryan_clark", "Bryan Clark", listOf(PhoneEntry("+1 206-555-0112", "Mobile"))),
            SyncedContact("c_meghan_taylor", "Meghan Taylor", listOf(PhoneEntry("+1 206-555-0113", "Mobile"))),
            SyncedContact("c_aimee_wilson", "Aimee Wilson", listOf(PhoneEntry("+1 206-555-0114", "Mobile"))),
            SyncedContact("c_zachary_hall", "Zachary Hall", listOf(PhoneEntry("+1 206-555-0115", "Mobile"))),
            SyncedContact("c_david_chen", "David Chen", listOf(PhoneEntry("+1 206-555-0116", "Mobile")), timesContacted = 10),
            SyncedContact("c_robert_green", "Robert Green", listOf(PhoneEntry("+1 206-555-0117", "Mobile"))),
            SyncedContact("c_william_baker", "William Baker", listOf(PhoneEntry("+1 206-555-0118", "Mobile"))),
            SyncedContact("c_elizabeth_king", "Elizabeth King", listOf(PhoneEntry("+1 206-555-0119", "Mobile"))),
            SyncedContact("c_margaret_scott", "Margaret Scott", listOf(PhoneEntry("+1 206-555-0120", "Mobile"))),
            SyncedContact("c_henry_young", "Henry Young", listOf(PhoneEntry("+1 206-555-0121", "Mobile"))),
            SyncedContact("c_charles_allen", "Charles Allen", listOf(PhoneEntry("+1 206-555-0122", "Mobile"))),
            SyncedContact("c_edward_nelson", "Edward Nelson", listOf(PhoneEntry("+1 206-555-0123", "Mobile"))),
            SyncedContact("c_alex_rivera", "Alex Rivera", listOf(PhoneEntry("+1 206-555-0124", "Mobile", true)), starred = true, timesContacted = 25),
            SyncedContact("c_alex_chen", "Alex Chen", listOf(PhoneEntry("+1 206-555-0125", "Mobile"))),

            // Spanish / European / Irish / South Asian / East Asian / Arabic names (notorious ASR traps!)
            SyncedContact("c_notario", "Daniel Notario", listOf(PhoneEntry("+1 206-555-0201", "Mobile", true)), starred = true, timesContacted = 30),
            SyncedContact("c_beatriz", "Beatriz Gomez", listOf(PhoneEntry("+1 206-555-0202", "Mobile")), timesContacted = 10),
            SyncedContact("c_javier", "Javier Lopez", listOf(PhoneEntry("+1 206-555-0203", "Mobile")), timesContacted = 9),
            SyncedContact("c_joaquin", "Joaquín Morales", listOf(PhoneEntry("+1 206-555-0204", "Mobile"))),
            SyncedContact("c_guillermo", "Guillermo Ruiz", listOf(PhoneEntry("+1 206-555-0205", "Mobile"))),
            SyncedContact("c_ximena", "Ximena Vargas", listOf(PhoneEntry("+1 206-555-0206", "Mobile"))),
            SyncedContact("c_alejandro", "Alejandro Torres", listOf(PhoneEntry("+1 206-555-0207", "Mobile"))),
            SyncedContact("c_ignacio", "Ignacio Navarro", listOf(PhoneEntry("+1 206-555-0208", "Mobile"))),
            SyncedContact("c_francisco", "Francisco Jimenez", listOf(PhoneEntry("+1 206-555-0209", "Mobile"))),
            SyncedContact("c_jose_garcia", "José García", listOf(PhoneEntry("+1 206-555-0210", "Mobile"))),
            SyncedContact("c_dolores", "Dolores Herrera", listOf(PhoneEntry("+1 206-555-0211", "Mobile"))),
            SyncedContact("c_jesus", "Jesús Ortega", listOf(PhoneEntry("+1 206-555-0212", "Mobile"))),
            SyncedContact("c_nuria", "Nuria Castellanos", listOf(PhoneEntry("+1 206-555-0213", "Mobile"))),
            SyncedContact("c_dario", "Darío Mendoza", listOf(PhoneEntry("+1 206-555-0214", "Mobile"))),
            SyncedContact("c_siobhan", "Siobhan Murphy", listOf(PhoneEntry("+1 206-555-0215", "Mobile"))),
            SyncedContact("c_niamh", "Niamh Kelly", listOf(PhoneEntry("+1 206-555-0216", "Mobile"))),
            SyncedContact("c_srinivas", "Srinivas Rao", listOf(PhoneEntry("+1 206-555-0217", "Mobile"))),
            SyncedContact("c_pradeep", "Pradeep Nair", listOf(PhoneEntry("+1 206-555-0218", "Mobile"))),
            SyncedContact("c_ananya", "Ananya Sharma", listOf(PhoneEntry("+1 206-555-0219", "Mobile"))),
            SyncedContact("c_aisha", "Aisha Khan", listOf(PhoneEntry("+1 206-555-0220", "Mobile"))),
            SyncedContact("c_youssef", "Youssef Mansour", listOf(PhoneEntry("+1 206-555-0221", "Mobile"))),
            SyncedContact("c_amira", "Amira Hassan", listOf(PhoneEntry("+1 206-555-0222", "Mobile"))),
            SyncedContact("c_jean_luc", "Jean-Luc Picard", listOf(PhoneEntry("+1 206-555-0223", "Mobile"))),
            SyncedContact("c_maya_lin", "Maya Lin", listOf(PhoneEntry("+1 206-555-0224", "Mobile")), timesContacted = 15),
            SyncedContact("c_anamaria", "Ana Maria Delgado", listOf(PhoneEntry("+1 206-555-0225", "Mobile"))),
            SyncedContact("c_maryann", "MaryAnn Jenkins", listOf(PhoneEntry("+1 206-555-0226", "Mobile"))),
            SyncedContact("c_delacruz", "Carlos De La Cruz", listOf(PhoneEntry("+1 206-555-0227", "Mobile"))),
            SyncedContact("c_macdonald", "Fiona MacDonald", listOf(PhoneEntry("+1 206-555-0228", "Mobile"))),

            // Relationships, emojis, organizations, parenthetical labels
            SyncedContact("c_wife", "❤️ Elena Martinez", listOf(PhoneEntry("+1 206-555-0301", "Mobile", true)), relations = listOf("Spouse"), starred = true, timesContacted = 60),
            SyncedContact("c_mom", "Maria Notario 💐", listOf(PhoneEntry("+1 206-555-0302", "Mobile", true)), nicknames = listOf("Mom"), relations = listOf("Mother"), starred = true, timesContacted = 45),
            SyncedContact("c_dad", "Carlos Notario", listOf(PhoneEntry("+1 206-555-0303", "Mobile", true)), relations = listOf("Father"), starred = true, timesContacted = 35),
            SyncedContact("c_dentist", "Dr. Priya Patel", listOf(PhoneEntry("+1 206-555-0304", "Work")), organization = "Smile Dental - Dentist"),
            SyncedContact("c_plumber", "Marco (Plumber)", listOf(PhoneEntry("+1 206-555-0305", "Mobile")), organization = "Rapid Plumbing"),
            SyncedContact("c_boss", "Laura Vance", listOf(PhoneEntry("+1 206-555-0306", "Work")), relations = listOf("Manager"), organization = "Google - VP Engineering"),
            SyncedContact("c_school", "Oakridge Elementary", listOf(PhoneEntry("+1 206-555-0307", "Main")), organization = "Kids School"),
            SyncedContact("c_mechanic", "Tony's Auto Repair", listOf(PhoneEntry("+1 206-555-0308", "Work")), organization = "Car Mechanic"),
            SyncedContact("c_spanish_mom", "Carmen Ruiz", listOf(PhoneEntry("+1 206-555-0309", "Mobile")), nicknames = listOf("Abuela"), relations = listOf("Grandmother")),
            SyncedContact("c_jr", "J.R. Thompson", listOf(PhoneEntry("+1 206-555-0310", "Mobile"))),
            SyncedContact("c_last_first", "Fernandez, Lucas", listOf(PhoneEntry("+1 206-555-0311", "Mobile"))),
            SyncedContact("c_phonetic", "Siobhan O'Brien", listOf(PhoneEntry("+1 206-555-0312", "Mobile")), phoneticName = "Shavon O'Brien"),
        )

        // Add ~440 realistic distractor contacts so total phonebook is ~500 contacts!
        val firstNames = listOf(
            "Aaron", "Abigail", "Adam", "Adrian", "Aiden", "Alan", "Albert", "Alice", "Allison", "Amanda",
            "Amber", "Amy", "Andrea", "Andrew", "Angela", "Anna", "Anthony", "Arthur", "Ashley", "Austin",
            "Barbara", "Benjamin", "Beth", "Beverly", "Brandon", "Brenda", "Brett", "Brian", "Brittany", "Bruce",
            "Caleb", "Cameron", "Carl", "Carol", "Caroline", "Carolyn", "Catherine", "Charlotte", "Cheryl", "Christian",
            "Christina", "Christine", "Christopher", "Cindy", "Claire", "Clara", "Cody", "Colin", "Connor", "Courtney",
            "Craig", "Crystal", "Cynthia", "Daniel", "Danielle", "Deborah", "Debra", "Denise", "Dennis", "Derek",
            "Diana", "Diane", "Donald", "Donna", "Doris", "Dorothy", "Douglas", "Dylan", "Eleanor", "Elijah",
            "Emily", "Emma", "Eric", "Erica", "Erin", "Ethan", "Eugene", "Eva", "Evan", "Evelyn",
            "Faith", "Felix", "Frances", "Frank", "Gabriel", "Gabriela", "Gary", "George", "Gerald", "Gloria",
            "Grace", "Grant", "Gregory", "Hannah", "Harold", "Heather", "Helen", "Holly", "Howard", "Hunter",
            "Ian", "Isaac", "Isabel", "Isabella", "Jack", "Jacob", "Jacqueline", "James", "Jamie", "Jane",
            "Janet", "Janice", "Jared", "Jason", "Jean", "Jeffrey", "Jenna", "Jennifer", "Jeremy", "Jerry",
            "Jesse", "Jessica", "Jill", "Joan", "Joanne", "Joe", "Joel", "Jonathan", "Jordan", "Jorge",
            "Joseph", "Joshua", "Joy", "Joyce", "Juan", "Judith", "Judy", "Julia", "Julian", "Julie",
            "Justin", "Karen", "Karl", "Kate", "Katelyn", "Katherine", "Kathleen", "Kathryn", "Katie", "Kayla",
            "Keith", "Kelly", "Kelsey", "Kenneth", "Kevin", "Kim", "Kimberly", "Kyle", "Landon", "Larry",
            "Lauren", "Lawrence", "Leah", "Leo", "Leonard", "Leslie", "Liam", "Lillian", "Lily", "Linda",
            "Lindsay", "Lisa", "Logan", "Lori", "Louis", "Louise", "Lucas", "Lucy", "Luis", "Luke",
            "Lydia", "Madison", "Marcus", "Maria", "Marie", "Marilyn", "Mark", "Marsha", "Martha", "Martin",
            "Marvin", "Mary", "Mason", "Mateo", "Matthew", "Megan", "Melanie", "Melissa", "Michelle", "Miguel",
            "Miranda", "Molly", "Monica", "Morgan", "Nancy", "Natalie", "Nathan", "Nathaniel", "Neil", "Nicholas",
            "Nicole", "Noah", "Nora", "Norman", "Oliver", "Olivia", "Omar", "Oscar", "Owen", "Paige",
            "Pamela", "Patricia", "Patrick", "Paul", "Paula", "Pedro", "Penny", "Peter", "Philip", "Phillip",
            "Rachel", "Ralph", "Randy", "Raymond", "Rebecca", "Regina", "Renee", "Richard", "Riley", "Rita",
            "Robin", "Roger", "Ronald", "Rosa", "Rose", "Roy", "Ruby", "Russell", "Ruth", "Ryan",
            "Samantha", "Samuel", "Sandra", "Sara", "Savannah", "Scott", "Sean", "Sebastian", "Seth", "Shane",
            "Shannon", "Sharon", "Sheila", "Shelby", "Sherry", "Shirley", "Sierra", "Simon", "Sofia", "Sophia",
            "Stacy", "Stanley", "Stella", "Stephanie", "Steve", "Steven", "Stuart", "Susan", "Suzanne", "Sydney",
            "Tamara", "Tammy", "Tanya", "Tara", "Taylor", "Teresa", "Terry", "Theresa", "Thomas", "Tiffany",
            "Timothy", "Tina", "Todd", "Tom", "Tracy", "Travis", "Trevor", "Trinity", "Troy", "Tyler",
            "Valerie", "Vanessa", "Veronica", "Victor", "Victoria", "Vincent", "Virginia", "Vivian", "Walter", "Wanda",
            "Warren", "Wayne", "Wendy", "Wesley", "Whitney", "Wyatt", "Xavier", "Yolanda", "Yvonne", "Zoe",
        )
        val lastNames = listOf(
            "Abbott", "Alvarez", "Anderson", "Armstrong", "Arnold", "Austin", "Bailey", "Banks", "Barnes", "Bell",
            "Bennett", "Benson", "Berry", "Bishop", "Black", "Blair", "Boyd", "Bradley", "Brady", "Brooks",
            "Bryant", "Burke", "Burns", "Burton", "Butler", "Byrd", "Caldwell", "Campbell", "Carlson", "Carpenter",
            "Carr", "Carroll", "Carter", "Castillo", "Castro", "Chambers", "Chapman", "Chavez", "Cole", "Coleman",
            "Collins", "Cook", "Cooper", "Cox", "Craig", "Crawford", "Cross", "Cruz", "Cunningham", "Curtis",
            "Daniels", "Davidson", "Dawson", "Day", "Dean", "Diaz", "Dixon", "Douglas", "Doyle", "Duncan",
            "Dunn", "Edwards", "Elliott", "Ellis", "Estrada", "Evans", "Ferguson", "Fields", "Fisher", "Fleming",
            "Fletcher", "Flores", "Ford", "Foster", "Fowler", "Fox", "Franklin", "Frazier", "Freeman", "Fuller",
            "Gardner", "Garrett", "Garza", "George", "Gibson", "Gilbert", "Gordon", "Graham", "Grant", "Graves",
            "Gray", "Gregory", "Griffin", "Guerrero", "Gutierrez", "Hale", "Hamilton", "Hansen", "Hanson", "Harper",
            "Harris", "Harrison", "Hart", "Harvey", "Hawkins", "Hayes", "Henderson", "Henry", "Hernandez", "Hicks",
            "Hill", "Hoffman", "Holland", "Holmes", "Holt", "Hopkins", "Horton", "Howard", "Howell", "Hudson",
            "Hughes", "Hunt", "Hunter", "Jackson", "Jacobs", "James", "Jensen", "Jimenez", "Johnson", "Johnston",
            "Jordan", "Kelley", "Kennedy", "Kim", "Knight", "Lambert", "Lane", "Larson", "Lawrence", "Lawson",
            "Lewis", "Little", "Long", "Lowe", "Lucas", "Lynch", "Marshall", "Martin", "Mason", "Matthews",
            "May", "McCoy", "McDonald", "McKinney", "Medina", "Meyer", "Miles", "Mills", "Mitchell", "Montgomery",
            "Moore", "Moreno", "Morgan", "Morris", "Morrison", "Murphy", "Murray", "Myers", "Neal", "Newman",
            "Nguyen", "Nichols", "Obrien", "Oliver", "Olson", "Ortiz", "Owens", "Palmer", "Park", "Parker",
            "Patterson", "Payne", "Pearson", "Pena", "Perez", "Perkins", "Perry", "Peters", "Peterson", "Phillips",
            "Pierce", "Porter", "Powell", "Price", "Ramos", "Ramirez", "Ray", "Reed", "Reid", "Reyes",
            "Reynolds", "Rhodes", "Rice", "Richards", "Richardson", "Riley", "Roberts", "Robertson", "Robinson", "Rodgers",
            "Rodriguez", "Rogers", "Romero", "Rose", "Ross", "Russell", "Ryan", "Salazar", "Sanchez", "Sanders",
            "Sandoval", "Santiago", "Santos", "Schmidt", "Schultz", "Snyder", "Soto", "Spencer", "Stanley", "Stephens",
            "Stevens", "Stewart", "Stone", "Sullivan", "Sutton", "Swanson", "Terry", "Thomas", "Thompson", "Tucker",
            "Turner", "Valdez", "Vargas", "Vasquez", "Vega", "Wade", "Wagner", "Walker", "Wallace", "Walsh",
            "Walters", "Ward", "Warren", "Washington", "Watkins", "Watson", "Watts", "Weaver", "Webb", "Weber",
            "Welch", "Wells", "West", "Wheeler", "White", "Williams", "Williamson", "Willis", "Wood", "Woods",
        )

        val out = ArrayList<SyncedContact>(500)
        out.addAll(core)
        var idx = 0
        while (out.size < 500) {
            val fn = firstNames[idx % firstNames.size]
            val ln = lastNames[(idx * 7 + 3) % lastNames.size]
            val full = "$fn $ln"
            if (core.none { it.displayName.equals(full, ignoreCase = true) }) {
                out += SyncedContact(
                    id = "d_$idx",
                    displayName = full,
                    phones = listOf(PhoneEntry("+1 425-555-${1000 + (idx % 8999)}", "Mobile")),
                )
            }
            idx++
        }
        return out
    }

    private fun buildBenchmarkCases(): List<BenchmarkCase> = listOf(
        // --- A. Exact, partial, starred preference, emojis, Last/First ---
        BenchmarkCase("exact", "John Smith", "Call John Smith", "c_john_smith"),
        BenchmarkCase("exact", "Alex", "Text Alex I'm 5 minutes away", "c_alex_rivera"),
        BenchmarkCase("exact", "Elena Martinez", "Text Elena Martinez picking up dinner", "c_wife"),
        BenchmarkCase("exact", "Lucas Fernandez", "Call Lucas Fernandez", "c_last_first"),
        BenchmarkCase("exact", "JR Thompson", "Call JR Thompson", "c_jr"),
        BenchmarkCase("exact", "Maya Lin", "Text Maya Lin almost there", "c_maya_lin"),

        // --- B. English phonetic ASR mistakes ---
        BenchmarkCase("phonetic_en", "Jon Smith", "Call Jon Smith at work", "c_john_smith"),
        BenchmarkCase("phonetic_en", "Steven Wright", "Call Steven Wright", "c_stephen_wright"),
        BenchmarkCase("phonetic_en", "Cathy Jones", "Text Cathy Jones see you soon", "c_kathy_jones"),
        BenchmarkCase("phonetic_en", "Caitlin Brooks", "Call Caitlin Brooks", "c_caitlin_brooks"),
        BenchmarkCase("phonetic_en", "Sean O'Connor", "Text Sean O'Connor running late", "c_shawn_oconnor"),
        BenchmarkCase("phonetic_en", "Jeff Adams", "Call Jeff Adams", "c_geoff_adams"),
        BenchmarkCase("phonetic_en", "Kirsten Lee", "Call Kirsten Lee", "c_kristen_lee"),
        BenchmarkCase("phonetic_en", "Micheal Brown", "Text Micheal Brown on my way", "c_michael_brown"),
        BenchmarkCase("phonetic_en", "Sara Davis", "Call Sara Davis", "c_sarah_davis"),
        BenchmarkCase("phonetic_en", "Brian Clark", "Call Brian Clark", "c_bryan_clark"),
        BenchmarkCase("phonetic_en", "Megan Taylor", "Text Megan Taylor got it", "c_meghan_taylor"),
        BenchmarkCase("phonetic_en", "Amy Wilson", "Call Amy Wilson", "c_aimee_wilson"),
        BenchmarkCase("phonetic_en", "Zack Hall", "Call Zack Hall", "c_zachary_hall"),
        BenchmarkCase("phonetic_en", "Maja Lin", "Text Maja Lin outside now", "c_maya_lin"),

        // --- C. Multilingual / Spanish / Irish / South Asian / Arabic ASR errors ---
        BenchmarkCase("multilingual", "Beatrice Gomez", "Call Beatrice Gomez", "c_beatriz"),
        BenchmarkCase("multilingual", "Beatrice", "Call Beatrice", "c_beatriz"),
        BenchmarkCase("multilingual", "Havier Lopez", "Text Havier Lopez I'll be late", "c_javier"),
        BenchmarkCase("multilingual", "Xavier Lopez", "Call Xavier Lopez", "c_javier"),
        BenchmarkCase("multilingual", "Walking Morales", "Call Walking Morales", "c_joaquin"),
        BenchmarkCase("multilingual", "Wakin Morales", "Text Wakin Morales sounds good", "c_joaquin"),
        BenchmarkCase("multilingual", "Himena Vargas", "Call Himena Vargas", "c_ximena"),
        BenchmarkCase("multilingual", "Jimena Vargas", "Text Jimena Vargas on the way", "c_ximena"),
        BenchmarkCase("multilingual", "Alexandro Torres", "Call Alexandro Torres", "c_alejandro"),
        BenchmarkCase("multilingual", "Jose Garcia", "Text Jose Garcia arriving now", "c_jose_garcia"),
        BenchmarkCase("multilingual", "Nurya Castellanos", "Call Nurya Castellanos", "c_nuria"),
        BenchmarkCase("multilingual", "Nurya", "Call Nurya", "c_nuria"),
        BenchmarkCase("multilingual", "Dario Mendoza", "Call Dario Mendoza", "c_dario"),
        BenchmarkCase("multilingual", "Shavon Murphy", "Call Shavon Murphy", "c_siobhan"),
        BenchmarkCase("multilingual", "Shavon O'Brien", "Call Shavon O'Brien", "c_phonetic"),
        BenchmarkCase("multilingual", "Neve Kelly", "Call Neve Kelly", "c_niamh"),
        BenchmarkCase("multilingual", "Shrinivas Rao", "Call Shrinivas Rao", "c_srinivas"),
        BenchmarkCase("multilingual", "Predeep Nair", "Text Predeep Nair see you at 3", "c_pradeep"),
        BenchmarkCase("multilingual", "Anania Sharma", "Call Anania Sharma", "c_ananya"),
        BenchmarkCase("multilingual", "Ayesha Khan", "Text Ayesha Khan almost there", "c_aisha"),
        BenchmarkCase("multilingual", "Joseph Mansour", "Call Joseph Mansour", "c_youssef"),
        BenchmarkCase("multilingual", "Yusef Mansour", "Call Yusef Mansour", "c_youssef"),
        BenchmarkCase("multilingual", "John Luke Picard", "Call John Luke Picard", "c_jean_luc"),

        // --- D. ASR Word Splits & Merges (VERY common in car microphones!) ---
        BenchmarkCase("split_merge", "No Dario", "Text No Dario I'm outside", "c_notario"),
        BenchmarkCase("split_merge", "No Tario", "Call No Tario", "c_notario"),
        BenchmarkCase("split_merge", "Daniel No Dario", "Call Daniel No Dario", "c_notario"),
        BenchmarkCase("split_merge", "Be a trees Gomez", "Call Be a trees Gomez", "c_beatriz"),
        BenchmarkCase("split_merge", "Have ear Lopez", "Text Have ear Lopez I'm landing soon", "c_javier"),
        BenchmarkCase("split_merge", "Gear mo Ruiz", "Call Gear mo Ruiz", "c_guillermo"),
        BenchmarkCase("split_merge", "Al hand row Torres", "Call Al hand row Torres", "c_alejandro"),
        BenchmarkCase("split_merge", "Screeny vas Rao", "Call Screeny vas Rao", "c_srinivas"),
        BenchmarkCase("split_merge", "Pra deep Nair", "Call Pra deep Nair", "c_pradeep"),
        BenchmarkCase("split_merge", "A nanya Sharma", "Call A nanya Sharma", "c_ananya"),
        BenchmarkCase("split_merge", "You sef Mansour", "Call You sef Mansour", "c_youssef"),
        BenchmarkCase("split_merge", "Anamaria Delgado", "Call Anamaria Delgado", "c_anamaria"),
        BenchmarkCase("split_merge", "Mary Ann Jenkins", "Text Mary Ann Jenkins see you soon", "c_maryann"),
        BenchmarkCase("split_merge", "Carlos Delacruz", "Call Carlos Delacruz", "c_delacruz"),
        BenchmarkCase("split_merge", "Fiona McDonald", "Call Fiona McDonald", "c_macdonald"),
        BenchmarkCase("split_merge", "Shawn OConnor", "Call Shawn OConnor", "c_shawn_oconnor"),

        // --- E. Nicknames, Diminutives, Spanish Hipocorísticos, Relations & Orgs ---
        BenchmarkCase("nick_rel", "Dave Chen", "Call Dave Chen", "c_david_chen"),
        BenchmarkCase("nick_rel", "Bob Green", "Call Bob Green", "c_robert_green"),
        BenchmarkCase("nick_rel", "Bill Baker", "Text Bill Baker running 5 mins late", "c_william_baker"),
        BenchmarkCase("nick_rel", "Liz King", "Call Liz King", "c_elizabeth_king"),
        BenchmarkCase("nick_rel", "Peggy Scott", "Call Peggy Scott", "c_margaret_scott"),
        BenchmarkCase("nick_rel", "Hank Young", "Call Hank Young", "c_henry_young"),
        BenchmarkCase("nick_rel", "Chuck Allen", "Call Chuck Allen", "c_charles_allen"),
        BenchmarkCase("nick_rel", "Ted Nelson", "Call Ted Nelson", "c_edward_nelson"),
        BenchmarkCase("nick_rel", "Nacho Navarro", "Call Nacho Navarro", "c_ignacio"),
        BenchmarkCase("nick_rel", "Paco Jimenez", "Call Paco Jimenez", "c_francisco"),
        BenchmarkCase("nick_rel", "Pepe Garcia", "Text Pepe Garcia on my way", "c_jose_garcia"),
        BenchmarkCase("nick_rel", "Lola Herrera", "Call Lola Herrera", "c_dolores"),
        BenchmarkCase("nick_rel", "Chus Ortega", "Call Chus Ortega", "c_jesus"),
        BenchmarkCase("nick_rel", "Javi Lopez", "Text Javi Lopez almost there", "c_javier"),
        BenchmarkCase("nick_rel", "Bea Gomez", "Call Bea Gomez", "c_beatriz"),
        BenchmarkCase("nick_rel", "Memo Ruiz", "Call Memo Ruiz", "c_guillermo"),
        BenchmarkCase("nick_rel", "Mom", "Call Mom", "c_mom"),
        BenchmarkCase("nick_rel", "my mom", "Text my mom I'm heading home", "c_mom"),
        BenchmarkCase("nick_rel", "my wife", "Call my wife", "c_wife"),
        BenchmarkCase("nick_rel", "Dad", "Call Dad", "c_dad"),
        BenchmarkCase("nick_rel", "Abuela", "Call Abuela", "c_spanish_mom"),
        BenchmarkCase("nick_rel", "my grandma", "Call my grandma", "c_spanish_mom"),
        BenchmarkCase("nick_rel", "my boss", "Text my boss stuck in traffic", "c_boss"),
        BenchmarkCase("nick_rel", "dentist", "Call the dentist", "c_dentist"),
        BenchmarkCase("nick_rel", "plumber", "Call the plumber", "c_plumber"),
        BenchmarkCase("nick_rel", "kids school", "Call the kids school", "c_school"),
        BenchmarkCase("nick_rel", "mechanic", "Call the mechanic", "c_mechanic"),

        // --- F. N-Best ASR Hypothesis Recovery (Hypothesis #1 badly mangled, #2/#3 closer) ---
        BenchmarkCase(
            category = "nbest",
            spokenQuery = "a mirror",
            fullTranscript = "Call a mirror",
            expectedContactId = "c_amira",
            nBestTranscripts = listOf("Call a mirror", "Call Amira", "Call Ameera"),
        ),
        BenchmarkCase(
            category = "nbest",
            spokenQuery = "dairy oh",
            fullTranscript = "Text dairy oh I'm here",
            expectedContactId = "c_dario",
            nBestTranscripts = listOf("Text dairy oh I'm here", "Text Dario I'm here"),
        ),
        BenchmarkCase(
            category = "nbest",
            spokenQuery = "not show",
            fullTranscript = "Call not show",
            expectedContactId = "c_ignacio",
            nBestTranscripts = listOf("Call not show", "Call Nacho"),
        ),
        BenchmarkCase(
            category = "nbest",
            spokenQuery = "hobby",
            fullTranscript = "Text hobby arriving in 5",
            expectedContactId = "c_javier",
            nBestTranscripts = listOf("Text hobby arriving in 5", "Text Javi arriving in 5"),
        ),
        BenchmarkCase(
            category = "nbest",
            spokenQuery = "new ria",
            fullTranscript = "Call new ria",
            expectedContactId = "c_nuria",
            nBestTranscripts = listOf("Call new ria", "Call Nuria"),
        ),

        // --- G. Brutal First-Name-Only Car ASR Cases (NO last name crutch!) ---
        BenchmarkCase("first_only", "Have ear", "Call Have ear", "c_javier"),
        BenchmarkCase("first_only", "Gear mo", "Call Gear mo", "c_guillermo"),
        BenchmarkCase("first_only", "Be a trees", "Call Be a trees", "c_beatriz"),
        BenchmarkCase("first_only", "Walking", "Text Walking I'm 5 minutes away", "c_joaquin"),
        BenchmarkCase("first_only", "Wakin", "Call Wakin", "c_joaquin"),
        BenchmarkCase("first_only", "Shavon", "Call Shavon", "c_siobhan"),
        BenchmarkCase("first_only", "Neve", "Call Neve", "c_niamh"),
        BenchmarkCase("first_only", "Himena", "Call Himena", "c_ximena"),
        BenchmarkCase("first_only", "Jimena", "Text Jimena on my way", "c_ximena"),
        BenchmarkCase("first_only", "Screeny vas", "Call Screeny vas", "c_srinivas"),
        BenchmarkCase("first_only", "Al hand row", "Text Al hand row running late", "c_alejandro"),
        BenchmarkCase("first_only", "Pra deep", "Call Pra deep", "c_pradeep"),
        BenchmarkCase("first_only", "Predeep", "Call Predeep", "c_pradeep"),
        BenchmarkCase("first_only", "A nanya", "Call A nanya", "c_ananya"),
        BenchmarkCase("first_only", "You sef", "Text You sef almost there", "c_youssef"),
        BenchmarkCase("first_only", "John Luke", "Call John Luke", "c_jean_luc"),
        BenchmarkCase("first_only", "Ayesha", "Call Ayesha", "c_aisha"),
        BenchmarkCase("first_only", "Nacho", "Call Nacho", "c_ignacio"),
        BenchmarkCase("first_only", "Lola", "Call Lola", "c_dolores"),
        BenchmarkCase("first_only", "Chus", "Call Chus", "c_jesus"),
        BenchmarkCase("first_only", "Memo", "Call Memo", "c_guillermo"),
        BenchmarkCase("first_only", "Javi", "Text Javi almost there", "c_javier"),
        BenchmarkCase("first_only", "Bea", "Call Bea", "c_beatriz"),
        BenchmarkCase("first_only", "Paco", "Call Paco", "c_francisco"),
        BenchmarkCase("first_only", "Pepe", "Call Pepe", "c_jose_garcia"),
        BenchmarkCase("first_only", "Ted", "Call Ted", "c_edward_nelson"),
        BenchmarkCase("first_only", "Hank", "Call Hank", "c_henry_young"),
        BenchmarkCase("first_only", "Peggy", "Call Peggy", "c_margaret_scott"),
        BenchmarkCase("first_only", "Chuck", "Call Chuck", "c_charles_allen"),
        BenchmarkCase("first_only", "Kirsten", "Call Kirsten", "c_kristen_lee"),
        BenchmarkCase("first_only", "Maja", "Call Maja", "c_maya_lin"),
        BenchmarkCase("first_only", "Notary", "Call Notary", "c_notario"),

        // --- H. Negative / Out-of-phonebook cases (should NOT falsely match!) ---
        BenchmarkCase("negative", "Barack Obama", "Call Barack Obama", null),
        BenchmarkCase("negative", "Zlatan Ibrahimovic", "Call Zlatan Ibrahimovic", null),
        BenchmarkCase("negative", "Elon Musk", "Text Elon Musk hello", null),
        BenchmarkCase("negative", "SpongeBob SquarePants", "Call SpongeBob SquarePants", null),
        BenchmarkCase("negative", "Krzysztof Kowalski", "Call Krzysztof Kowalski", null),
    )

    @Test
    fun evaluateSpeechToContactMatchingBenchmark() {
        val phonebook = buildRealisticPhonebook()
        val cases = buildBenchmarkCases()

        val positiveCases = cases.filter { it.expectedContactId != null }
        val negativeCases = cases.filter { it.expectedContactId == null }

        var top1Hits = 0
        var top3Hits = 0
        var shortlist28Hits = 0
        var shortlist40Hits = 0
        var falsePositives = 0

        val missedTop1 = ArrayList<String>()
        val missedShortlist28 = ArrayList<String>()

        for (tc in positiveCases) {
            val allTranscripts = if (tc.nBestTranscripts.isNotEmpty()) tc.nBestTranscripts else listOf(tc.fullTranscript)
            val altQueries = tc.nBestTranscripts.drop(1).map { t ->
                t.replaceFirst(Regex("^(?:call|text|whatsapp|message)\\s+", RegexOption.IGNORE_CASE), "")
                    .replaceFirst(Regex("\\s+(?:i'?m|arriving|on|running|almost).*$", RegexOption.IGNORE_CASE), "")
                    .trim()
            }.filter { it.isNotEmpty() }

            val ranked = CarContactsStore.rankContacts(
                contacts = phonebook,
                query = tc.spokenQuery,
                alternativeQueries = altQueries,
                limit = 5,
            )
            val top1 = ranked.firstOrNull()?.contact?.id
            val top3 = ranked.take(3).map { it.contact.id }
            if (top1 == tc.expectedContactId) {
                top1Hits++
            } else {
                missedTop1 += "[${tc.category}] query=\"${tc.spokenQuery}\" expected=${tc.expectedContactId} got=${top1 ?: "NONE"} (top3=$top3)"
            }
            if (tc.expectedContactId in top3) top3Hits++

            val shortlist28 = CarContactsStore.buildCandidatesForTranscripts(
                contacts = phonebook,
                transcripts = allTranscripts,
                maxCount = 28,
            ).map { it.id }
            if (tc.expectedContactId in shortlist28) {
                shortlist28Hits++
            } else {
                missedShortlist28 += "[${tc.category}] transcript=\"${tc.fullTranscript}\" expected=${tc.expectedContactId}"
            }

            val shortlist40 = CarContactsStore.buildCandidatesForTranscripts(
                contacts = phonebook,
                transcripts = allTranscripts,
                maxCount = 40,
            ).map { it.id }
            if (tc.expectedContactId in shortlist40) shortlist40Hits++
        }

        for (tc in negativeCases) {
            val ranked = CarContactsStore.rankContacts(phonebook, tc.spokenQuery, limit = 3)
            if (ranked.isNotEmpty()) {
                falsePositives++
            }
        }

        val totalPos = positiveCases.size
        val top1Pct = top1Hits * 100.0 / totalPos
        val top3Pct = top3Hits * 100.0 / totalPos
        val r28Pct = shortlist28Hits * 100.0 / totalPos
        val r40Pct = shortlist40Hits * 100.0 / totalPos

        println("=== SPEECH-TO-CONTACT BENCHMARK (phonebook=${phonebook.size}, pos=$totalPos, neg=${negativeCases.size}) ===")
        println("Offline Top-1 Accuracy : $top1Hits/$totalPos (%.1f%%)".format(top1Pct))
        println("Offline Top-3 Accuracy : $top3Hits/$totalPos (%.1f%%)".format(top3Pct))
        println("Transcript Recall@28   : $shortlist28Hits/$totalPos (%.1f%%)".format(r28Pct))
        println("Transcript Recall@40   : $shortlist40Hits/$totalPos (%.1f%%)".format(r40Pct))
        println("Negative False Positives: $falsePositives/${negativeCases.size}")
        println("--- Missed Shortlist@28 (${missedShortlist28.size}) ---")
        missedShortlist28.forEach { println("  MISS-R28: $it") }
        println("--- Missed Top-1 (${missedTop1.size}) ---")
        missedTop1.forEach { println("  MISS-T1 : $it") }

        assertTrue("Offline Top-1 accuracy should be >= 94%% (was %.1f%%)".format(top1Pct), top1Pct >= 94.0)
        assertTrue("Offline Top-3 accuracy should be >= 99%% (was %.1f%%)".format(top3Pct), top3Pct >= 99.0)
        assertTrue("Transcript Recall@28 should be >= 99%% (was %.1f%%)".format(r28Pct), r28Pct >= 99.0)
        assertTrue("Negative false positives should be 0 (was $falsePositives)", falsePositives == 0)
    }
}
