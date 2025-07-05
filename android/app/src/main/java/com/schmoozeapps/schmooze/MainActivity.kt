package com.schmoozeapps.schmooze

import android.content.Intent
import android.content.res.Configuration
import android.os.Build
import android.os.Bundle
import android.util.Log
import android.view.View
import com.facebook.react.ReactActivity
import com.facebook.react.ReactActivityDelegate
import com.facebook.react.ReactInstanceEventListener
import com.facebook.react.ReactRootView
import com.facebook.react.bridge.ReactContext
import com.facebook.react.bridge.UiThreadUtil
import com.facebook.react.defaults.DefaultNewArchitectureEntryPoint.fabricEnabled
import com.facebook.react.defaults.DefaultReactActivityDelegate
import com.google.firebase.messaging.FirebaseMessaging
import com.webengage.sdk.android.WebEngage
import expo.modules.ReactActivityDelegateWrapper


class MainActivity : ReactActivity() {
  
  companion object {
    private var isSplashShown = false
  }
  
  private var pendingConfigurationChange: Configuration? = null
  
  private fun notifyReactReady() {
    // Directly notify the splash activity that React is ready
    try {
      // Try to find splash instance and call onReactReady
      val splashField = SplashActivity::class.java.getDeclaredField("splashInstance")
      splashField.isAccessible = true
      val splashInstance = splashField.get(null) as? SplashActivity
      splashInstance?.onReactReady()
    } catch (e: Exception) {
      // Fallback: dismiss splash directly if instance communication fails
      SplashActivity.dismissSplash()
    }
    
    // Handle any pending configuration changes now that React is ready
    pendingConfigurationChange?.let { config ->
      try {
        super.onConfigurationChanged(config)
        pendingConfigurationChange = null
      } catch (e: Exception) {
        Log.w("MainActivity", "Error applying pending configuration change: ${e.message}")
      }
    }
  }
  
  override fun onCreate(savedInstanceState: Bundle?) {
//    setTheme(R.style.SplashTheme);
    overridePendingTransition(0, 0);
    super.onCreate(null)
    
    // Launch splash overlay only on cold start
    if (!isSplashShown) {
      isSplashShown = true
      val splashIntent = Intent(this, SplashActivity::class.java)
      splashIntent.addFlags(Intent.FLAG_ACTIVITY_NO_ANIMATION)
      startActivity(splashIntent)
    }
    
    try {
      FirebaseMessaging.getInstance().token.addOnCompleteListener { task ->
        try {
          val token: String? = task.result
          Log.d("firebase--token", token.toString())
          WebEngage.get().setRegistrationID(token)
        } catch (e: Exception) {
          e.printStackTrace()
        }
      }
    } catch (e: Exception) {
      // handle exception
    }
  }

  /**
   * Returns the name of the main component registered from JavaScript. This is used to schedule
   * rendering of the component.
   */
  override fun getMainComponentName(): String = "main"
  override fun onNewIntent(intent: Intent) {
    super.onNewIntent(intent)
    setIntent(intent)
  }

  /**
   * Returns the instance of the [ReactActivityDelegate]. We use [DefaultReactActivityDelegate]
   * which allows you to enable New Architecture with a single boolean flags [fabricEnabled]
   */
  override fun createReactActivityDelegate(): ReactActivityDelegate {
    Log.d("MainActivity", fabricEnabled.toString())
    Log.d("MainActivity", BuildConfig.IS_NEW_ARCHITECTURE_ENABLED.toString())
    return ReactActivityDelegateWrapper(
      this,
      BuildConfig.IS_NEW_ARCHITECTURE_ENABLED,
      object : DefaultReactActivityDelegate(
        this,
        mainComponentName,
        fabricEnabled
      ) {
        override fun onCreate(savedInstanceState: Bundle?) {
          super.onCreate(savedInstanceState)

          // ✅ Your custom logic here
          Log.d("Delegate", "ReactActivityDelegate has been created")
        }

        override fun loadApp(appKey: String?) {
          super.loadApp(appKey)
          notifyReactReady()
          // ✅ Code that depends on React instance being loaded
          Log.d("Delegate", "React app loaded")
        }
        override fun createRootView(): ReactRootView? {
          val rootView = super.createRootView()
          if (rootView != null) {
            if (fabricEnabled) {
              rootView.addOnAttachStateChangeListener(object : View.OnAttachStateChangeListener {
                override fun onViewAttachedToWindow(v: View) {
                  UiThreadUtil.runOnUiThread {
                    window.setBackgroundDrawable(null)
                    // Notify splash that React is ready
                    notifyReactReady()
                  }
                }
                override fun onViewDetachedFromWindow(v: View) {}
              })
            } else {
              // For Bridge architecture
              val reactInstanceManager = reactInstanceManager
              reactInstanceManager?.addReactInstanceEventListener(object : ReactInstanceEventListener {
                override fun onReactContextInitialized(context: ReactContext) {
                  UiThreadUtil.runOnUiThread {
                    window.setBackgroundDrawable(null)
                    // Notify splash that React is ready
                    notifyReactReady()
                  }
                  reactInstanceManager.removeReactInstanceEventListener(this)
                }
              })
            }
          }
          return rootView
        }
      }
    )
  }

  /**
   * Override onConfigurationChanged to handle configuration changes safely
   * when React Native might not be fully initialized yet.
   */
  override fun onConfigurationChanged(newConfig: Configuration) {
      try {
          // Check if React Native is ready
          val isReactReady = reactDelegate != null && reactInstanceManager != null
          
          if (isReactReady) {
              // React Native is ready, handle configuration change normally
              super.onConfigurationChanged(newConfig)
          } else {
              // React Native isn't ready yet, store the configuration change for later
              Log.d("MainActivity", "Deferring configuration change until React Native is ready")
              pendingConfigurationChange = newConfig
          }
      } catch (e: Exception) {
          // Log the error but don't crash - React Native will handle configuration 
          // changes properly once it's initialized
          Log.w("MainActivity", "Error handling configuration change: ${e.message}")
          // Still store the configuration change for later processing
          pendingConfigurationChange = newConfig
      }
  }

  /**
    * Align the back button behavior with Android S
    * where moving root activities to background instead of finishing activities.
    * @see <a href="https://developer.android.com/reference/android/app/Activity#onBackPressed()">onBackPressed</a>
    */
  override fun invokeDefaultOnBackPressed() {
      if (Build.VERSION.SDK_INT <= Build.VERSION_CODES.R) {
          if (!moveTaskToBack(false)) {
              // For non-root activities, use the default implementation to finish them.
              super.invokeDefaultOnBackPressed()
          }
          return
      }

      // Use the default back button implementation on Android S
      // because it's doing more than [Activity.moveTaskToBack] in fact.
      super.invokeDefaultOnBackPressed()
  }
}

