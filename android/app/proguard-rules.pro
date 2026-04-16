
      # Add project specific ProGuard rules here.
# By default, the flags in this file are appended to flags specified
# in /usr/local/Cellar/android-sdk/24.3.3/tools/proguard/proguard-android.txt
# You can edit the include path and order by changing the proguardFiles
# directive in build.gradle.
#
# For more details, see
#   http://developer.android.com/guide/developing/tools/proguard.html

# react-native-reanimated
-keep class com.swmansion.reanimated.** { *; }
-keep class com.facebook.react.turbomodule.** { *; }

# React Native new architecture host/delegate classes.
# R8 eliminates the null check on mReactHost in onHostConfigurationChanged when these
# are not explicitly kept, causing a NullPointerException on release builds during
# app startup when AppCompat triggers onConfigurationChanged from onStart.
-keep class com.facebook.react.ReactHost { *; }
-keep interface com.facebook.react.ReactHost { *; }
-keepclassmembers class * extends com.facebook.react.ReactActivityDelegate {
    void onHostConfigurationChanged(...);
}
-keepclassmembers class com.facebook.react.ReactActivity {
    void onConfigurationChanged(android.content.res.Configuration);
}

# Add any project specific keep options here:

# @generated begin expo-build-properties - expo prebuild (DO NOT MODIFY)

            # Original Proguard rules
            -keep public class com.dylanvann.fastimage.* {*;}
            -keep public class com.dylanvann.fastimage.** {*;}
            -keep public class * extends com.bumptech.glide.module.AppGlideModule
            -keep public class * implements com.bumptech.glide.module.GlideModule
            -keep class * extends com.bumptech.glide.module.AppGlideModule {
            <init>(...);
            }
            -keep public enum com.bumptech.glide.load.ImageHeaderParser$** {
              **[] $VALUES;
              public *;
            }
          
# @generated end expo-build-properties
-keep public class com.dylanvann.fastimage.* {*;}
      -keep public class com.dylanvann.fastimage.** {*;}
      -keep public class * implements com.bumptech.glide.module.GlideModule
      -keep public class * extends com.bumptech.glide.module.AppGlideModule
      -keep public enum com.bumptech.glide.load.ImageHeaderParser$** {
        **[] $VALUES;
        public *;
      }

      -keep class io.realm.react.**

# ObjectBox
-keepclassmembers class io.objectbox.** { *; }
-keep class io.objectbox.** { *; }
-keep interface io.objectbox.** { *; }
-dontwarn io.objectbox.**
-keepclassmembers public class **_ {
    public static volatile io.objectbox.EntityInfo ENTITY_INFO;
}
-keep public class MyObjectBox { *; }
-keep class io.objectbox.android.AndroidObjectBrowser { *; }