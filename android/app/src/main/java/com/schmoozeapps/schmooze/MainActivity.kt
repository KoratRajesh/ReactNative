package com.schmoozeapps.schmooze

import android.os.Build
import android.os.Bundle

import com.facebook.react.ReactActivity
import com.facebook.react.ReactActivityDelegate
import com.facebook.react.defaults.DefaultNewArchitectureEntryPoint.fabricEnabled
import com.facebook.react.defaults.DefaultReactActivityDelegate
import com.webengage.sdk.android.WebEngage;
import expo.modules.ReactActivityDelegateWrapper
import android.os.Looper
import android.util.Log
import com.google.firebase.messaging.FirebaseMessaging

class MainActivity : ReactActivity() {
  override fun onCreate(savedInstanceState: Bundle?) {

    super.onCreate(null)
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
      } catch (e:Exception) {
          // handle exception
      }
      android.os.Handler(Looper.getMainLooper()).postDelayed({
          window.setBackgroundDrawable(null)
      }, 5000)
  }

  /**
   * Returns the name of the main component registered from JavaScript. This is used to schedule
   * rendering of the component.
   */
  override fun getMainComponentName(): String = "main"

  /**
   * Returns the instance of the [ReactActivityDelegate]. We use [DefaultReactActivityDelegate]
   * which allows you to enable New Architecture with a single boolean flags [fabricEnabled]
   */
  override fun createReactActivityDelegate(): ReactActivityDelegate {
    return ReactActivityDelegateWrapper(
          this,
          BuildConfig.IS_NEW_ARCHITECTURE_ENABLED,
          object : DefaultReactActivityDelegate(
              this,
              mainComponentName,
              fabricEnabled
          ){})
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

