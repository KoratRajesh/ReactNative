package schmooze.modules.aiphotopicker

import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import expo.modules.kotlin.Promise
import java.net.URL

class AiPhotoPickerModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("AiPhotoPicker")

    Constants(
      "PI" to Math.PI
    )

    Events("onChange", "FaceComparisonStarted", "FaceComparisonProgress", "FaceComparisonError")


    Function("hello") {
      "Hello world! 👋"
    }


    AsyncFunction("setValueAsync") { value: String ->
      // Send an event to JavaScript.
      sendEvent("onChange", mapOf(
        "value" to value
      ))
    }

    AsyncFunction("getPhotos") { image1: String, promise: Promise ->
       val mobileFaceNetModule = MobileFaceNetModule(appContext.reactContext?.assets, appContext.reactContext)
       
       mobileFaceNetModule.setProgressCallback(object : MobileFaceNetModule.ProgressCallback {
         override fun onProgress(eventName: String, data: com.facebook.react.bridge.WritableMap) {
           // Convert React Native WritableMap to Expo modules compatible map
           val eventData = mutableMapOf<String, Any?>()
           
           try {
             if (data.hasKey("status")) eventData["status"] = data.getString("status")
             if (data.hasKey("totalImages")) eventData["totalImages"] = data.getInt("totalImages")
             if (data.hasKey("totalProcessed")) eventData["totalProcessed"] = data.getInt("totalProcessed")
             if (data.hasKey("progressPercent")) eventData["progressPercent"] = data.getDouble("progressPercent")
             if (data.hasKey("successfulProcessed")) eventData["successfulProcessed"] = data.getInt("successfulProcessed")
             if (data.hasKey("failedProcessed")) eventData["failedProcessed"] = data.getInt("failedProcessed")
             if (data.hasKey("remainingImages")) eventData["remainingImages"] = data.getInt("remainingImages")
             if (data.hasKey("elapsedTimeMs")) eventData["elapsedTimeMs"] = data.getLong("elapsedTimeMs")
             if (data.hasKey("estimatedTimeRemainingMs")) eventData["estimatedTimeRemainingMs"] = data.getLong("estimatedTimeRemainingMs")
             if (data.hasKey("error")) eventData["error"] = data.getString("error")
           } catch (e: Exception) {
             eventData["message"] = "Progress update: $eventName"
             eventData["error"] = e.message
           }
           sendEvent(eventName, eventData)
         }
       })
       
       mobileFaceNetModule.compare(image1, promise)
    }



  }
}












