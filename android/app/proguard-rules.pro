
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
      -keep class com.nozbe.watermelondb.** { *; }


      -keep public class com.dylanvann.fastimage.* {*;}
      -keep public class com.dylanvann.fastimage.** {*;}
      -keep public class * implements com.bumptech.glide.module.GlideModule
      -keep public class * extends com.bumptech.glide.module.AppGlideModule
      -keep public enum com.bumptech.glide.load.ImageHeaderParser$** {
        **[] $VALUES;
        public *;
      }

      -keep class io.realm.react.**

# ObjectBox rules - Prevent minification of ObjectBox classes
-keep class io.objectbox.** { *; }
-keep class io.objectbox.query.** { *; }
-keep class io.objectbox.query.ObjectWithScore { *; }
-keep class * extends io.objectbox.Property
-keep class * extends io.objectbox.converter.PropertyConverter
-keep class * extends io.objectbox.EntityInfo
-keep class * extends io.objectbox.Box
-keep class * extends io.objectbox.BoxStore
-keep class * extends io.objectbox.Cursor
-keep class * extends io.objectbox.Transaction

# Keep ObjectBox generated classes (typically in MyObjectBox.java)
-keep class **$MyObjectBox { *; }
-keep class **$MyObjectBox$* { *; }

# Keep all classes that are used with ObjectBox annotations
-keep @io.objectbox.annotation.Entity class * { *; }
-keep class * {
    @io.objectbox.annotation.Id <fields>;
    @io.objectbox.annotation.Index <fields>;
    @io.objectbox.annotation.Unique <fields>;
    @io.objectbox.annotation.NameInDb <fields>;
    @io.objectbox.annotation.Relation <fields>;
    @io.objectbox.annotation.Backlink <fields>;
    @io.objectbox.annotation.Convert <fields>;
    @io.objectbox.annotation.Transient <fields>;
}

# Keep constructors for ObjectBox entities
-keepclassmembers class ** {
    <init>();
    <init>(...);
}

# Keep your custom ObjectBox entity classes
-keep class com.schmoozeapps.schmooze.ImageEmbeddingsObjectBox { *; }
-keep class **ImageEmbeddingsObjectBox { *; }
-keep class **ImageEmbeddingsObjectBox_ { *; }
-keep class com.schmoozeapps.schmooze.ImageEmbeddingsObjectBox_ { *; }

# Keep ObjectBox generated MyObjectBox classes and their dependencies
-keep class com.schmoozeapps.schmooze.MyObjectBox { *; }
-keep class **MyObjectBox { *; }

# Keep native methods used by ObjectBox
-keepclasseswithmembernames class * {
    native <methods>;
}

# Keep ObjectBox JNI methods
-keepclassmembers class ** {
    public static void __setup*();
}

# Additional safety for ObjectBox reflection
-keepattributes Signature
-keepattributes *Annotation*
-keepattributes InnerClasses
-keepattributes EnclosingMethod

# R8 missing classes - suppress warnings for optional dependencies
-dontwarn javax.xml.stream.Location
-dontwarn javax.xml.stream.XMLEventFactory
-dontwarn javax.xml.stream.XMLStreamReader
-dontwarn javax.xml.stream.XMLStreamWriter
-dontwarn javax.xml.stream.events.Attribute
-dontwarn javax.xml.stream.events.Namespace
-dontwarn org.jaxen.BaseXPath
-dontwarn org.jaxen.DefaultNavigator
-dontwarn org.jaxen.JaxenException
-dontwarn org.jaxen.NamespaceContext
-dontwarn org.jaxen.Navigator
-dontwarn org.jaxen.VariableContext
-dontwarn org.jaxen.XPath
-dontwarn org.osgi.annotation.bundle.Export
-keep class org.tensorflow.lite.gpu.** { *; }
-keep class org.tensorflow.lite.gpu.GpuDelegate { *; }
-keep class org.tensorflow.lite.gpu.GpuDelegate$Options { *; }
-keep class org.tensorflow.lite.gpu.CompatibilityList { *; }
-keep class org.tensorflow.lite.gpu.GpuDelegateFactory$Options { *; }
-keep class org.tensorflow.lite.gpu.GpuDelegateFactory$Options$GpuBackend { *; }

-keep class org.tensorflow.lite.gpu.GpuDelegate { *; }
-keep class org.tensorflow.lite.gpu.GpuDelegateFactory { *; }
-keep class org.tensorflow.lite.gpu.GpuDelegateFactory$Options { *; }
-keep class org.tensorflow.lite.gpu.GpuDelegateFactory$Options$GpuBackend { *; }
-keep class org.tensorflow.lite.gpu.CompatibilityList { *; }