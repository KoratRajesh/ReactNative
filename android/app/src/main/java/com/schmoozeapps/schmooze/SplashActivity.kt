package com.schmoozeapps.schmooze

import android.content.Intent
import android.os.Bundle
import android.widget.ImageView
import androidx.appcompat.app.AppCompatActivity
import com.airbnb.lottie.LottieAnimationView
import com.airbnb.lottie.LottieDrawable

class SplashActivity : AppCompatActivity() {
    
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_splash)
        
        val lottieAnimationView: LottieAnimationView = findViewById(R.id.lottie_splash)
        
        // Load the Lottie animation from assets
        lottieAnimationView.setAnimation("lottieSplashScreen.json")
        lottieAnimationView.repeatCount = 0 // Play once
        lottieAnimationView.playAnimation()
        
        // Listen for animation completion
        lottieAnimationView.addAnimatorListener(object : android.animation.Animator.AnimatorListener {
            override fun onAnimationStart(animation: android.animation.Animator) {}
            
            override fun onAnimationEnd(animation: android.animation.Animator) {
                // Start the main activity when animation finishes
                startActivity(Intent(this@SplashActivity, MainActivity::class.java))
                finish()
            }
            
            override fun onAnimationCancel(animation: android.animation.Animator) {
                // Fallback to main activity
                startActivity(Intent(this@SplashActivity, MainActivity::class.java))
                finish()
            }
            
            override fun onAnimationRepeat(animation: android.animation.Animator) {}
        })
    }
} 