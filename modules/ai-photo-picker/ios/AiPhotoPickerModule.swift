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
    AsyncFunction("getPhotos"){(photo1:String) in
    mobileFaceNet.onChange = { [weak self] progressData in
//      self?.sendEvent("onChange", params: ["progress": progressData])
    }
    mobileFaceNet.onProgress = { [weak self] progressData in
        self?.sendEvent("FaceComparisonProgress", progressData)
    }
    return mobileFaceNet.compare(providedImagePath: photo1)

    }
    
    AsyncFunction("expirePhotoPickerCache") {
        mobileFaceNet.expirePhotoPickerCache()
    }
    
    AsyncFunction("clearObjectBoxDatabase") {
        mobileFaceNet.clearObjectBoxDatabase()
    }
    
    AsyncFunction("stopComparison") {
        mobileFaceNet.stopComparison()
    }
    
    AsyncFunction("isComparisonRunning") { () -> Bool in
        return mobileFaceNet.isComparisonRunning()
    }

  }
}



















