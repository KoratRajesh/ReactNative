import ExpoModulesCore


public class AiPhotoPickerModule: Module {

  public func definition() -> ModuleDefinition {
    Name("AiPhotoPicker")



    let mobileFaceNet = MobileFaceNetImpl()
   
    Constants([
      "PI": Double.pi
    ])

    Events("FaceComparisonStarted", "FaceComparisonProgress", "FaceComparisonError")

   
    Function("hello") {
      return "Hello world! 👋"
    }



    AsyncFunction("isFaceAvailable") { (image: String) -> Bool in
      return mobileFaceNet.isFaceAvailable(imagePath: image)
    }
    AsyncFunction("getPhotos"){ (photo1: String, promise: Promise) in
      // Run on background thread to avoid blocking other method calls
      DispatchQueue.global(qos: .userInitiated).async {
        mobileFaceNet.onChange = { [weak self] progressData in
          // self?.sendEvent("onChange", params: ["progress": progressData])
        }
        mobileFaceNet.onProgress = { [weak self] progressData in
          DispatchQueue.main.async {
            self?.sendEvent("FaceComparisonProgress", progressData)
          }
        }
        
        do {
          let result = mobileFaceNet.compare(providedImagePath: photo1)
          promise.resolve(result)
        } catch {
          promise.reject("COMPARISON_ERROR", "Error during photo comparison: \(error.localizedDescription)")
        }
      }
    }
    
    AsyncFunction("expirePhotoPickerCache") {
        mobileFaceNet.expirePhotoPickerCache()
    }
    
    AsyncFunction("clearObjectBoxDatabase") {
        mobileFaceNet.clearObjectBoxDatabase()
    }
    Function("downloadModel") {  (forceDownload: Bool) -> Void in
      // mobileFaceNet.downloadModel()
      return 
    }

  }
}



















