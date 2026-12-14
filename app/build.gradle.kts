import java.util.Base64
import java.util.Properties

plugins {
    alias(libs.plugins.android.application)
    alias(libs.plugins.kotlin.compose)
}

data class ReleaseSigningSpec(
    val storeFile: File,
    val storePassword: String,
    val keyAlias: String,
    val keyPassword: String,
)

fun resolveReleaseSigning(): ReleaseSigningSpec? {
    val envPath = System.getenv("CARCLOCK_KEYSTORE_PATH")?.trim().orEmpty()
    val envStorePass = System.getenv("CARCLOCK_KEYSTORE_PASSWORD")?.trim().orEmpty()
    val envAlias = System.getenv("CARCLOCK_KEY_ALIAS")?.trim().orEmpty()
    val envKeyPass = System.getenv("CARCLOCK_KEY_PASSWORD")?.trim().orEmpty().ifEmpty { envStorePass }
    if (envPath.isNotEmpty() && envStorePass.isNotEmpty() && envAlias.isNotEmpty()) {
        val f = File(envPath)
        if (f.isFile) {
            return ReleaseSigningSpec(f, envStorePass, envAlias, envKeyPass)
        }
    }

    val candidateProps = listOf(
        rootProject.file("keystore.properties"),
        File("/home/antigravity/upload/carclock-signing.properties"),
    )
    for (propsFile in candidateProps) {
        if (!propsFile.isFile) continue
        val props = Properties().apply { propsFile.inputStream().use(::load) }
        val storePath = props.getProperty("storeFile")?.trim().orEmpty()
        val storePass = props.getProperty("storePassword")?.trim().orEmpty()
        val alias = props.getProperty("keyAlias")?.trim().orEmpty()
        val keyPass = props.getProperty("keyPassword")?.trim().orEmpty().ifEmpty { storePass }
        if (storePath.isEmpty() || storePass.isEmpty() || alias.isEmpty()) continue

        val directFile = File(storePath).let { if (it.isAbsolute) it else File(propsFile.parentFile, storePath) }
        if (directFile.isFile) {
            return ReleaseSigningSpec(directFile, storePass, alias, keyPass)
        }

        val b64Candidates = listOf(
            File(propsFile.parentFile, "carclock-release-keystore.b64"),
            File(propsFile.parentFile, "$storePath.b64"),
        )
        val b64File = b64Candidates.firstOrNull { it.isFile }
        if (b64File != null) {
            val decoded = layout.buildDirectory.file("signing/carclock-release.keystore").get().asFile
            decoded.parentFile?.mkdirs()
            val bytes = Base64.getMimeDecoder().decode(b64File.readText(Charsets.UTF_8).trim())
            if (!decoded.isFile || !decoded.readBytes().contentEquals(bytes)) {
                decoded.writeBytes(bytes)
            }
            return ReleaseSigningSpec(decoded, storePass, alias, keyPass)
        }
    }
    return null
}

val releaseSigning = resolveReleaseSigning()

android {
    namespace = "com.carclock.auto"
    compileSdk = 36

    defaultConfig {
        applicationId = "com.carclock.auto"
        minSdk = 26
        targetSdk = 36
        versionCode = 14
        versionName = "0.13.0"
    }

    signingConfigs {
        if (releaseSigning != null) {
            create("release") {
                storeFile = releaseSigning.storeFile
                storePassword = releaseSigning.storePassword
                keyAlias = releaseSigning.keyAlias
                keyPassword = releaseSigning.keyPassword
            }
        }
    }

    buildTypes {
        release {
            isMinifyEnabled = true
            isShrinkResources = true
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro",
            )
            signingConfig = if (releaseSigning != null) {
                signingConfigs.getByName("release")
            } else {
                signingConfigs.getByName("debug")
            }
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    buildFeatures {
        compose = true
        buildConfig = true
    }

    testOptions {
        unitTests.isReturnDefaultValues = true
    }

    packaging {
        resources.excludes += setOf(
            "META-INF/*.kotlin_module",
            "META-INF/versions/**",
            "META-INF/*.version",
            "**/*.proto",
            "core/java_features_proto-descriptor-set.proto.bin",
            "kotlin/**",
            "DebugProbesKt.bin",
        )
    }
}

dependencies {
    implementation(project(":aap"))
    implementation(platform(libs.androidx.compose.bom))
    implementation(libs.androidx.activity.compose)
    implementation(libs.androidx.compose.material3)
    implementation(libs.androidx.compose.ui)
    implementation(libs.androidx.compose.ui.graphics)
    implementation(libs.androidx.compose.ui.tooling.preview)
    implementation(libs.androidx.core.ktx)
    implementation(libs.androidx.lifecycle.runtime.ktx)
    implementation(libs.kotlinx.coroutines.android)
    implementation("com.google.mlkit:genai-speech-recognition:1.0.0-beta1")
    implementation("com.google.mlkit:genai-prompt:1.0.0")
    implementation("com.google.code.gson:gson:2.11.0") {
        exclude(group = "com.google.errorprone", module = "error_prone_annotations")
    }
    implementation(files("libs/spotify-app-remote-release-0.8.0.aar"))
    testImplementation(libs.junit)
    testImplementation(project(":headunit"))
    debugImplementation(libs.androidx.compose.ui.tooling)
}
