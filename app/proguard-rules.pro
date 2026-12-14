# Keep protobuf-javalite generated message fields accessed reflectively by MessageSchema.
-keepclassmembers class * extends com.google.protobuf.GeneratedMessageLite {
    <fields>;
}
-keep class aap_protobuf.** { *; }

# Keep LiteRT-LM JNI bindings and Gson payload classes used by on-device Gemma inference.
-keep class com.google.ai.edge.litertlm.** { *; }
-keep class com.google.gson.** { *; }
-dontwarn com.google.common.**
-dontwarn kotlinx.coroutines.guava.**
-dontwarn com.google.android.play.core.aipacks.**
-dontwarn com.google.android.gms.tasks.**
-dontwarn com.google.errorprone.annotations.**

# Keep source file and line numbers for readable crash stack traces.
-keepattributes SourceFile,LineNumberTable
