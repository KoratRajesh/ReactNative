package com.schmoozeapps.schmooze

import android.content.Intent
import android.content.res.Configuration
import android.os.Build
import android.os.Bundle
import android.util.Log
import android.view.KeyEvent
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
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
        val lp = window.attributes
        lp.preferredRefreshRate = 60f
        window.attributes = lp
    }
    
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

  override fun onResume() {
    try {
      super.onResume()
    } catch (e: NullPointerException) {
      // mReactDelegate not yet set by ReactActivityDelegateWrapper reflection —
      // can happen when the activity is resumed before the bridge initializes.
    }
  }

  override fun onNewIntent(intent: Intent) {
    // ReactDelegate may not be initialized when Android restores the activity
    // from a killed state and immediately delivers a pending Intent (e.g. a
    // push notification tap). super.onNewIntent calls mDelegate.onNewIntent,
    // and R8 on release builds can strip the null-guard inside RN internals.
    // Same pattern already applied to onConfigurationChanged above.
    try {
      super.onNewIntent(intent)
    } catch (e: NullPointerException) {
      // Delegate not yet ready — intent routing will resume on next lifecycle event
    }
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
   *
   * On release builds, R8 can eliminate the null check on mReactHost inside
   * ReactHostDelegate.onHostConfigurationChanged, causing a NPE when AppCompat
   * triggers this from onStart before the host is ready. The try-catch is a
   * safety net alongside the ProGuard keep rules in proguard-rules.pro.
   */
  override fun onConfigurationChanged(newConfig: Configuration) {
    try {
      super.onConfigurationChanged(newConfig)
    } catch (e: NullPointerException) {
      // ReactHost not yet initialized during startup — safe to ignore,
      // React Native will re-apply configuration on its next lifecycle event.
    }
    val intent = Intent("onConfigurationChanged")
    intent.putExtra("newConfig", newConfig)
    this.sendBroadcast(intent)
  }

  /**
   * Guard against NPE when window focus changes before the React host is ready.
   * Mirrors the same defensive pattern used in onConfigurationChanged above.
   */
  override fun onWindowFocusChanged(hasFocus: Boolean) {
    try {
      super.onWindowFocusChanged(hasFocus)
    } catch (e: NullPointerException) {
      // ReactHost not yet initialized — safe to ignore.
    }
  }

  /**
   * Guard against key events delivered before Expo's ReactActivityDelegateWrapper
   * has initialized ReactActivityDelegate.mReactDelegate.
   */
  override fun onKeyDown(keyCode: Int, event: KeyEvent): Boolean {
    return try {
      super.onKeyDown(keyCode, event)
    } catch (e: NullPointerException) {
      false
    }
  }

  override fun onKeyUp(keyCode: Int, event: KeyEvent): Boolean {
    return try {
      super.onKeyUp(keyCode, event)
    } catch (e: NullPointerException) {
      false
    }
  }

  override fun onKeyLongPress(keyCode: Int, event: KeyEvent): Boolean {
    return try {
      super.onKeyLongPress(keyCode, event)
    } catch (e: NullPointerException) {
      false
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
