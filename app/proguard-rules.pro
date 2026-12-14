# Keep protobuf-javalite generated message fields accessed reflectively by MessageSchema.
-keepclassmembers class * extends com.google.protobuf.GeneratedMessageLite {
    <fields>;
}
-keep class aap_protobuf.** { *; }

# Keep Spotify App Remote SDK types serialized via Gson and service locators.
-keep class com.google.gson.** { *; }
-keep class com.spotify.protocol.types.** { *; }
-keep class com.spotify.android.appremote.internal.DebugSpotifyLocator
-keep class com.spotify.android.appremote.internal.ReleaseSpotifyLocator
-keep class com.spotify.android.appremote.api.ConnectionParams$Builder
-dontwarn com.fasterxml.jackson.**
-dontwarn com.spotify.base.annotations.**
-dontwarn javax.annotation.**
-dontwarn com.google.errorprone.annotations.**

# Keep source file and line numbers for readable crash stack traces.
-keepattributes SourceFile,LineNumberTable
