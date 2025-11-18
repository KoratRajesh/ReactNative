package com.schmoozeapps.schmooze

import android.content.Intent
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.widget.ImageView
import androidx.appcompat.app.AppCompatActivity
import com.airbnb.lottie.LottieAnimationView
import com.airbnb.lottie.LottieDrawable
import com.airbnb.lottie.LottieCompositionFactory
import android.util.Log
import java.io.File

class SplashActivity : AppCompatActivity() {
    
    companion object {
        private var splashInstance: SplashActivity? = null
        private const val MAX_SPLASH_DURATION = 6000L // 10 seconds maximum
        
        fun dismissSplash() {
            splashInstance?.let { activity ->
                if (!activity.isFinishing) {
                    activity.finish()
                    activity.overridePendingTransition(0, 0)
                }
            }
        }
    }
    
    private var isAnimationComplete = false
    private var isReactReady = false
    private val timeoutHandler = Handler(Looper.getMainLooper())
    
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_splash)
        
        splashInstance = this
        
        // Safety timeout - remove splash after maximum duration
       timeoutHandler.postDelayed({
           if (!isFinishing) {
               finish()
               overridePendingTransition(0, 0)
           }
       }, MAX_SPLASH_DURATION)
        
        val lottieAnimationView: LottieAnimationView = findViewById(R.id.lottie_splash)
        
        // Check if there's a saved Lottie file, otherwise use default
        val savedLottiePath = LottieStorageModule.getSavedLottiePath(this)
        if (savedLottiePath != null) {
            try {
                // Load from saved file
                val file = File(savedLottiePath)
                val jsonString = file.readText(charset = Charsets.UTF_8)
                LottieCompositionFactory.fromJsonString(jsonString, "saved_lottie")
                    .addListener {
                        if (it != null) {
                            lottieAnimationView.setComposition(it)
                            lottieAnimationView.repeatCount = 0
                            lottieAnimationView.playAnimation()
                        } else {
                            // Fallback to default if saved file is invalid
                            loadDefaultAnimation(lottieAnimationView)
                        }
                    }
                    .addFailureListener { e ->
                        Log.e("SplashActivity", "Error loading saved Lottie file", e)
                        // Fallback to default on error
                        loadDefaultAnimation(lottieAnimationView)
                    }
            } catch (e: Exception) {
                Log.e("SplashActivity", "Error reading saved Lottie file", e)
                // Fallback to default on error
                loadDefaultAnimation(lottieAnimationView)
            }
        } else {
            // Load the default Lottie animation from assets
            loadDefaultAnimation(lottieAnimationView)
        }
        
        // Listen for animation completion
        lottieAnimationView.addAnimatorListener(object : android.animation.Animator.AnimatorListener {
            override fun onAnimationStart(animation: android.animation.Animator) {}
            
            override fun onAnimationEnd(animation: android.animation.Animator) {
                isAnimationComplete = true
                checkIfReadyToFinish()
            }
            
            override fun onAnimationCancel(animation: android.animation.Animator) {
                isAnimationComplete = true
                checkIfReadyToFinish()
            }
            
            override fun onAnimationRepeat(animation: android.animation.Animator) {}
        })
    }
    
    fun onReactReady() {
        isReactReady = true
        checkIfReadyToFinish()
    }
    
    private fun loadDefaultAnimation(lottieAnimationView: LottieAnimationView) {
        lottieAnimationView.setAnimation("lottieSplashScreen.json")
        lottieAnimationView.repeatCount = 0 // Play once
        lottieAnimationView.playAnimation()
    }
    
    private fun checkIfReadyToFinish() {
        if (isAnimationComplete && isReactReady) {
            timeoutHandler.removeCallbacksAndMessages(null)
            finish()
            overridePendingTransition(0, 0)
        }
    }
    
    override fun onDestroy() {
        super.onDestroy()
        timeoutHandler.removeCallbacksAndMessages(null)
        splashInstance = null
    }
} 