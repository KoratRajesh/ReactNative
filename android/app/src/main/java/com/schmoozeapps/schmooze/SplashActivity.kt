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
        val savedPath = LottieStorageModule.getSavedLottiePath(this)
        if (savedPath != null && File(savedPath).exists()) {
            loadDynamicAnimation(lottieAnimationView, savedPath)
        } else {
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

    private fun loadDynamicAnimation(view: LottieAnimationView, path: String) {
        val file = File(path)
        if (!file.exists()) {
            loadDefaultAnimation(view)
            return
        }
        try {
            val jsonString = file.inputStream().bufferedReader().use { it.readText() }
            LottieCompositionFactory.fromJsonString(jsonString, "dynamic_lottie")
                .addListener { composition ->
                    view.setComposition(composition)
                    view.repeatCount = 0
                    view.playAnimation()
                }
                .addFailureListener { e ->
                    Log.e("SplashActivity", "Failed to parse dynamic Lottie", e)
                    loadDefaultAnimation(view)
                }
        } catch (e: Exception) {
            Log.e("SplashActivity", "Error reading dynamic Lottie", e)
            loadDefaultAnimation(view)
        }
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
        findViewById<LottieAnimationView?>(R.id.lottie_splash)?.cancelAnimation()
        super.onDestroy()
        timeoutHandler.removeCallbacksAndMessages(null)
        splashInstance = null
    }
} 