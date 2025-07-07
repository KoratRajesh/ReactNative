import ExpoModulesCore


public class AiPhotoPickerModule: Module {
  // Each module class must implement the definition function. The definition consists of components
  // that describes the module's functionality and behavior.
  // See https://docs.expo.dev/modules/module-api for more details about available components.
  public func definition() -> ModuleDefinition {
    // Sets the name of the module that JavaScript code will use to refer to the module. Takes a string as an argument.
    // Can be inferred from module's class name, but it's recommended to set it explicitly for clarity.
    // The module will be accessible from `requireNativeModule('AiPhotoPicker')` in JavaScript.
    Name("AiPhotoPicker")



    let mobileFaceNet = MobileFaceNetImpl()
   
    Constants([
      "PI": Double.pi
    ])

    Events("progress")

   
    Function("hello") {
      return "Hello world! 👋"
    }



    AsyncFunction("getPhotos"){(photo1:String) in 
    mobileFaceNet.onChange = { [weak self] progressData in
//      self?.sendEvent("onChange", params: ["progress": progressData])
    }
    mobileFaceNet.onProgress = { [weak self] progressData in
        self?.sendEvent("progress",["progress": progressData])
    }
    return mobileFaceNet.compare(providedImagePath: photo1)

    }

  }
}
