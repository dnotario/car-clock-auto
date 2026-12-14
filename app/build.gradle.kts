plugins {
    alias(libs.plugins.android.application)
    alias(libs.plugins.kotlin.compose)
}

android {
    namespace = "com.carclock.auto"
    compileSdk = 36

    defaultConfig {
        applicationId = "com.carclock.auto"
        minSdk = 26
        targetSdk = 36
        versionCode = 10
        versionName = "0.10.0"
        ndk {
            abiFilters += listOf("arm64-v8a")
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
            signingConfig = signingConfigs.getByName("debug")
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
    implementation("com.google.ai.edge.litertlm:litertlm-android:0.20.1") {
        exclude(group = "com.google.code.gson", module = "gson")
        exclude(group = "org.jetbrains.kotlin", module = "kotlin-reflect")
        exclude(group = "com.google.guava", module = "guava")
        exclude(group = "org.jetbrains.kotlinx", module = "kotlinx-coroutines-guava")
        exclude(group = "com.google.android.play", module = "ai-delivery")
    }
    implementation("com.google.code.gson:gson:2.11.0") {
        exclude(group = "com.google.errorprone", module = "error_prone_annotations")
    }
    implementation("org.jetbrains.kotlin:kotlin-reflect:2.4.21")
    testImplementation(libs.junit)
    testImplementation(project(":headunit"))
    debugImplementation(libs.androidx.compose.ui.tooling)
}
