import Foundation
import Photos
import CoreML
import Vision
import UIKit
import React
import Accelerate
import TensorFlowLite
//
//  MobileFaceNetImpl.swift
//  Schmooze
//
//  Created by Ayush Singh on 6/30/25.
//

public class MobileFaceNetImpl: NSObject {
  // MARK: - TurboModule Protocol
  
//  override static func moduleName() -> String! {
//      return "FaceNet"
//  }
//  
//  override static func requiresMainQueueSetup() -> Bool {
//      return false
//  }
//   override func supportedEvents() -> [String]! {
//      return [
//          "FaceComparisonStarted",
//          "FaceComparisonProgress",
//          "FaceComparisonError"
//      ]
//  }
  
  
  // MARK: - Constants
  private let MAX_IMAGES = 3000
  private let TASK_TIMEOUT_MS: TimeInterval = 5.0
  private let RESULT_TIMEOUT_MS: TimeInterval = 2.0
  
  // MARK: - Properties
  private var mobileFaceNet: FaceNet?
//   private var faceDetectionRequest: VNDetectFaceRectanglesRequest?
//   private var faceLandmarksRequest: VNDetectFaceLandmarksRequest?
//   private var faceRecognitionRequest: VNDetectFaceRectanglesRequest?
  
  // MARK: - Producer-Consumer Architecture
  private var taskQueue: BoundedBlockingQueue<ImageProcessingTask>?
  private var resultQueue: DispatchQueue?
  private var processingGroup: DispatchGroup?
  private var shouldStopProcessing = false



private var taskBuffer: [ImageProcessingTask] = []
private var resultBuffer: [ProcessingResult] = []
var totalImagesProcessed = 0
var totalImagesToProcess = 0
private let taskBufferSemaphore = DispatchSemaphore(value: 1)
private let resultBufferSemaphore = DispatchSemaphore(value: 1)
private let taskAvailableSemaphore = DispatchSemaphore(value: 0)
private let resultAvailableSemaphore = DispatchSemaphore(value: 0)
  
  var referenceFaceEmbeddings: [Float] = []
  // MARK: - Progress Tracking
  private var progressTracker: ProgressTracker?
  
  override init() {
      super.init()
    //   setupFaceDetection()
      setupMobileFaceNet()
      setupObjectBox()
  }
    

    var onChange: (([String: Any]) -> Void)?
    var onProgress: (([String]) -> Void)?


  
  // MARK: - Setup Methods
//  private func setupFaceDetection() {
//      // Create face detection request for basic detection
//      faceDetectionRequest = VNDetectFaceRectanglesRequest { [weak self] request, error in
//          if let error = error {
//              print("Face detection error: \(error)")
//          }
//      }
//      
//      // Create face landmarks request for quality analysis
//      faceLandmarksRequest = VNDetectFaceLandmarksRequest { [weak self] request, error in
//          if let error = error {
//              print("Face landmarks error: \(error)")
//          }
//      }
//      
//      // Create face recognition request for detailed analysis
//      faceRecognitionRequest = VNDetectFaceRectanglesRequest { [weak self] request, error in
//          if let error = error {
//              print("Face recognition error: \(error)")
//          }
//      }
//  }
  
  private func setupMobileFaceNet() {
      // Initialize FaceNet model
      // Note: You'll need to add the actual FaceNet model file to your project
      do {
          mobileFaceNet = try FaceNet()
      } catch {
          print("Failed to initialize FaceNet: \(error)")
      }
  }
  private func setupObjectBox() {
    do {
        try SharedObjectBoxManager.initializeStore()
    } catch {
        print("Failed to initialize ObjectBox: \(error)")
    }
  }
private func emitProgressEvent(eventName: String, data: [String: Any]) {
    do {
        print(">>emitProgressEvent--Emitting event: \(eventName) with data: \(data)")

        if self.referenceFaceEmbeddings.isEmpty || mobileFaceNet == nil {
           return
        } else {
            let photos = mobileFaceNet?.getStoredEmbeddings(matching: referenceFaceEmbeddings, limit: 10)
                if photos != nil {
                  let results = photos!.map { $0.matchedImagePath }
                  onProgress?(results)
                   
                }
            }
        // Ensure we're on the main thread for UI updates
//          DispatchQueue.main.async { [weak self] in
//              guard let self = self else { return }
//
//              do {
//                  // Try New Architecture first (RCTNativeAppEventEmitter)
//                  if let bridge = self.bridge {
//                      bridge.eventDispatcher().sendAppEvent(withName: eventName, body: data)
//                      print(">>emitProgressEvent--Event emitted successfully with RCTNativeAppEventEmitter: \(eventName)")
//                  } else {
//                      // Fallback to old approach (DeviceEventManagerModule)
//                      self.sendEvent(withName: eventName, body: data)
//                      print(">>emitProgressEvent--Event emitted successfully with DeviceEventManagerModule: \(eventName)")
//                  }
//              } catch {
//                  print(">>emitProgressEvent--Error with RCTNativeAppEventEmitter, trying DeviceEventManagerModule: \(error.localizedDescription)")
//
//                  // Fallback to old approach
//                  do {
//                      self.sendEvent(withName: eventName, body: data)
//                      print(">>emitProgressEvent--Event emitted successfully with DeviceEventManagerModule: \(eventName)")
//                  } catch let error2 {
//                      print(">>emitProgressEvent--Both event emission methods failed: \(error2.localizedDescription)")
//                      print(error2)
//                  }
//              }
//          }
    } catch {
        print(">>emitProgressEvent--Error emitting progress event: \(error.localizedDescription)")
        print(error)
    }
}
  
  // MARK: - TurboModule Methods

  func compare(providedImagePath: String) -> [String] {
   
      guard let mobileFaceNet = mobileFaceNet else {
          return ["error","MODEL_NOT_LOADED"]
      }
    
      let startTime = Date()
      
    
      mobileFaceNet.removeEmbeddings()
      
      do {
          // Process input image first
          guard let providedImage = loadImage(from: providedImagePath) else {
              print(">>compare>> Error loading provided image: ",providedImagePath)
              return []
          }
          
          // Detect and crop face from provided image
          guard let (providedFaceImage, _) = detectAndCropFace(from: providedImage) else {
             print(">>compare>> Error detecting or cropping face from provided image")
              return []
          }
          
          // Enhance the face image
          let enhancedProvidedFace = enhanceImageWithCoreImage(providedFaceImage)
          let providedFacePath = saveImageToLocal(enhancedProvidedFace)
          print(">>compare>> providedFacePath", providedFacePath)
          // Get embeddings for provided face
          let providedFaceEmbeddings = mobileFaceNet.getEmbeddings(from: enhancedProvidedFace)
          referenceFaceEmbeddings = providedFaceEmbeddings
          guard !providedFaceEmbeddings.isEmpty else {
              
              return []
          }
          print(">>compare>> providedFaceEmbeddings", providedFaceEmbeddings)
         
          // Get gallery images
          let galleryScanStartTime = Date()
          let imagePaths = getTopImagePaths()
          let timeTakenToScanGallery = Date().timeIntervalSince(galleryScanStartTime)
          print("Found \(imagePaths.count) gallery images")
          
          // Initialize producer-consumer architecture
          let config = ProcessingConfig()
          progressTracker = ProgressTracker(totalImages: imagePaths.count)
          
          // Setup queues
          taskQueue = BoundedBlockingQueue<ImageProcessingTask>(capacity: 200)
          resultQueue = DispatchQueue(label: "com.schmooze.resultQueue", qos: .userInitiated, attributes: .concurrent)
          processingGroup = DispatchGroup()
          
          // Emit initial progress event
          let initialProgressData: [String: Any] = [
              "totalImages": imagePaths.count,
              "numProducers": config.numProducers,
              "numConsumers": config.numConsumers,
              "taskQueueSize": config.taskQueueSize,
              "resultQueueSize": config.resultQueueSize,
              "status": "started"
          ]
        emitProgressEvent(eventName: "FaceComparisonStarted", data: initialProgressData)
        totalImagesToProcess = imagePaths.count
          // Start processing
          shouldStopProcessing = false
          startProcessing(
              imagePaths: imagePaths,
              providedFaceEmbeddings: providedFaceEmbeddings,
              providedImagePath: providedImagePath,
              providedFacePath: providedFacePath,
              config: config
          )
          
          // Wait for completion with timeout
         let timeoutResult = processingGroup?.wait(timeout: .now() + 180) // 10 minutes
         
         if timeoutResult == .timedOut {
             print("timed out")
             shouldStopProcessing = true
             
            //  return []
         }
          
          // Get final results from database
          let gettingDataFromDb = Date()
          print("getting results")
          let results = mobileFaceNet.getStoredEmbeddings(matching: providedFaceEmbeddings, limit: 10)
          let timeToGetDataFromDb = Date().timeIntervalSince(gettingDataFromDb)
          
          if results.isEmpty {
              print("No embeddings found in store")
              
              return []
          }
          
          // Build response
          let responseData = buildResponseData(
              results: results,
              totalTime: Date().timeIntervalSince(startTime),
              totalImagesProcessed: imagePaths.count,
              timeToGetDataFromDb: timeToGetDataFromDb,
              timeToScanGallery: timeTakenToScanGallery
          )
//          print("data",results.map({result in result.matchedImagePath}))
          return results.map { result in result.matchedImagePath }
          
      } catch {
          print("Compare error: \(error)")
          
          // Emit error event
          let errorData: [String: Any] = [
              "status": "error",
              "error": error.localizedDescription
          ]
        emitProgressEvent(eventName: "FaceComparisonError", data: errorData)
          
          return []
      }
  }
  

  func cleanup() {
      shouldStopProcessing = true
      mobileFaceNet?.removeEmbeddings()
      print("MobileFaceNetModule cleanup completed")
  }
  
  // MARK: - Producer-Consumer Processing
  private func startProcessing(
      imagePaths: [String],
      providedFaceEmbeddings: [Float],
      providedImagePath: String,
      providedFacePath: String,
      config: ProcessingConfig
  ) {
      guard let processingGroup = processingGroup else { return }
      
      // Start producers
      for i in 0..<config.numProducers {
          processingGroup.enter()
          DispatchQueue.global(qos: .userInitiated).async {
              self.produceTasks2(
                  imagePaths: imagePaths,
                  producerId: i,
                  numProducers: config.numProducers,
                  providedImagePath: providedImagePath,
                  providedFacePath: providedFacePath
              )
              print("producer \(i) completed leaving")
              processingGroup.leave()
          }
      }
      
      // Start consumers
      for i in 0..<config.numConsumers {
          processingGroup.enter()
          DispatchQueue.global(qos: .userInitiated).async {
              self.consumeTasks2(
                  consumerId: i,
                  providedFaceEmbeddings: providedFaceEmbeddings
              )
              print("consumer \(i) completed leaving")
              processingGroup.leave()
          }
      }
      
      // Start result processor
      processingGroup.enter()
      DispatchQueue.global(qos: .userInitiated).async {
        print("processing results")
          self.processResults(providedFaceEmbeddings: providedFaceEmbeddings)
          processingGroup.leave()
      }
  }
  
  private func produceTasks2(
    imagePaths: [String],
    producerId: Int,
    numProducers: Int,
    providedImagePath: String,
    providedFacePath: String
) {
    
    for i in stride(from: producerId, to: imagePaths.count, by: numProducers) {
        guard !shouldStopProcessing || !(totalImagesProcessed >= totalImagesToProcess) else { 
            print("Producer \(producerId) stopped due to shouldStopProcessing")
            break 
        }
        
        let task = ImageProcessingTask(
            imagePath: imagePaths[i],
            index: i,
            providedImagePath: providedImagePath,
            providedFacePath: providedFacePath
        )
        
        // Use bounded queue with timeout
        taskQueue?.enqueue(task)
        
        // Small delay to prevent overwhelming the system
        Thread.sleep(forTimeInterval: 0.01)
    }
    
    print("Producer \(producerId) completed")
}

private func consumeTasks2(consumerId: Int, providedFaceEmbeddings: [Float]) {
    
    while !shouldStopProcessing {
        // Get task from bounded queue with timeout
        guard let task = taskQueue?.dequeue(timeout: .now() + 1.0) else {
            print("totalImagesProcessed", totalImagesProcessed,totalImagesToProcess)
            
            if shouldStopProcessing || totalImagesProcessed >= totalImagesToProcess {
                break
            }
            continue
        }
        
        // Process the task
        let startTime = Date()
        totalImagesProcessed += 1
        let result = processImageTask2(task, providedFaceEmbeddings: providedFaceEmbeddings)
        let processingTime = Date().timeIntervalSince(startTime)
        print("Error: \(result.error)")
        print("Success: \(result.success)")
        // Create processing result
        let processingResult = ProcessingResult(
            imagePath: task.imagePath,
            index: task.index,
            embeddings: result.embeddings,
            facePath: result.facePath,
            processingTime: processingTime,
            success: result.success,
            error: result.error,
            providedImagePath: task.providedImagePath,
            providedFacePath: task.providedFacePath,
            similarityScore: result.similarityScore
        )
        
        // Add result to result buffer
        resultBufferSemaphore.wait()
        resultBuffer.append(processingResult)
        resultBufferSemaphore.signal()
        
        // Signal that a result is available
        resultAvailableSemaphore.signal()
        
        // Update progress tracker
        progressTracker?.incrementProcessed(success: result.success)
        
        // Emit progress if needed
        if let tracker = progressTracker, tracker.shouldEmitProgress {
            emitProgressEvent(eventName: "FaceComparisonProgress", data: buildProgressData(tracker))
        }
    }
    
    print("Consumer \(consumerId) completed")
}

// Helper function to process individual image tasks
private func processImageTask2(_ task: ImageProcessingTask, providedFaceEmbeddings: [Float]) -> (embeddings: [Float], facePath: String, success: Bool, error: String?, similarityScore: Float) {
    do {
        // Load image from path (handle both ph:// and file:// URLs)
        guard let image = loadImage(from: task.imagePath) else {
            return ([], "", false, "Failed to load image", 0.0)
        }
        
        // Detect and crop face
        guard let (faceImage, _) = detectAndCropFace(from: image) else {
            return ([], "", false, "No face detected", 0.0)
        }
        
        // Enhance face image
        let enhancedFaceImage = enhanceImageWithCoreImage(faceImage)
        
        // Save face image locally
        let facePath = saveImageToLocal(enhancedFaceImage)
        print("facePath", facePath)
        // Get embeddings using FaceNet
        guard let mobileFaceNet = mobileFaceNet else {
            return ([], facePath, false, "FaceNet model not loaded", 0.0)
        }
        
        let embeddings = mobileFaceNet.getEmbeddings(from: enhancedFaceImage)
        guard !embeddings.isEmpty else {
            return ([], facePath, false, "Failed to extract embeddings", 0.0)
        }
        
        // Calculate similarity score
        let similarityScore = calculateSimilarity(embeddings1: providedFaceEmbeddings, embeddings2: embeddings)
        print("Similarity score: \(similarityScore)")
        // Store embeddings in FaceNet
        mobileFaceNet.storeEmbedding(
            "gallery",
            task.imagePath,
            facePath,
            task.providedImagePath,
            task.providedFacePath,
            embeddings,
            0.0 // processing time will be set by caller
        )
        
        return (embeddings, facePath, true, nil, similarityScore)
        
    } catch {
        return ([], "", false, error.localizedDescription, 0.0)
    }
}
  private func calculateSimilarity(embeddings1: [Float], embeddings2: [Float]) -> Float {
    guard embeddings1.count == embeddings2.count else { return 0.0 }
    
    // Calculate cosine similarity
    var dotProduct: Float = 0.0
    var norm1: Float = 0.0
    var norm2: Float = 0.0
    
    for i in 0..<embeddings1.count {
        dotProduct += embeddings1[i] * embeddings2[i]
        norm1 += embeddings1[i] * embeddings1[i]
        norm2 += embeddings2[i] * embeddings2[i]
    }
    
    let denominator = sqrt(norm1) * sqrt(norm2)
    guard denominator > 0 else { return 0.0 }
    
    return dotProduct / denominator
}
  // MARK: - Image Processing
  private func loadImage(from path: String) -> UIImage? {
      if path.hasPrefix("data:image") {
          // Handle base64 data
          let base64String = String(path.dropFirst(path.firstIndex(of: ",")?.utf16Offset(in: path) ?? 0 + 1))
          guard let data = Data(base64Encoded: base64String),
                let image = UIImage(data: data) else {
              return nil
          }
          return image
      } else if path.hasPrefix("ph://") {
          // Handle Photo Library URLs
          return loadImageFromPhotoLibrary(path: path)
      } else if path.hasPrefix("file://") {
          // Remove "file://" prefix by using URL
          guard let fileURL = URL(string: path) else {
              print("Invalid file URL string: \(path)")
              return nil
          }

          // For file URLs, use path directly
          let filePath = fileURL.path
          print("Attempting to load image from file path: \(filePath)")
          print("File exists: \(FileManager.default.fileExists(atPath: filePath))")

          guard let data = try? Data(contentsOf: fileURL),
                let image = UIImage(data: data) else {
              print("Failed to load image from file path: \(filePath)")
              return nil
          }
          return image

      } else {
          // Handle direct base64
          guard let data = Data(base64Encoded: path),
                let image = UIImage(data: data) else {
              return nil
          }
          return image
      }
  }
  
  private func loadImageFromPhotoLibrary(path: String) -> UIImage? {
      // Extract the local identifier from ph:// URL
      // ph:// format: ph://[local-identifier]
      let localIdentifier = String(path.dropFirst(5)) // Remove "ph://" prefix
      
      // Create fetch options
      let fetchOptions = PHFetchOptions()
      fetchOptions.includeHiddenAssets = false
      fetchOptions.includeAllBurstAssets = false
      
      // Fetch the asset by local identifier
      let assets = PHAsset.fetchAssets(withLocalIdentifiers: [localIdentifier], options: fetchOptions)
      
      guard let asset = assets.firstObject else {
          return nil
      }
      
      
      // Create a semaphore to wait for the async image request
      let semaphore = DispatchSemaphore(value: 0)
      var resultImage: UIImage?
      
      // Request the image data
      let imageRequestOptions = PHImageRequestOptions()
      imageRequestOptions.isSynchronous = true
      imageRequestOptions.deliveryMode = .fastFormat
      imageRequestOptions.resizeMode = .fast
      imageRequestOptions.isNetworkAccessAllowed = false
      // Calculate target size (you can adjust this based on your needs)
      let targetSize = CGSize(width: 200, height: 200)
      
      PHImageManager.default().requestImage(
          for: asset,
          targetSize: targetSize,
          contentMode: .aspectFill,
          options: imageRequestOptions
      ) { image, info in
          if let error = info?[PHImageErrorKey] as? Error {
              print("Error loading image from Photo Library: \(error)")
          }
          
          if let cancelled = info?[PHImageCancelledKey] as? Bool, cancelled {
              print("Image request was cancelled")
          }
          
          resultImage = image
          semaphore.signal()
      }
      
      // Wait for the image to be loaded (with timeout)
      let timeoutResult = semaphore.wait(timeout: .now() + 10.0) // 10 second timeout
      
      if timeoutResult == .timedOut {
          return nil
      }
      
      return resultImage
  }
  
  private func detectAndCropFace(from image: UIImage) -> (UIImage, CGRect)? {
      guard let cgImage = image.cgImage else { return nil }
      
      let requestHandler = VNImageRequestHandler(cgImage: cgImage, options: [:])
      let faceDetectionRequest = VNDetectFaceRectanglesRequest { request, error in
        if let error = error {
            print("Face detection error: \(error)")
        }
    }



    //   guard let faceDetectionRequest = faceDetectionRequest else { return nil }
//      faceDetectionRequest
//        faceDetectionRequest.maximumObservations = 10
//        faceDetectionRequest.minimumAspectRatio = 0.1
//        faceDetectionRequest.maximumAspectRatio = 10.0
//        faceDetectionRequest.minimumSize = 0.01
//        faceDetectionRequest.minimumConfidence = 0.5
      
      do {
          try requestHandler.perform([faceDetectionRequest])
          
          guard let results = faceDetectionRequest.results,
                !results.isEmpty else {
              return nil
          }
          
          // Find the largest face
          let largestFace = results.max { first, second in
              let firstArea = first.boundingBox.width * first.boundingBox.height
              let secondArea = second.boundingBox.width * second.boundingBox.height
              return firstArea < secondArea
          }
          
          guard let face = largestFace else { return nil }
          
          // Crop face with padding
          let croppedFace = cropFaceWithPadding(from: image, face: face)
          return (croppedFace, face.boundingBox)
          
      } catch {
          return nil
      }
  }
  
  private func cropFaceWithPadding(from image: UIImage, face: VNFaceObservation) -> UIImage {
      let imageSize = CGSize(width: image.size.width, height: image.size.height)
      let boundingBox = face.boundingBox
      
      // Convert normalized coordinates to pixel coordinates
      let pixelBoundingBox = CGRect(
          x: boundingBox.origin.x * imageSize.width,
          y: (1 - boundingBox.origin.y - boundingBox.height) * imageSize.height,
          width: boundingBox.width * imageSize.width,
          height: boundingBox.height * imageSize.height
      )
      
      // Add padding (20% on each side)
      let paddingRatio: CGFloat = 0.2
      let paddingX = pixelBoundingBox.width * paddingRatio
      let paddingY = pixelBoundingBox.height * paddingRatio
      
      // Calculate crop bounds with padding
      let left = max(0, pixelBoundingBox.minX - paddingX)
      let top = max(0, pixelBoundingBox.minY - paddingY)
      let right = min(imageSize.width, pixelBoundingBox.maxX + paddingX)
      let bottom = min(imageSize.height, pixelBoundingBox.maxY + paddingY)
      
      let width = right - left
      let height = bottom - top
      
      // Ensure we have valid dimensions
      guard width > 0, height > 0 else {
          return image
      }
      
      // Create square crop
      let size = min(width, height)
      let centerX = left + width / 2
      let centerY = top + height / 2
      
      let squareLeft = max(0, centerX - size / 2)
      let squareTop = max(0, centerY - size / 2)
      let squareRight = min(imageSize.width, squareLeft + size)
      let squareBottom = min(imageSize.height, squareTop + size)
      
      // Adjust if we hit image boundaries
      let actualSize = min(squareRight - squareLeft, squareBottom - squareTop)
      let finalRight = squareLeft + actualSize
      let finalBottom = squareTop + actualSize
      
      // Crop the face region
      let cropRect = CGRect(x: squareLeft, y: squareTop, width: actualSize, height: actualSize)
      
      guard let cgImage = image.cgImage?.cropping(to: cropRect) else {
          return image
      }
      
      return UIImage(cgImage: cgImage)
  }
  
//    private func enhanceImage(_ image: UIImage) -> UIImage {
//        guard let cgImage = image.cgImage else { return image }
//
//        let width = cgImage.width
//        let height = cgImage.height
//        let bytesPerRow = cgImage.bytesPerRow
//
//        guard let colorSpace = CGColorSpace(name: CGColorSpace.sRGB),
//              let context = CGContext(
//                data: nil,
//                width: width,
//                height: height,
//                bitsPerComponent: 8,
//                bytesPerRow: bytesPerRow,
//                space: colorSpace,
//                bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue
//              ) else {
//            return image
//        }
//
//        context.draw(cgImage, in: CGRect(x: 0, y: 0, width: width, height: height))
//
//        guard let data = context.data else { return image }
//
//        let ptr = data.bindMemory(to: UInt8.self, capacity: width * height * 4)
//        let floatData = UnsafeMutablePointer<Float>.allocate(capacity: width * height * 4)
//        defer { floatData.deallocate() }
//
//
//        vDSP_vfltu8(ptr, 1, floatData, 1, vDSP_Length(width * height * 4))
//        // Apply brightness and contrast adjustments
//        let brightness: Float = 10.0
//        let contrast: Float = 1.1
//
//        vDSP_vsmul(ptr, 1, &contrast, floatData, 1, vDSP_Length(width * height * 4))
//        vDSP_vsadd(ptr, 1, &brightness, floatData, 1, vDSP_Length(width * height * 4))
//
//        guard let enhancedCGImage = context.makeImage() else { return image }
//        return UIImage(cgImage: enhancedCGImage)
//    }
  
  private func saveImageToLocal(_ image: UIImage) -> String {
      guard let data = image.jpegData(compressionQuality: 0.9) else { return "" }
      
      let documentsPath = FileManager.default.urls(for: .documentDirectory, in: .userDomainMask)[0]
      let faceImagesPath = documentsPath.appendingPathComponent("face_images")
      
      // Create directory if it doesn't exist
      try? FileManager.default.createDirectory(at: faceImagesPath, withIntermediateDirectories: true)
      
      let filename = "face_\(Int(Date().timeIntervalSince1970 * 1000)).jpg"
      let fileURL = faceImagesPath.appendingPathComponent(filename)
      
      do {
          try data.write(to: fileURL)
          return fileURL.path
      } catch {
          return ""
      }
  }
  private func enhanceImageWithCoreImage(_ image: UIImage) -> UIImage {
  guard let ciImage = CIImage(image: image) else { return image }
  
  // Create filter chain
  let context = CIContext()
  
  // Apply color controls (brightness, contrast, saturation)
  guard let colorControlsFilter = CIFilter(name: "CIColorControls") else { return image }
  colorControlsFilter.setValue(ciImage, forKey: kCIInputImageKey)
  colorControlsFilter.setValue(1.1, forKey: kCIInputSaturationKey) // Saturation
  colorControlsFilter.setValue(1.1, forKey: kCIInputContrastKey)   // Contrast
  colorControlsFilter.setValue(0.1 , forKey: kCIInputBrightnessKey) // Brightness (normalized)
  
  guard let outputImage = colorControlsFilter.outputImage else { return image }
  
  // Create final image
  guard let cgImage = context.createCGImage(outputImage, from: outputImage.extent) else { return image }
  return UIImage(cgImage: cgImage)
}
  // MARK: - Gallery Access
  private func getTopImagePaths() -> [String] {
      var imagePaths: [String] = []
  let maxImages = MAX_IMAGES
  var totalCount = 0
  var skippedCount = 0
  
  // Request photo library access
  let status = PHPhotoLibrary.authorizationStatus()
  if status != .authorized {
      print("Photo library access not authorized")
      return []
  }
  
  // Create fetch options
  let fetchOptions = PHFetchOptions()
  fetchOptions.sortDescriptors = [NSSortDescriptor(key: "creationDate", ascending: false)]
  fetchOptions.predicate = NSPredicate(format: "mediaType = %d", PHAssetMediaType.image.rawValue)
  
  // Fetch all photos
  let allPhotos = PHAsset.fetchAssets(with: fetchOptions)
  print("Found \(allPhotos.count) total photos in library")
  
  // First, prioritize camera photos (from Camera Roll)
  let cameraRollFetchOptions = PHFetchOptions()
  cameraRollFetchOptions.sortDescriptors = [NSSortDescriptor(key: "creationDate", ascending: false)]
  cameraRollFetchOptions.predicate = NSPredicate(format: "mediaType = %d", PHAssetMediaType.image.rawValue)
  
  // Get Camera Roll collection
  let cameraRollCollection = PHAssetCollection.fetchAssetCollections(with: .smartAlbum, subtype: .smartAlbumUserLibrary, options: nil)
  
  if let cameraRoll = cameraRollCollection.firstObject {
      print("Scanning camera folder first...")
      let cameraPhotos = PHAsset.fetchAssets(in: cameraRoll, options: cameraRollFetchOptions)
      
      for i in 0..<cameraPhotos.count {
          if totalCount >= maxImages { break }
          
          let asset = cameraPhotos.object(at: i)
          let fileName = asset.value(forKey: "filename") as? String ?? ""
          
          if shouldSkipImage(fileName: fileName) {
              skippedCount += 1
              continue
          }
          
          if !isValidImageFile(fileName: fileName) {
              skippedCount += 1
              continue
          }
          
          // Get the asset identifier as the path
          let assetPath = "ph://\(asset.localIdentifier)"
          imagePaths.append(assetPath)
          totalCount += 1
      }
  }
  
  // Then scan other photos
  print("Scanning other folders...")
  for i in 0..<allPhotos.count {
      if totalCount >= maxImages { break }
      
      let asset = allPhotos.object(at: i)
      let fileName = asset.value(forKey: "filename") as? String ?? ""
      
      // Skip if already added from camera roll
      let assetPath = "ph://\(asset.localIdentifier)"
      if imagePaths.contains(assetPath) {
          continue
      }
      
      if shouldSkipImage(fileName: fileName) {
          skippedCount += 1
          continue
      }
      
      if !isValidImageFile(fileName: fileName) {
          skippedCount += 1
          continue
      }
      
      imagePaths.append(assetPath)
      totalCount += 1
  }
  
  print("Total loaded \(totalCount) images, skipped \(skippedCount) unwanted images")
  return imagePaths
      
  }

  private func shouldSkipImage(fileName: String) -> Bool {
  if fileName.isEmpty {
      return true
  }
  
  let lowerFileName = fileName.lowercased()
  
  if isScreenshotPath(fileName: fileName) {
      return true
  }
  
  if isWhatsAppMediaPath(fileName: lowerFileName) {
      return true
  }
  
  if isOtherUnwantedPath(fileName: lowerFileName) {
      return true
  }
  
  return false
}

  private func isScreenshotPath(fileName: String) -> Bool {
      if fileName.isEmpty {
          return false
      }
      
      let lowerFileName = fileName.lowercased()
      
      return lowerFileName.contains("screen") &&
          (lowerFileName.contains("short") || lowerFileName.contains("record") || lowerFileName.contains("snap"))
  }

  private func isWhatsAppMediaPath(fileName: String) -> Bool {
      return fileName.contains("whatsapp")
  }

  private func isOtherUnwantedPath(fileName: String) -> Bool {
      return fileName.contains("cache")
  }

  private func isValidImageFile(fileName: String) -> Bool {
      if fileName.isEmpty {
          return false
      }
      
      let lowerFileName = fileName.lowercased()
      
      return lowerFileName.hasSuffix(".jpg") ||
          lowerFileName.hasSuffix(".jpeg") ||
          lowerFileName.hasSuffix(".png") ||
          lowerFileName.hasSuffix(".webp")
  }
  
  // MARK: - Progress Tracking
  private func buildProgressData(_ tracker: ProgressTracker) -> [String: Any] {
      return [
          "totalProcessed": tracker.totalProcessed,
          "successfulProcessed": tracker.successfulProcessed,
          "failedProcessed": tracker.failedProcessed,
          "remainingImages": tracker.remainingImages,
          "progressPercent": tracker.progressPercent,
          "elapsedTimeMs": tracker.elapsedTime,
          "totalImages": tracker.totalImages
      ]
  }
  
  private func buildResponseData(
      results: [EmbeddingResult],
      totalTime: TimeInterval,
      totalImagesProcessed: Int,
      timeToGetDataFromDb: TimeInterval,
      timeToScanGallery: TimeInterval
  ) -> [String: Any] {
      let responseArray = results.map { result in
          [
              "providedFacePath": result.providedFacePath,
              "matchedFacePath": result.matchedFacePath,
              "providedImagePath": result.providedImagePath,
              "matchedImagePath": result.matchedImagePath,
              "score": String(result.similarityScore),
              "timeTakenToProcessEachImageInSec": String(result.processingTime),
              "photoQuality": [:] // Placeholder
          ]
      }
      
      return [
          "data": responseArray,
          "time": String(totalTime),
          "totalImagesProcessed": String(totalImagesProcessed),
          "timeTakenToGetDataFromDbInSec": String(timeToGetDataFromDb),
          "timeTakenToScanGalleryInSec": String(timeToScanGallery)
      ]
  }

  private func processResults(providedFaceEmbeddings: [Float]) {
      while !shouldStopProcessing  {
          // Wait for available result
          if resultAvailableSemaphore.wait(timeout: .now() + 1.0) == .timedOut {
              // Check if we should stop
              if shouldStopProcessing || totalImagesProcessed >= totalImagesToProcess {
                  print("result processor stopped due to shouldStopProcessing or totalImagesProcessed >= totalImagesToProcess")
                  break
              }
              continue
          }
          
          // Get result from buffer
          resultBufferSemaphore.wait()
          guard !resultBuffer.isEmpty else {
              resultBufferSemaphore.signal()
              continue
          }
          
          let result = resultBuffer.removeFirst()
          resultBufferSemaphore.signal()
          
          // Process the result - store embeddings in database
          if result.success && !result.embeddings.isEmpty {
              mobileFaceNet?.storeEmbedding(
                  "gallery",
                  result.imagePath,
                  result.facePath,
                  result.providedImagePath,
                  result.providedFacePath,
                  result.embeddings,
                  result.processingTime
              )
          }
      }
      print("Result processor completed")
  }
}


class ImageProcessingTask {
    let imagePath: String
    let index: Int
    let providedImagePath: String
    let providedFacePath: String
    let timestamp: TimeInterval
    
    init(imagePath: String, index: Int, providedImagePath: String, providedFacePath: String) {
        self.imagePath = imagePath
        self.index = index
        self.providedImagePath = providedImagePath
        self.providedFacePath = providedFacePath
        self.timestamp = Date().timeIntervalSince1970
    }
}

class ProcessingResult {
    let imagePath: String
    let index: Int
    let embeddings: [Float]
    let facePath: String
    let processingTime: TimeInterval
    let success: Bool
    let error: String?
    let providedImagePath: String
    let providedFacePath: String
    let similarityScore: Float
    
    init(imagePath: String, index: Int, embeddings: [Float], facePath: String, processingTime: TimeInterval, success: Bool, error: String?, providedImagePath: String, providedFacePath: String, similarityScore: Float) {
        self.imagePath = imagePath
        self.index = index
        self.embeddings = embeddings
        self.facePath = facePath
        self.processingTime = processingTime
        self.success = success
        self.error = error
        self.providedImagePath = providedImagePath
        self.providedFacePath = providedFacePath
        self.similarityScore = similarityScore
    }
}

class ProgressTracker {
    var totalProcessed: Int = 0
    var successfulProcessed: Int = 0
    var failedProcessed: Int = 0
    let totalImages: Int
    let startTime: Date
    var lastEmittedPercent: Int = -1
    
    init(totalImages: Int) {
        self.totalImages = totalImages
        self.startTime = Date()
    }
    
    func incrementProcessed(success: Bool) {
        totalProcessed += 1
        if success {
            successfulProcessed += 1
        } else {
            failedProcessed += 1
        }
    }
    
    var shouldEmitProgress: Bool {
        let currentPercent = Int(progressPercent)
        if currentPercent > lastEmittedPercent {
            lastEmittedPercent = currentPercent
            return true
        }
        return false
    }
    
    var progressPercent: Double {
        return Double(totalProcessed) / Double(totalImages) * 100
    }
    
    var elapsedTime: TimeInterval {
        return Date().timeIntervalSince(startTime) * 1000 // Convert to milliseconds
    }
    
    var remainingImages: Int {
        return totalImages - totalProcessed
    }
}

class ProcessingConfig {
    let taskQueueSize: Int
    let resultQueueSize: Int
    let numProducers: Int
    let numConsumers: Int
    let numEmbeddingWorkers: Int
    
    init() {
        let cores = ProcessInfo.processInfo.processorCount
        let availableMemoryMB = ProcessInfo.processInfo.physicalMemory / (1024 * 1024)
        
        self.taskQueueSize = min(100, Int(availableMemoryMB / 10))
        self.resultQueueSize = min(200, Int(availableMemoryMB / 5))
        self.numProducers = min(4, cores)
        self.numConsumers = min(8, cores)
        self.numEmbeddingWorkers = 2
    }
}

// MARK: - FaceNet Model Interface with TensorFlow Lite
class FaceNet {
    private var tensorFlowManager: TensorFlowLiteManager
    private var storedEmbeddings: [String: [Float]] = [:]
    private let modelName = "facenet_512"
    private let queue = DispatchQueue(label: "com.schmooze.facenet", qos: .userInitiated)

    init() throws {
        tensorFlowManager = TensorFlowLiteManager()
        try tensorFlowManager.loadModel(modelName: modelName)
    }
    
    func getEmbeddings(from image: UIImage) -> [Float] {
        // Use a semaphore to ensure thread safety
        // let semaphore = DispatchSemaphore(value: 0)
        var result: [Float] = []
        let embeddingSemaphore = DispatchSemaphore(value: 0)
        queue.async {
            do {
                result = try self.tensorFlowManager.extractFaceEmbeddings(from: image)
            } catch {
                print("Error extracting embeddings: \(error)")
                result = []
            }
            embeddingSemaphore.signal()
        }
        
        // Wait for completion with timeout
        _ = embeddingSemaphore.wait(timeout: .now() + 30.0) // 30 second timeout
        return result
    }
    
    func getStoredEmbeddings(matching embeddings: [Float], limit: Int) -> [EmbeddingResult] {
        var results: [EmbeddingResult] = []
        
        for (imagePath, storedEmbedding) in storedEmbeddings {
            let similarity = tensorFlowManager.calculateSimilarity(embeddings1: embeddings, embeddings2: storedEmbedding)
            
            // Create a placeholder result - you'll need to store more metadata
            let result = EmbeddingResult(
                providedFacePath: "", // You'll need to store this
                matchedFacePath: imagePath,
                providedImagePath: "", // You'll need to store this
                matchedImagePath: imagePath,
                similarityScore: similarity,
                processingTime: 0.0 // You'll need to store this
            )
            
            results.append(result)
        }
        
        // Sort by similarity score and return top results
        return results.sorted { $0.similarityScore > $1.similarityScore }.filter { $0.similarityScore > 0.5 }.map { $0 }
    }
    
    func storeEmbedding(
        _ type: String,
        _ galleryImagePath: String,
        _ galleryFacePath: String,
        _ providedImagePath: String,
        _ providedFacePath: String,
        _ embeddings: [Float],
        _ processingTime: TimeInterval
    ) {
        // Store embeddings with metadata
        let key = "\(galleryImagePath)_\(galleryFacePath)"
        storedEmbeddings[key] = embeddings
        do {
            try SharedObjectBoxManager.saveImageEmbedding(ImageEmbedding(name: "", galleryFacePath: galleryFacePath, galleryImagePath: galleryImagePath, providedImagePath: providedImagePath, providedFacePath: providedFacePath, embeddings: embeddings, createdAt: Date()))
            print(
                "saved to object box"
            )
        }
        catch {
            print("error saving to object box: \(error)")
        }
            // You might want to persist this to disk or database
        print("Stored embeddings for: \(key)")
    }
    
    func removeEmbeddings() {
        storedEmbeddings.removeAll()
        print("Cleared all stored embeddings")
    }
    
    func cleanup() {
        tensorFlowManager.cleanup()
        removeEmbeddings()
    }
}

struct EmbeddingResult {
    let providedFacePath: String
    let matchedFacePath: String
    let providedImagePath: String
    let matchedImagePath: String
    let similarityScore: Float
    let processingTime: TimeInterval
}


final class BoundedBlockingQueue<T> {
    private var queue: [T] = []
    private let capacity: Int
    private let accessQueue = DispatchQueue(label: "BoundedBlockingQueue.Access", attributes: .concurrent)

    private let itemsSemaphore: DispatchSemaphore
    private let spaceSemaphore: DispatchSemaphore

    init(capacity: Int) {
        self.capacity = capacity
        self.itemsSemaphore = DispatchSemaphore(value: 0)
        self.spaceSemaphore = DispatchSemaphore(value: capacity)
    }

    func enqueue(_ item: T) {
        spaceSemaphore.wait() // Wait for space
        accessQueue.async(flags: .barrier) {
            self.queue.append(item)
            self.itemsSemaphore.signal() // Signal new item
        }
    }

    func dequeue(timeout: DispatchTime = .distantFuture) -> T? {
        guard itemsSemaphore.wait(timeout: timeout) == .success else {
            return nil // Timed out waiting for item
        }

        var item: T?
        accessQueue.sync(flags: .barrier) {
            item = self.queue.removeFirst()
            spaceSemaphore.signal() // Signal space available
        }
        return item
    }

    var isEmpty: Bool {
        var result = false
        accessQueue.sync {
            result = queue.isEmpty
        }
        return result
    }
}
