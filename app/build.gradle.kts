import java.util.Base64
import java.util.Properties
import javax.inject.Inject
import org.gradle.api.DefaultTask
import org.gradle.api.file.DirectoryProperty
import org.gradle.api.file.FileSystemOperations
import org.gradle.api.file.RegularFileProperty
import org.gradle.api.provider.Property
import org.gradle.api.tasks.Input
import org.gradle.api.tasks.InputDirectory
import org.gradle.api.tasks.InputFile
import org.gradle.api.tasks.Internal
import org.gradle.api.tasks.Optional
import org.gradle.api.tasks.OutputDirectory
import org.gradle.api.tasks.PathSensitive
import org.gradle.api.tasks.PathSensitivity
import org.gradle.api.tasks.TaskAction
import org.gradle.process.ExecOperations

plugins {
    alias(libs.plugins.android.application)
    alias(libs.plugins.kotlin.compose)
}

/**
 * Builds the standalone Vite + Three.js Drive3D web app (`nav-web/`) incrementally whenever
 * its sources change so Android APKs always bundle the latest web build automatically.
 *
 * Pass `-PskipNavWebBuild=true` to reuse an existing `nav-web/dist/` directory without invoking npm.
 */
abstract class BuildNavWebTask : DefaultTask() {
    @get:Inject
    abstract val execOperations: ExecOperations

    @get:Internal
    abstract val navWebDir: DirectoryProperty

    @get:InputDirectory
    @get:PathSensitive(PathSensitivity.RELATIVE)
    abstract val srcDir: DirectoryProperty

    @get:InputFile
    @get:PathSensitive(PathSensitivity.RELATIVE)
    abstract val indexHtml: RegularFileProperty

    @get:InputFile
    @get:PathSensitive(PathSensitivity.RELATIVE)
    abstract val packageJson: RegularFileProperty

    @get:InputFile
    @get:PathSensitive(PathSensitivity.RELATIVE)
    abstract val packageLockJson: RegularFileProperty

    @get:InputFile
    @get:PathSensitive(PathSensitivity.RELATIVE)
    abstract val viteConfig: RegularFileProperty

    @get:Input
    abstract val skipBuild: Property<Boolean>

    @get:OutputDirectory
    abstract val distDir: DirectoryProperty

    @TaskAction
    fun buildWeb() {
        val dir = navWebDir.get().asFile
        val out = distDir.get().asFile
        if (skipBuild.get()) {
            require(File(out, "index.html").isFile) {
                "skipNavWebBuild=true was set, but ${File(out, "index.html")} does not exist. Run `npm run build` in nav-web/ first."
            }
            logger.lifecycle("Skipping nav-web npm build (-PskipNavWebBuild=true); reusing ${out.path}")
            return
        }

        val isWindows = System.getProperty("os.name").lowercase().contains("win")
        val npmCmd = if (isWindows) "npm.cmd" else "npm"

        if (!File(dir, "node_modules").isDirectory) {
            logger.lifecycle("Installing nav-web dependencies via `$npmCmd ci`...")
            execOperations.exec {
                workingDir = dir
                commandLine(npmCmd, "ci")
            }
        }

        logger.lifecycle("Building standalone nav-web bundle for Android assets...")
        execOperations.exec {
            workingDir = dir
            commandLine(npmCmd, "run", "build")
        }
    }
}

/**
 * Copies the production `nav-web/dist/` app (excluding bulky standalone offline demo tiles)
 * into a generated Android assets root under `nav/` so [com.carclock.auto.nav.CarNavAssets]
 * serves it at `https://nav.carclock.local/`.
 */
abstract class SyncNavWebAssetsTask : DefaultTask() {
    @get:Inject
    abstract val fs: FileSystemOperations

    @get:InputDirectory
    @get:PathSensitive(PathSensitivity.RELATIVE)
    abstract val distDir: DirectoryProperty

    @get:OutputDirectory
    abstract val outputAssetsDir: DirectoryProperty

    @TaskAction
    fun syncAssets() {
        val src = distDir.get().asFile
        val destRoot = outputAssetsDir.get().asFile
        val destNav = File(destRoot, "nav")
        fs.sync {
            from(src) {
                include("index.html")
                include("assets/**")
            }
            into(destNav)
        }
    }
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

val navWebProjectDir = rootProject.layout.projectDirectory.dir("nav-web")
val skipNavWebBuildProp = providers.gradleProperty("skipNavWebBuild").map { it.equals("true", ignoreCase = true) }.orElse(false)

val buildNavWebTask = tasks.register<BuildNavWebTask>("buildNavWeb") {
    group = "navigation"
    description = "Builds the standalone Drive3D web app (nav-web/) into nav-web/dist/."
    navWebDir.set(navWebProjectDir)
    srcDir.set(navWebProjectDir.dir("src"))
    indexHtml.set(navWebProjectDir.file("index.html"))
    packageJson.set(navWebProjectDir.file("package.json"))
    packageLockJson.set(navWebProjectDir.file("package-lock.json"))
    viteConfig.set(navWebProjectDir.file("vite.config.js"))
    skipBuild.set(skipNavWebBuildProp)
    distDir.set(navWebProjectDir.dir("dist"))
}

android {
    namespace = "com.carclock.auto"
    compileSdk = 36

    defaultConfig {
        applicationId = "com.carclock.auto"
        minSdk = 26
        targetSdk = 36
        versionCode = 65
        versionName = "0.46.0"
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
        unitTests.isIncludeAndroidResources = true
        unitTests.all { test ->
            System.getProperty("cielo.maps.dir")?.let { dir -> test.systemProperty("cielo.maps.dir", dir) }
            System.getProperty("cielo.screenshots.dir")?.let { dir -> test.systemProperty("cielo.screenshots.dir", dir) }
            System.getProperty("robolectric.dependency.repo.url")?.let { url ->
                test.systemProperty("robolectric.dependency.repo.url", url)
            }
        }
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

androidComponents {
    onVariants { variant ->
        val capName = variant.name.replaceFirstChar { it.uppercaseChar() }
        val syncTask = tasks.register<SyncNavWebAssetsTask>("sync${capName}NavWebAssets") {
            group = "navigation"
            description = "Bundles nav-web/dist/ into generated ${variant.name} Android assets under nav/."
            distDir.set(buildNavWebTask.flatMap { it.distDir })
        }
        variant.sources.assets?.addGeneratedSourceDirectory(
            syncTask,
            SyncNavWebAssetsTask::outputAssetsDir,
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
    implementation("androidx.browser:browser:1.5.0")
    implementation("com.github.MuntashirAkon:libadb-android:3.1.1")
    implementation("org.conscrypt:conscrypt-android:2.5.3")
    implementation(files("libs/spotify-app-remote-release-0.8.0.aar"))
    testImplementation(libs.junit)
    testImplementation(project(":headunit"))
    testImplementation("org.robolectric:robolectric:4.16.1")
    testImplementation(platform(libs.androidx.compose.bom))
    testImplementation("androidx.compose.ui:ui-test-junit4")
    debugImplementation(libs.androidx.compose.ui.tooling)
    debugImplementation("androidx.compose.ui:ui-test-manifest")
}

// Keep conscrypt-android in Android APKs, but exclude it from JVM unit-test classpaths so
// Robolectric resolves its own desktop `conscrypt-openjdk-uber` provider instead of Android JNI.
configurations.matching { it.name.contains("UnitTest") }.configureEach {
    exclude(group = "org.conscrypt", module = "conscrypt-android")
}
