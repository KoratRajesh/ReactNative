package com.schmoozeapps.schmooze

import android.util.Log
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.facebook.react.module.annotations.ReactModule
import java.io.File
import java.io.FileWriter
import java.io.IOException

@ReactModule(name = LottieStorageModule.NAME)
class LottieStorageModule(reactContext: ReactApplicationContext) : ReactContextBaseJavaModule(reactContext) {

    companion object {
        const val NAME = "LottieStorageModule"
        private const val TAG = "LottieStorageModule"
        private const val LOTTIE_FILE_NAME = "saved_lottie_splash.json"
        
        /**
         * Get the path to the saved Lottie file (for native use)
         * This is a static method that can be called from SplashActivity
         */
        fun getSavedLottiePath(context: android.content.Context): String? {
            val file = File(context.filesDir, LOTTIE_FILE_NAME)
            return if (file.exists() && file.length() > 0) {
                file.absolutePath
            } else {
                null
            }
        }
        
        fun hasSavedLottie(context: android.content.Context): Boolean {
            val file = File(context.filesDir, LOTTIE_FILE_NAME)
            return file.exists() && file.length() > 0
        }
    }

    override fun getName(): String {
        return NAME
    }

    /**
     * Get the file path where the Lottie JSON will be saved
     */
    private fun getLottieFilePath(): File {
        val filesDir = reactApplicationContext.filesDir
        return File(filesDir, LOTTIE_FILE_NAME)
    }

    /**
     * Save Lottie JSON string to local storage
     * @param lottieJson The JSON string of the Lottie animation
     * @param promise Promise to resolve/reject
     */
    @ReactMethod
    fun saveLottie(lottieJson: String, promise: Promise) {
        try {
            val file = getLottieFilePath()
            
            // Create parent directories if they don't exist
            file.parentFile?.mkdirs()
            
            // Write the JSON to file
            FileWriter(file).use { writer ->
                writer.write(lottieJson)
            }
            
            Log.d(TAG, "Lottie JSON saved successfully to: ${file.absolutePath}")
            promise.resolve(file.absolutePath)
        } catch (e: IOException) {
            Log.e(TAG, "Error saving Lottie JSON", e)
            promise.reject("SAVE_ERROR", "Failed to save Lottie JSON: ${e.message}", e)
        } catch (e: Exception) {
            Log.e(TAG, "Unexpected error saving Lottie JSON", e)
            promise.reject("SAVE_ERROR", "Unexpected error: ${e.message}", e)
        }
    }

    /**
     * Check if a saved Lottie file exists
     * @param promise Promise to resolve with boolean
     */
    @ReactMethod
    fun hasSavedLottie(promise: Promise) {
        try {
            val file = getLottieFilePath()
            val exists = file.exists() && file.length() > 0
            promise.resolve(exists)
        } catch (e: Exception) {
            Log.e(TAG, "Error checking for saved Lottie", e)
            promise.reject("CHECK_ERROR", "Failed to check for saved Lottie: ${e.message}", e)
        }
    }
}

