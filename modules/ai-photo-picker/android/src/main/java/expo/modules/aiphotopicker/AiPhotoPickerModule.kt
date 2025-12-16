package schmooze.modules.aiphotopicker

import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import expo.modules.kotlin.Promise
import java.net.URL
import kotlinx.coroutines.*
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.launch
import java.io.File

class AiPhotoPickerModule : Module() {
  private var mobileFaceNetModule: MobileFaceNetModule? = null

  private fun getMobileFaceNetModule(): MobileFaceNetModule {
    if (mobileFaceNetModule == null) {
      mobileFaceNetModule = MobileFaceNetModule(appContext.reactContext?.assets, appContext.reactContext)
    }
    return mobileFaceNetModule!!
  }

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
    AsyncFunction("saveBitmapTolocal"){ image: String, promise: Promise ->
      val module = getMobileFaceNetModule()
      println(">>Input image string length: ${image.length}")
      println(">>Input image string starts with: ${image}")
      
      val bitmap = module.getBitmapFromString(image)
      println(">>Bitmap is null: ${bitmap == null}")
      if (bitmap != null) {
        println(">>Bitmap dimensions: ${bitmap.width}x${bitmap.height}")
      }
      
      val path = module.saveBitmapToLocal(bitmap)
      
      promise.resolve(path)
    }
    AsyncFunction("getFilePath"){ image: String, promise: Promise ->
      val module = getMobileFaceNetModule()
      module.getFilePath(image, promise)
    }

    
    AsyncFunction("expirePhotoPickerCache"){
          CoroutineScope(Dispatchers.IO).launch {
            try {
              val module = getMobileFaceNetModule()
              module.expirePhotoPickerCache()
            } catch (e: Exception) {
//              promise.reject("ERROR", "Error expiring photo picker cache: ${e.message}", e)
            }
          }
    }
    
    AsyncFunction("clearObjectBoxDatabase"){
      val module = getMobileFaceNetModule()
      module.clearObjectBoxDatabase()
    }
    AsyncFunction("isFaceAvailable") { image: String, promise: Promise ->
      val module = getMobileFaceNetModule()
      module.isFaceAvailable(image, promise)
    }

    AsyncFunction("getPhotos") { image1: String, promise: Promise ->
      val module = getMobileFaceNetModule()
      
      // Run on background thread to avoid blocking other method calls
    CoroutineScope(Dispatchers.IO).launch {
        try {
          module.setProgressCallback(object : MobileFaceNetModule.ProgressCallback {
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
                
                // Handle data field separately with better error handling
                if (data.hasKey("data")) {
                  try {
                    println("Data field exists, type: ${data.getType("data")}")
                    val dataMap = data.getMap("data")
                    
                    // Convert WritableMap to regular Map for proper serialization
                    val convertedData = mutableMapOf<String, Any>()
                    if (dataMap?.hasKey("results") == true) {
                      val resultsArray = dataMap.getArray("results")
                      val resultsList = mutableListOf<Map<String, Any>>()
                      
                      resultsArray?.let { array ->
                        for (i in 0 until array.size()) {
                          val resultMap = array.getMap(i)
                          val convertedResult = mutableMapOf<String, Any>()
                          
                          resultMap?.let { map ->
                            // Convert each field from WritableMap to regular Map
                            listOf("providedFacePath", "matchedFacePath", "providedImagePath", 
                                  "matchedImagePath", "score", "timeTakenToProcessEachImageInSec", 
                                  "photoTimestamp", "datingRankScore").forEach { key ->
                              if (map.hasKey(key)) {
                                convertedResult[key] = map.getString(key) ?: ""
                              }
                            }
                            if (map.hasKey("photoQuality")) {
                              convertedResult["photoQuality"] = emptyMap<String, Any>()
                            }
                          }
                          
                          resultsList.add(convertedResult)
                        }
                      }
                      
                      convertedData["results"] = resultsList
                    } else {
                      convertedData["results"] = emptyList<Map<String, Any>>()
                    }
                    
                    eventData["data"] = convertedData
                    println("Successfully converted and set data map with ${(convertedData["results"] as List<*>).size} results")
                  } catch (e: Exception) {
                    println("Error getting data map: ${e.message}")
                    e.printStackTrace()
                    // Provide fallback empty data structure
                    eventData["data"] = mapOf("results" to emptyList<Any>())
                  }
                } else {
                  println("Data field does not exist in WritableMap")
                  eventData["data"] = mapOf("results" to emptyList<Any>())
                }
              } catch (e: Exception) {
                eventData["message"] = "Progress update: $eventName"
                eventData["error"] = e.message
              }
              
              // Send event
              sendEvent(eventName, eventData)
            }
          })
          
          // Call compare method
          module.compare(image1, promise)
        } catch (e: Exception) {
          promise.reject("COMPARISON_ERROR", "Error during photo comparison: ${e.message}", e)
        }
      }
   }
   
   AsyncFunction("downloadModel") { forceDownload: Boolean?, promise: Promise ->
     CoroutineScope(Dispatchers.IO).launch {
       try {
         val context = appContext.reactContext
        //  if (context == null) {
        //    promise.reject("CONTEXT_ERROR", "React context is null")
        //    return@launch
        //  }
         
         // Call the static method from MobileFaceNet to download the model
         val shouldForce = forceDownload ?: false
         val module = getMobileFaceNetModule()
         val modelFile = module.downloadModelIfNeeded(context, shouldForce)
         
         val result = mapOf(
           "success" to true,
           "modelPath" to modelFile.absolutePath,
           "fileSize" to modelFile.length(),
           "exists" to modelFile.exists()
         )
         
         promise.resolve(result)
       } catch (e: Exception) {
         promise.reject("DOWNLOAD_ERROR", "Error downloading model: ${e.message}", e)
       }
     }
   }
   
   AsyncFunction("compareSinglePhoto") { image: String,referenceImage: String, promise: Promise ->
     val module = getMobileFaceNetModule()
    val result = module.compareSinglePhoto(image, referenceImage)
    val resultMap = mutableMapOf<String, String>()
    resultMap["score"] = result["similarityScore"]?.toString() ?: "0.0"
    val timestamp = result["photoTimestamp"] as? Long ?: System.currentTimeMillis()
    // Remove the dateFormat line (line 212)
    resultMap["photoTimestamp"] = timestamp.toString()
    promise.resolve(resultMap)
   }



  }
}












