# React Native core
-keep class com.facebook.react.** { *; }
-keep class com.facebook.hermes.** { *; }
-keep class com.facebook.jni.** { *; }
-keepclassmembers class * {
    @com.facebook.react.uimanager.annotations.ReactProp *;
    @com.facebook.react.uimanager.annotations.ReactPropGroup *;
}

# Keep app BuildConfig / env fields used by react-native-config
-keep class **.BuildConfig { *; }

# Hermes
-keep class com.facebook.hermes.unicode.** { *; }

# Reanimated / Worklets
-keep class com.swmansion.reanimated.** { *; }
-keep class com.swmansion.worklets.** { *; }

# Gesture Handler / Screens / SVG / Safe Area
-keep class com.swmansion.gesturehandler.** { *; }
-keep class com.swmansion.rnscreens.** { *; }
-keep class com.horcrux.svg.** { *; }
-keep class com.th3rdwave.safeareacontext.** { *; }

# Firebase / Google Play Services
-keep class com.google.firebase.** { *; }
-keep class com.google.android.gms.** { *; }
-dontwarn com.google.firebase.**
-dontwarn com.google.android.gms.**

# Google Sign-In
-keep class com.reactnativegooglesignin.** { *; }

# Notifee
-keep class app.notifee.** { *; }

# WebView
-keep class com.reactnativecommunity.webview.** { *; }

# Image crop picker / Fresco
-keep class com.reactnative.ivpusic.imagepicker.** { *; }
-dontwarn com.facebook.imagepipeline.**

# OkHttp / Retrofit (used by many SDKs)
-dontwarn okhttp3.**
-dontwarn okio.**
-dontwarn javax.annotation.**
-dontwarn org.conscrypt.**

# Kotlin metadata
-keep class kotlin.Metadata { *; }
