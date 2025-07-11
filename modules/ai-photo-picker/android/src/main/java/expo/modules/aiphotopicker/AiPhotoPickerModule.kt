package schmooze.modules.aiphotopicker

import expo.modules.kotlin.modules.Module
import com.facebook.react.bridge.Promise
import expo.modules.kotlin.modules.ModuleDefinition

import java.net.URL

class AiPhotoPickerModule : Module() {
  // Each module class must implement the definition function. The definition consists of components
  // that describes the module's functionality and behavior.
  // See https://docs.expo.dev/modules/module-api for more details about available components.
  override fun definition() = ModuleDefinition {
    // Sets the name of the module that JavaScript code will use to refer to the module. Takes a string as an argument.
    // Can be inferred from module's class name, but it's recommended to set it explicitly for clarity.
    // The module will be accessible from `requireNativeModule('AiPhotoPicker')` in JavaScript.
    Name("AiPhotoPicker")

    // Sets constant properties on the module. Can take a dictionary or a closure that returns a dictionary.
    Constants(
      "PI" to Math.PI
    )

    // Defines event names that the module can send to JavaScript.
    Events("onChange")


    Function("hello") {
      "Hello world! 👋"
    }


    AsyncFunction("setValueAsync") { value: String ->
      // Send an event to JavaScript.
      sendEvent("onChange", mapOf(
        "value" to value
      ))
    }

    val mobileFaceNetModule = MobileFaceNetModule(appContext.reactContext?.assets, appContext.reactContext)

    AsyncFunction("compare") { image1: String, promise: Promise ->
       mobileFaceNetModule.compare(image1, promise)
    }



  }
}












