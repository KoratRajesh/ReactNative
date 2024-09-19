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
-keepattributes *Annotation*
-keepclassmembers class ** {
  @org.greenrobot.eventbus.Subscribe <methods>;
}
-keep enum org.greenrobot.eventbus.ThreadMode { *; }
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

-dontwarn kotlinx.parcelize.Parcelize
-keep class io.realm.react.**

# EXPO 51 changes, remove the following two rules if downgrading to 50
-keep class okhttp3.internal.publicsuffix.PublicSuffixDatabase
-keepnames class okhttp3.internal.publicsuffix.PublicSuffixDatabase