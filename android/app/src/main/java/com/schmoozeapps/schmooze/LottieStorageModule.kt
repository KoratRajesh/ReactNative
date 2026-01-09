package com.schmoozeapps.schmooze

import android.content.Context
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
class LottieStorageModule(reactContext: ReactApplicationContext)
    : ReactContextBaseJavaModule(reactContext) {

    companion object {
        const val NAME = "LottieStorageModule"
        private const val TAG = "LottieStorageModule"
        private const val LOTTIE_FILE_NAME = "saved_lottie_splash.json"

        fun getSavedLottiePath(context: Context): String? {
            val file = File(context.filesDir, LOTTIE_FILE_NAME)
            return if (file.exists() && file.length() > 0) file.absolutePath else null
        }

        fun hasSavedLottie(context: Context): Boolean {
            val file = File(context.filesDir, LOTTIE_FILE_NAME)
            return file.exists() && file.length() > 0
        }
    }

    override fun getName() = NAME

    private fun getLottieFile(): File {
        return File(reactApplicationContext.filesDir, LOTTIE_FILE_NAME)
    }

    @ReactMethod
    fun saveLottie(lottieJson: String, promise: Promise) {
        try {
            // Clean BOM issues
            val cleanJson = lottieJson.replace("\uFEFF", "")

            // Basic validation
            if (!cleanJson.trim().startsWith("{")) {
                promise.reject("INVALID_JSON", "Provided string is not a valid Lottie JSON")
                return
            }

            val file = getLottieFile()

            // Overwrite file safely in UTF-8
            file.writeText(cleanJson, Charsets.UTF_8)

            Log.d(TAG, "Lottie JSON saved: ${file.absolutePath}")
            promise.resolve(file.absolutePath)

        } catch (e: Exception) {
            Log.e(TAG, "Error saving Lottie JSON", e)
            promise.reject("SAVE_ERROR", e.message, e)
        }
    }

    @ReactMethod
    fun hasSavedLottie(promise: Promise) {
        try {
            promise.resolve(hasSavedLottie(reactApplicationContext))
        } catch (e: Exception) {
            Log.e(TAG, "Error checking Lottie", e)
            promise.reject("CHECK_ERROR", e.message, e)
        }
    }

    @ReactMethod
    fun clearLottie(promise: Promise) {
        try {
            val file = getLottieFile()
            val deleted = file.delete()
            promise.resolve(deleted)
        } catch (e: Exception) {
            Log.e(TAG, "Error deleting Lottie", e)
            promise.reject("DELETE_ERROR", e.message, e)
        }
    }
}

