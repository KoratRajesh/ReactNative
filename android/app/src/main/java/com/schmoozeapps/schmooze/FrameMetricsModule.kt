package com.schmoozeapps.schmooze

import android.app.Activity
import android.os.Build
import android.os.Handler
import android.os.Looper
import android.util.Log
import android.view.FrameMetrics
import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.facebook.react.modules.core.DeviceEventManagerModule

class FrameMetricsModule(reactContext: ReactApplicationContext) : ReactContextBaseJavaModule(reactContext) {

    companion object {
        private const val TAG = "FrameMetricsModule"
        private const val SLOW_FRAME_EVENT = "slowFrameDetected"
        private const val FRAME_THRESHOLD_MS = 30//16.67 // 60fps threshold
    }

    override fun getName(): String {
        return "FrameMetricsModule"
    }

    @ReactMethod
    fun startFrameMetricsListener() {
        try {
            if (Build.VERSION.SDK_INT < Build.VERSION_CODES.N) {
                Log.w(TAG, "FrameMetrics API requires Android N (API 24) or higher")
                return
            }

            val activity = currentActivity ?: run {
                Log.e(TAG, "Current activity is null")
                return
            }

            activity.window.addOnFrameMetricsAvailableListener(
                { _, frameMetrics, _ ->
                    val durationNs = frameMetrics.getMetric(FrameMetrics.TOTAL_DURATION)
                    val durationMs = durationNs / 1_000_000.0

                    if (durationMs > FRAME_THRESHOLD_MS) {
                        sendSlowFrameEvent(durationMs)
                    }
                },
                Handler(Looper.getMainLooper())
            )

            Log.d(TAG, "Frame metrics listener started successfully")
        } catch (e: Exception) {
            Log.e(TAG, "Error starting frame metrics listener", e)
        }
    }

    @ReactMethod
    fun stopFrameMetricsListener() {
        try {
            val activity = currentActivity ?: run {
                Log.e(TAG, "Current activity is null")
                return
            }

            // Note: There's no direct way to remove a specific listener
            // The listener will be automatically cleaned up when the activity is destroyed
            Log.d(TAG, "Frame metrics listener stop requested")
        } catch (e: Exception) {
            Log.e(TAG, "Error stopping frame metrics listener", e)
        }
    }

    private fun sendSlowFrameEvent(durationMs: Double) {
        try {
            reactApplicationContext?.let { context ->
                val params = Arguments.createMap()
                params.putDouble("durationInms", durationMs)
                context
                    .getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter::class.java)
                    .emit(SLOW_FRAME_EVENT, params)
            } ?: run {
                Log.e(TAG, "React context is null")
            }
        } catch (e: Exception) {
            Log.e(TAG, "Error sending slow frame event", e)
        }
    }
}
