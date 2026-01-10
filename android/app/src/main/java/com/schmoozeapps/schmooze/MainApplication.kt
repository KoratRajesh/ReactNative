package com.schmoozeapps.schmooze

import android.app.Application
import android.content.res.Configuration
import com.facebook.react.PackageList
import com.facebook.react.ReactApplication
import com.facebook.react.ReactHost
import com.facebook.react.ReactNativeHost
import com.facebook.react.ReactPackage
import com.facebook.react.defaults.DefaultNewArchitectureEntryPoint
import com.facebook.react.defaults.DefaultReactNativeHost
import com.facebook.react.soloader.OpenSourceMergedSoMapping
import com.facebook.soloader.SoLoader
import com.google.firebase.messaging.FirebaseMessaging
import com.livekit.reactnative.LiveKitReactNative
import expo.modules.ApplicationLifecycleDispatcher
import expo.modules.ReactNativeHostWrapper
import com.webengage.WebengageBridge;
import com.webengage.sdk.android.WebEngage
import com.webengage.sdk.android.WebEngageActivityLifeCycleCallbacks
import com.webengage.sdk.android.WebEngageConfig
import io.embrace.android.embracesdk.Embrace

class MainApplication : Application(), ReactApplication {

    override val reactNativeHost: ReactNativeHost = ReactNativeHostWrapper(
        this,
        object : DefaultReactNativeHost(this) {
            override fun getPackages(): List<ReactPackage> {
                val packages = PackageList(this).packages
                // Packages that cannot be autolinked yet can be added manually here
                return packages
            }

            override fun getJSMainModuleName(): String = ".expo/.virtual-metro-entry"

            override fun getUseDeveloperSupport(): Boolean = BuildConfig.DEBUG

            override val isNewArchEnabled: Boolean = BuildConfig.IS_NEW_ARCHITECTURE_ENABLED

            override val isHermesEnabled: Boolean = BuildConfig.IS_HERMES_ENABLED
        }
    )

    override val reactHost: ReactHost
        get() = ReactNativeHostWrapper.createReactHost(applicationContext, reactNativeHost)

    override fun onCreate() {
        LiveKitReactNative.setup(this)
        super.onCreate()
//        Embrace.getInstance().start(this, false, Embrace.AppFramework.REACT_NATIVE) //this is deplricated
        try{
            Embrace.getInstance().start(this)
            WebengageBridge.getInstance();        // Add This
            // ... Webengage Initialization
            val webEngageConfig = WebEngageConfig.Builder()
                .setWebEngageKey("in~~99199205")
                .setPushSmallIcon(R.drawable.notification_icon)
                .setDebugMode(false) // only in development mode
                .build()
            registerActivityLifecycleCallbacks(
                WebEngageActivityLifeCycleCallbacks(
                    this,
                    webEngageConfig
                )
            )
        } catch (e: Exception) {
            // Log error but don't crash the app
            android.util.Log.e("MainApplication", "Failed to initialize Embrace", e)
        }
        SoLoader.init(this, OpenSourceMergedSoMapping)
        if (BuildConfig.IS_NEW_ARCHITECTURE_ENABLED) {
            // Load the native entry point for the new architecture
            DefaultNewArchitectureEntryPoint.load()
        }
        try {
            ApplicationLifecycleDispatcher.onApplicationCreate(this)
        } catch (e: IllegalStateException) {
            // DevLauncher may already be initialized by ReactNativeHostWrapper
            // This is safe to ignore
            if (e.message?.contains("DevelopmentClientController was initialized") != true) {
                throw e
            }
        }
    }

    override fun onConfigurationChanged(newConfig: Configuration) {
        super.onConfigurationChanged(newConfig)
        ApplicationLifecycleDispatcher.onConfigurationChanged(this, newConfig)
    }
}