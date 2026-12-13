# Keep protobuf-javalite generated message fields accessed reflectively by MessageSchema.
-keepclassmembers class * extends com.google.protobuf.GeneratedMessageLite {
    <fields>;
}
-keep class aap_protobuf.** { *; }

# Keep source file and line numbers for readable crash stack traces.
-keepattributes SourceFile,LineNumberTable
