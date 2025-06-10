package com.schmoozeapps.schmooze

import android.content.Intent
import android.graphics.Color
import android.os.Build
import android.os.Bundle
import android.util.Log
import android.view.Gravity
import android.view.View
import android.view.ViewGroup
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
import android.widget.FrameLayout
import android.widget.ProgressBar


class MainActivity : ReactActivity() {
  override fun onCreate(savedInstanceState: Bundle?) {
    overridePendingTransition(0, 0);
    super.onCreate(null)
    val frameLayout = FrameLayout(this)
    frameLayout.layoutParams = ViewGroup.LayoutParams(
      ViewGroup.LayoutParams.MATCH_PARENT,
      ViewGroup.LayoutParams.MATCH_PARENT
    )

    val backgroundView = View(this)
    backgroundView.layoutParams = FrameLayout.LayoutParams(
      FrameLayout.LayoutParams.MATCH_PARENT,
      FrameLayout.LayoutParams.MATCH_PARENT
    )
    backgroundView.setBackgroundColor(Color.WHITE) // White background
    frameLayout.addView(backgroundView)


    val progressBar = ProgressBar(this)
    val sizeInDp = 36
    val sizeInPixels = (sizeInDp * resources.displayMetrics.density).toInt()
    val progressBarParams = FrameLayout.LayoutParams(sizeInPixels, sizeInPixels)
    progressBarParams.gravity = Gravity.CENTER
    progressBar.layoutParams = progressBarParams
    frameLayout.addView(progressBar)

    setContentView(frameLayout)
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
        override fun createRootView(): ReactRootView? {
          val rootView = super.createRootView()
          if (rootView != null) {
            if (fabricEnabled) {
              rootView.addOnAttachStateChangeListener(object : View.OnAttachStateChangeListener {
                override fun onViewAttachedToWindow(v: View) {
                  UiThreadUtil.runOnUiThread {
                    window.setBackgroundDrawable(null)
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

