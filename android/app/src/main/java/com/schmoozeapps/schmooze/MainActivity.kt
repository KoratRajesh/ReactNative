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
    try {
      // Set the intent first to ensure it's available
      setIntent(intent)
      
      // Only call super.onNewIntent if the activity is in a valid state
      // This prevents null pointer exceptions when the delegate is not ready
      if (!isFinishing && !isDestroyed) {
        super.onNewIntent(intent)
      } else {
        Log.w("MainActivity", "Activity is finishing/destroyed, skipping onNewIntent")
      }
    } catch (e: Exception) {
      // Log the exception and handle gracefully
      Log.e("MainActivity", "Error in onNewIntent: ${e.message}", e)
      
      // Attempt to handle the intent in a safe way
      try {
        setIntent(intent)
      } catch (innerE: Exception) {
        Log.e("MainActivity", "Failed to set intent: ${innerE.message}", innerE)
      }
    }
  }

  /**
   * Returns the instance of the [ReactActivityDelegate]. We use [DefaultReactActivityDelegate]
   * which allows you to enable New Architecture with a single boolean flags [fabricEnabled]
   */
  override fun createReactActivityDelegate(): ReactActivityDelegate {
    return try {
      Log.d("MainActivity", "Creating ReactActivityDelegate - fabricEnabled: $fabricEnabled")
      Log.d("MainActivity", "IS_NEW_ARCHITECTURE_ENABLED: ${BuildConfig.IS_NEW_ARCHITECTURE_ENABLED}")
      
      ReactActivityDelegateWrapper(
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
    } catch (e: Exception) {
      Log.e("MainActivity", "Failed to create ReactActivityDelegate: ${e.message}", e)
      // Fallback: create a basic ReactActivityDelegate
      DefaultReactActivityDelegate(this, mainComponentName, fabricEnabled)
    }
  }

  override fun onResume() {
    try {
      super.onResume()
    } catch (e: Exception) {
      Log.e("MainActivity", "Error in onResume: ${e.message}", e)
    }
  }

  /**
   * Override onConfigurationChanged to handle configuration changes safely
   * when React Native might not be fully initialized yet.
   */
  override fun onConfigurationChanged(newConfig: Configuration) {
    super.onConfigurationChanged(newConfig)
    val intent = Intent("onConfigurationChanged")
    intent.putExtra("newConfig", newConfig)
    this.sendBroadcast(intent)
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

