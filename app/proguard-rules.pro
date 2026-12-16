# Keep protobuf-javalite generated message fields accessed reflectively by MessageSchema.
-keepclassmembers class * extends com.google.protobuf.GeneratedMessageLite {
    <fields>;
}
-keep class aap_protobuf.** { *; }

# Keep Spotify App Remote SDK classes, interfaces, constructors, and Gson generic signatures.
# Under R8 Full Mode, keeping only the class name strips ReleaseSpotifyLocator's reflective
# no-arg constructor and PackageProvider interface, making isSpotifyInstalled() return false.
-keepattributes Signature,InnerClasses,EnclosingMethod,RuntimeVisibleAnnotations
-keep class com.google.gson.** { *; }
-keep class com.spotify.android.appremote.** { *; }
-keep class com.spotify.protocol.** { *; }
-dontwarn com.fasterxml.jackson.**
-dontwarn com.spotify.base.annotations.**
-dontwarn javax.annotation.**
-dontwarn com.google.errorprone.annotations.**

# Keep source file and line numbers for readable crash stack traces.
-keepattributes SourceFile,LineNumberTable

# Keep ShellAudioHelper invoked directly by `app_process` under UID 2000 (shell) for REMOTE_SUBMIX audio capture.
-keep class com.carclock.auto.audio.shell.ShellAudioHelper {
    public static void main(java.lang.String[]);
}
-keep class com.carclock.auto.audio.shell.ShellAudioHelper$** { *; }
-keep class com.carclock.auto.audio.shell.SubmixProtocol { *; }
-keep class com.carclock.auto.audio.shell.SubmixProtocol$** { *; }

# Keep Wireless Debugging ADB client, native BoringSSL SPAKE2 JNI bindings, and Conscrypt TLS 1.3 provider.
-keep class io.github.muntashirakon.adb.** { *; }
-keep class io.github.muntashirakon.crypto.spake2.** { *; }
-keep class org.conscrypt.** { *; }
-dontwarn org.conscrypt.**
-dontwarn org.bouncycastle.**
-dontwarn sun.security.**

