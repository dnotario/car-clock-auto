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
-keep class com.spotify.sdk.android.auth.** { *; }
-dontwarn com.fasterxml.jackson.**
-dontwarn com.spotify.base.annotations.**
-dontwarn javax.annotation.**
-dontwarn com.google.errorprone.annotations.**

# Keep source file and line numbers for readable crash stack traces.
-keepattributes SourceFile,LineNumberTable
