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
  private var dbHelper: ImageProcessingDbHelper?
  private let dbHelperLock = NSLock() // For thread-safe database operations

  
  // MARK: - Producer-Consumer Architecture
  private var taskQueue: BoundedBlockingQueue<ImageProcessingTask>?
  private var resultQueue: DispatchQueue?
  private var processingGroup: DispatchGroup?
  private var shouldStopProcessing = false
  
  // MARK: - Cancellation and State Tracking
  private var _isComparisonRunning = false
  private var shouldCancelComparison = false
  private let comparisonStateLock = NSLock()
  private var currentProducerTasks: [DispatchWorkItem] = []
  private var currentConsumerTasks: [DispatchWorkItem] = []
  private var currentResultProcessorTask: DispatchWorkItem?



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
      setupMobileFaceNet()
      setupObjectBox()
      setupImageProcessingDb()
  }
    

    // MARK: - Callbacks
    var onChange: (([String]) -> Void)?
    var onProgress: (([String: Any]) -> Void)?

  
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
  
  private func setupImageProcessingDb() {
    dbHelper = ImageProcessingDbHelper()
    print(">>ImageProcessingDbHelper initialized successfully")
  }
private func emitProgressEvent(eventName: String, data: [String: Any]) {
    do {
        print(">>emitProgressEvent--Emitting event: \(eventName) with data: \(data)")
        
        // Send event through the progress callback
        if eventName == "FaceComparisonProgress" {
            onProgress?(data)
        }
        
    } catch {
        print(">>emitProgressEvent--Error emitting progress event: \(error.localizedDescription)")
        print(error)
    }
}
    
    func isFaceAvailable(imagePath: String) -> Bool {
        do {
            // Load the image
            guard let image = loadImage(from: imagePath) else {
                print("Failed to load image from path: \(imagePath)")
                return false
            }
            
            // Detect and crop face
            guard let (_, _) = detectAndCropFace(from: image) else {
                print("No face detected in image: \(imagePath)")
                return false
            }
            return true
        } catch {
            print("Error checking face availability: \(error)")
            return false
        }
    }
    
    func saveImageToLocal(image: UIImage, fileName: String) -> String? {
        // Get the temporary directory path
        let temporaryDirectory = NSTemporaryDirectory()
        let filePath = temporaryDirectory.appending(fileName)
        
        // Determine the file extension to decide how to save
        let lowercasedFileName = fileName.lowercased()
        do {
            if lowercasedFileName.hasSuffix(".png") {
                // Save as PNG to preserve original format
                guard let pngData = image.pngData() else {
                    print("Failed to convert image to PNG data")
                    return nil
                }
                try pngData.write(to: URL(fileURLWithPath: filePath))
                print("Saved PNG image to: \(filePath)")
                return filePath
            } else if lowercasedFileName.hasSuffix(".heic") || lowercasedFileName.hasSuffix(".heif") {
                // Save as HEIC/HEIF if supported
                if #available(iOS 17.0, *) {
                    if #available(iOS 11.0, *), let heicData = image.heicData() {
                        try heicData.write(to: URL(fileURLWithPath: filePath))
                        print("Saved HEIC image to: \(filePath)")
                        return filePath
                    } else {
                        print("HEIC not supported, falling back to JPEG")
                        // Fall back to JPEG if HEIC is not available
                        guard let jpegData = image.jpegData(compressionQuality: 1.0) else {
                            print("Failed to convert image to JPEG data")
                            return nil
                        }
                        let jpegFilePath = temporaryDirectory.appending(fileName.replacingOccurrences(of: ".heic", with: ".jpg").replacingOccurrences(of: ".heif", with: ".jpg"))
                        try jpegData.write(to: URL(fileURLWithPath: jpegFilePath))
                        print("Saved JPEG image to: \(jpegFilePath)")
                        return jpegFilePath
                    }
                } else {
                    
                }
            } else if lowercasedFileName.hasSuffix(".jpg") || lowercasedFileName.hasSuffix(".jpeg") {
                // Save as JPEG
                guard let jpegData = image.jpegData(compressionQuality: 1.0) else {
                    print("Failed to convert image to JPEG data")
                    return nil
                }
                try jpegData.write(to: URL(fileURLWithPath: filePath))
                print("Saved JPEG image to: \(filePath)")
                return filePath
            } else {
                print("Unsupported file extension for fileName: \(fileName)")
                return nil
            }
        } catch {
            print("Failed to save image: \(error.localizedDescription)")
            return nil
        }
        return "something went wrong"
    }

  
  // MARK: - TurboModule Methods
    func expirePhotoPickerCache() {
        dbHelperLock.lock()
        dbHelper?.clearProcessedImagesTable()
        dbHelperLock.unlock()
        clearObjectBoxDatabase()
        print(">>Photo picker cache expired successfully")
    }
    
    func clearObjectBoxDatabase() {
        do {
            try SharedObjectBoxManager.clearAllData()
            print(">>ObjectBox database cleared successfully")
        } catch {
            print(">>Error clearing ObjectBox database: \(error)")
        }
    }
    
    // MARK: - Comparison Control Methods
    
    /**
     * Check if face comparison is currently running
     */
    func isComparisonRunning() -> Bool {
        comparisonStateLock.lock()
        defer { comparisonStateLock.unlock() }
        return _isComparisonRunning
    }
    
    /**
     * Stops all ongoing operations started by the compare method
     */
    func stopComparison() {
        print(">>stopComparison called - attempting to cancel all ongoing operations")
        
        comparisonStateLock.lock()
        defer { comparisonStateLock.unlock() }
        
        // Set cancellation flags
        shouldCancelComparison = true
        shouldStopProcessing = true
        
        // Cancel all current dispatch work items
        currentProducerTasks.forEach { workItem in
            if !workItem.isCancelled {
                workItem.cancel()
            }
        }
        
        currentConsumerTasks.forEach { workItem in
            if !workItem.isCancelled {
                workItem.cancel()
            }
        }
        
        if let resultProcessorTask = currentResultProcessorTask, !resultProcessorTask.isCancelled {
            resultProcessorTask.cancel()
        }
        
        // Clear work item arrays
        currentProducerTasks.removeAll()
        currentConsumerTasks.removeAll()
        currentResultProcessorTask = nil
        
        // Clear queues to unblock waiting operations
        taskQueue?.clear()
        
        // Signal all semaphores to unblock waiting threads
        for _ in 0..<10 { // Signal multiple times to ensure all waiters are unblocked
            taskAvailableSemaphore.signal()
            resultAvailableSemaphore.signal()
        }
        
        // Reset state
        _isComparisonRunning = false
        
        // Emit cancellation event
        let cancelData: [String: Any] = [
            "status": "cancelled",
            "message": "Face comparison was cancelled"
        ]
        emitProgressEvent(eventName: "FaceComparisonCancelled", data: cancelData)
        
        print(">>stopComparison completed successfully")
    }
    
    /**
     * Reset cancellation state (called at start of new comparison)
     */
    private func resetCancellationState() {
        comparisonStateLock.lock()
        defer { comparisonStateLock.unlock() }
        
        shouldCancelComparison = false
        shouldStopProcessing = false
        currentProducerTasks.removeAll()
        currentConsumerTasks.removeAll()
        currentResultProcessorTask = nil
    }
  func compare(providedImagePath: String) -> [String: Any] {
      // Check if comparison is already running
      comparisonStateLock.lock()
      if _isComparisonRunning {
          comparisonStateLock.unlock()
          return buildErrorResponse(error: "Face comparison is already in progress. Please wait for it to complete or call stopComparison() to cancel.")
      }
      _isComparisonRunning = true
      comparisonStateLock.unlock()
      
      // Ensure state is reset when function exits (equivalent to finally)
      defer {
          comparisonStateLock.lock()
          _isComparisonRunning = false
          comparisonStateLock.unlock()
      }
      
      // Reset cancellation state
      resetCancellationState()
      
      do {
          let startTime = Date()
          
          // Process input image first
          guard let image = loadImage(from: providedImagePath) else {
              print("Failed to load image from path: \(providedImagePath)")
              return buildErrorResponse(error: "Failed to load image")
          }
          
          // Detect and crop face
          guard let (faceBitmap, _) = detectAndCropFace(from: image) else {
              print("No face detected in input image")
              return buildErrorResponse(error: "No face detected in input image")
          }
          
          // Get embeddings for the provided face
          guard let mobileFaceNet = mobileFaceNet else {
              print("MobileFaceNet not initialized")
              return buildErrorResponse(error: "MobileFaceNet not initialized")
          }
          
          let providedFaceEmbeddings = mobileFaceNet.getEmbeddings(from: faceBitmap)
          if providedFaceEmbeddings.isEmpty {
              print("Failed to get embeddings for provided face")
              return buildErrorResponse(error: "Failed to get embeddings for provided face")
          }
          
          referenceFaceEmbeddings = providedFaceEmbeddings
          print(">>compare>> providedFaceEmbeddings", providedFaceEmbeddings)
         
          // Get gallery images
          let galleryScanStartTime = Date()
          let imagePathsWithTimestamps = getTopImagePaths()
          let timeTakenToScanGallery = Date().timeIntervalSince(galleryScanStartTime)
          print("Found \(imagePathsWithTimestamps.count) gallery images")
          
          // Initialize producer-consumer architecture
          let config = ProcessingConfig()
          progressTracker = ProgressTracker(totalImages: imagePathsWithTimestamps.count)
          
          // Setup queues
          taskQueue = BoundedBlockingQueue<ImageProcessingTask>(capacity: 200)
          resultQueue = DispatchQueue(label: "com.schmooze.resultQueue", qos: .userInitiated, attributes: .concurrent)
          processingGroup = DispatchGroup()
         
          totalImagesToProcess = imagePathsWithTimestamps.count
          // Start processing
          shouldStopProcessing = false
          startProcessing(
              imagePathsWithTimestamps: imagePathsWithTimestamps,
              providedFaceEmbeddings: providedFaceEmbeddings,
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
          
          var results: [(ImageEmbedding, Double)] = []
          do {
              results = try SharedObjectBoxManager.findSimilarImageEmbeddings(
                  to: providedFaceEmbeddings,
                  maxResults: 10,
                  scoreThreshold: 0.35
              )
          } catch {
              print("Error getting final results from SharedObjectBoxManager: \(error)")
          }
          
          let timeToGetDataFromDb = Date().timeIntervalSince(gettingDataFromDb)
          
          // Build FinalResponse
          let totalTime = Date().timeIntervalSince(startTime)
          let finalResponse = buildFinalResponse(
              results: results,
              totalTime: totalTime,
              totalImagesProcessed: imagePathsWithTimestamps.count,
              timeToGetDataFromDb: timeToGetDataFromDb,
              timeToScanGallery: timeTakenToScanGallery,
              progressTracker: progressTracker
          )
          
          return finalResponse
          
      } catch {
          print("Compare error: \(error)")
          return buildErrorResponse(error: error.localizedDescription)
      }
  }
    
  // MARK: - Producer-Consumer Processing
  private func startProcessing(
      imagePathsWithTimestamps: [(String, Int64)],
      providedFaceEmbeddings: [Float],
      config: ProcessingConfig
  ) {
      guard let processingGroup = processingGroup else { return }
      
      // Clear previous work items
      comparisonStateLock.lock()
      currentProducerTasks.removeAll()
      currentConsumerTasks.removeAll()
      currentResultProcessorTask = nil
      comparisonStateLock.unlock()
      
      // Start producers
      for i in 0..<config.numProducers {
          processingGroup.enter()
          let producerWorkItem = DispatchWorkItem { [weak self] in
              guard let self = self else { return }
              self.produceTasks2(
                  imagePathsWithTimestamps: imagePathsWithTimestamps,
                  producerId: i,
                  numProducers: config.numProducers
              )
              print("producer \(i) completed leaving")
              processingGroup.leave()
          }
          
          comparisonStateLock.lock()
          currentProducerTasks.append(producerWorkItem)
          comparisonStateLock.unlock()
          
          DispatchQueue.global(qos: .userInitiated).async(execute: producerWorkItem)
      }
      
      // Start consumers
      for i in 0..<config.numConsumers {
          processingGroup.enter()
          let consumerWorkItem = DispatchWorkItem { [weak self] in
              guard let self = self else { return }
              self.consumeTasks2(
                  consumerId: i,
                  providedFaceEmbeddings: providedFaceEmbeddings
              )
              print("consumer \(i) completed leaving")
              processingGroup.leave()
          }
          
          comparisonStateLock.lock()
          currentConsumerTasks.append(consumerWorkItem)
          comparisonStateLock.unlock()
          
          DispatchQueue.global(qos: .userInitiated).async(execute: consumerWorkItem)
      }
      
      // Start result processor
      processingGroup.enter()
      let resultProcessorWorkItem = DispatchWorkItem { [weak self] in
          guard let self = self else { return }
          print("processing results")
          self.processResults(providedFaceEmbeddings: providedFaceEmbeddings)
          processingGroup.leave()
      }
      
      comparisonStateLock.lock()
      currentResultProcessorTask = resultProcessorWorkItem
      comparisonStateLock.unlock()
      
      DispatchQueue.global(qos: .userInitiated).async(execute: resultProcessorWorkItem)
  }
  
  private func produceTasks2(
    imagePathsWithTimestamps: [(String, Int64)],
    producerId: Int,
    numProducers: Int
) {
    
    for i in stride(from: producerId, to: imagePathsWithTimestamps.count, by: numProducers) {
        // Check for cancellation
        if shouldCancelComparison || shouldStopProcessing || totalImagesProcessed >= totalImagesToProcess {
            print("Producer \(producerId) stopped due to cancellation or completion")
            break 
        }
        
        let (imagePath, photoTimestamp) = imagePathsWithTimestamps[i]
        
        // Check if image is already processed using cache
        dbHelperLock.lock()
        let isAlreadyProcessed = dbHelper?.isImageProcessed(imagePath) ?? false
        dbHelperLock.unlock()
        
        if isAlreadyProcessed {
            print(">>Skipping already processed image: \(imagePath)")
            totalImagesProcessed += 1
            continue
        }
        
        let task = ImageProcessingTask(
            imagePath: imagePath,
            index: i,
            photoTimestamp: photoTimestamp
        )
        
        // Use bounded queue with timeout
        taskQueue?.enqueue(task)
        
        // Small delay to prevent overwhelming the system
        Thread.sleep(forTimeInterval: 0.01)
    }
    
    print("Producer \(producerId) completed")
}

private func consumeTasks2(consumerId: Int, providedFaceEmbeddings: [Float]) {
    
    while !shouldStopProcessing && !shouldCancelComparison {
        // Check for cancellation before processing
        if shouldCancelComparison || shouldStopProcessing {
            print("Consumer \(consumerId) stopped due to cancellation")
            break
        }
        
        // Get task from bounded queue with timeout
        guard let task = taskQueue?.dequeue(timeout: .now() + 1.0) else {
            print("totalImagesProcessed", totalImagesProcessed,totalImagesToProcess)
            
            if shouldStopProcessing || shouldCancelComparison || totalImagesProcessed >= totalImagesToProcess {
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
            photoTimestamp: task.photoTimestamp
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
private func processImageTask2(_ task: ImageProcessingTask, providedFaceEmbeddings: [Float]) -> (embeddings: [Float], facePath: String, success: Bool, error: String?, photoTimestamp: Int64) {
    
    do {
        guard let image = loadImage(from: task.imagePath) else {
            return ([] , "", false, "Failed to load image", task.photoTimestamp)
        }
        
      
        guard let (faceImage, _) = detectAndCropFace(from: image) else {
            return ([], "", false, "No face detected", task.photoTimestamp)
        }
        
        
        let enhancedFaceImage = enhanceImageWithCoreImage(faceImage)

        guard let mobileFaceNet = mobileFaceNet else {
            return ([], "", false, "FaceNet model not loaded", task.photoTimestamp)
        }
        
        let embeddings = mobileFaceNet.getEmbeddings(from: enhancedFaceImage)
        guard !embeddings.isEmpty else {
            return ([], "", false, "Failed to extract embeddings", task.photoTimestamp)
        }
        
        // Cache the processed image
        dbHelperLock.lock()
        dbHelper?.insertProcessedImage(task.imagePath, timestamp: task.photoTimestamp)
        dbHelperLock.unlock()
        
        return (embeddings, "", true, nil, task.photoTimestamp)
        
    } catch {
        return ([], "", false, error.localizedDescription, task.photoTimestamp)
    }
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
  
    private func getTopImagePaths() -> [(String, Int64)] {
        var imagePaths: [(String, Int64)] = []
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
        
        // Scan all photos
        for i in 0..<allPhotos.count {
            if totalCount >= maxImages { break }
            
            let asset = allPhotos.object(at: i)
            let fileName = asset.value(forKey: "filename") as? String ?? ""
            
            if shouldSkipImage(fileName: fileName) {
                skippedCount += 1
                continue
            }
            
            if !isValidImageFile(fileName: fileName) {
                skippedCount += 1
                continue
            }
            
            // Get the asset identifier as the path and photo timestamp
            let assetPath = "ph://\(asset.localIdentifier)"
            let photoTimestamp = Int64((asset.creationDate?.timeIntervalSince1970 ?? Date().timeIntervalSince1970) * 1000)
            print(">>photoTimestamp:", photoTimestamp)
            imagePaths.append((assetPath, photoTimestamp))
            totalCount += 1
        }
        
        print("Total loaded \(totalCount) images, skipped \(skippedCount) unwanted images")
        print(">>sizeBefore: \(imagePaths.count)")
        
        // Filter out already processed images using database helper
        var filteredImagePaths: [(String, Int64)] = []
        var alreadyProcessedCount = 0
        
        dbHelperLock.lock()
        defer { dbHelperLock.unlock() }
        
        for imagePathWithTimestamp in imagePaths {
            let (imagePath, timestamp) = imagePathWithTimestamp
            if !(dbHelper?.isImageProcessed(imagePath) ?? false) {
                filteredImagePaths.append(imagePathWithTimestamp)
            } else {
                alreadyProcessedCount += 1
            }
        }
        
        print(">>sizeAfter: \(filteredImagePaths.count), already processed: \(alreadyProcessedCount)")
        
        // Sort by timestamp (newest first)
        filteredImagePaths.sort { $0.1 > $1.1 }
        
        return filteredImagePaths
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
      let validExtensions = [".heic", ".jpg", ".jpeg", ".png"]
      return validExtensions.contains { fileName.lowercased().hasSuffix($0) }
  }
  // MARK: - Progress Tracking
  private func buildProgressData(_ tracker: ProgressTracker) -> [String: Any] {
      var progressData: [String: Any] = [
          "totalProcessed": tracker.totalProcessed,
          "successfulProcessed": tracker.successfulProcessed,
          "failedProcessed": tracker.failedProcessed,
          "remainingImages": tracker.remainingImages,
          "progressPercent": tracker.progressPercent,
          "totalImages": tracker.totalImages
      ]
      
      // Add data field with results if available using SharedObjectBoxManager
      if !referenceFaceEmbeddings.isEmpty {
          do {
              let similarEmbeddings = try SharedObjectBoxManager.findSimilarImageEmbeddings(
                  to: referenceFaceEmbeddings,
                  maxResults: 10,
                  scoreThreshold: 0.35
              )
              
              if !similarEmbeddings.isEmpty {
                  let results = similarEmbeddings.map { (embedding, score) in
                      return [
                          "matchedImagePath": embedding.galleryImagePath,
                          "score": String(score),
                          "photoTimestamp": embedding.photoTimestamp,
                          "photoQuality": [:] // Empty map as placeholder
                      ]
                  }
                  progressData["data"] = ["results": results]
              }
          } catch {
              print("Error getting similar embeddings from SharedObjectBoxManager: \(error)")
          }
      }
      
      return progressData
  }
  
  private func processResults(providedFaceEmbeddings: [Float]) {
      while !shouldStopProcessing && !shouldCancelComparison {
          // Check for cancellation before processing
          if shouldCancelComparison || shouldStopProcessing {
              print("Result processor stopped due to cancellation")
              break
          }
          
          // Wait for available result
          if resultAvailableSemaphore.wait(timeout: .now() + 1.0) == .timedOut {
              // Check if we should stop
              if shouldStopProcessing || shouldCancelComparison || totalImagesProcessed >= totalImagesToProcess {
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
                  result.embeddings,
                  result.photoTimestamp,
              )
          }
      }
      print("Result processor completed")
  }
  
  private func buildFinalResponse(
      results: [(ImageEmbedding, Double)],
      totalTime: TimeInterval,
      totalImagesProcessed: Int,
      timeToGetDataFromDb: TimeInterval,
      timeToScanGallery: TimeInterval,
      progressTracker: ProgressTracker?
  ) -> [String: Any] {
      let photoDataArray = results.map { (embedding, score) in
          return [
              "matchedImagePath": embedding.galleryImagePath,
              "score": String(score),
              "timeTakenToProcessEachImageInSec": String(0.0), // Placeholder
              "photoTimestamp": embedding.photoTimestamp,
              "photoQuality": [:] // Placeholder
          ]
      }
      
      var finalResponse: [String: Any] = [
          "time": String(totalTime),
          "totalImagesProcessed": String(totalImagesProcessed),
          "timeTakenToGetDataFromDbInSec": String(timeToGetDataFromDb),
          "timeTakenToScanGalleryInSec": String(timeToScanGallery),
          "data": photoDataArray
      ]
      
      // Add progress tracker data if available
      if let tracker = progressTracker {
          finalResponse["failedProcessed"] = tracker.failedProcessed
          finalResponse["finalProcessedImages"] = tracker.totalProcessed
      }
      
      // Add memory information (placeholders for now)
      finalResponse["finalAvailableMemoryMB"] = "0" // Could be implemented with actual memory check
      finalResponse["finalMemoryUsage"] = "0%" // Could be implemented with actual memory check
      
      return finalResponse
  }
  
  private func buildErrorResponse(error: String) -> [String: Any] {
      return [
          "error": error,
          "data": [],
          "time": "0",
          "totalImagesProcessed": "0",
          "timeTakenToGetDataFromDbInSec": "0",
          "timeTakenToScanGalleryInSec": "0",
          "failedProcessed": 0,
          "finalProcessedImages": 0,
          "finalAvailableMemoryMB": "0",
          "finalMemoryUsage": "0%"
      ]
  }
}


class ImageProcessingTask {
    let imagePath: String
    let index: Int
    let photoTimestamp: Int64
    let timestamp: TimeInterval
    
    init(imagePath: String, index: Int, photoTimestamp: Int64) {
        self.imagePath = imagePath
        self.index = index
        self.photoTimestamp = photoTimestamp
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
    let photoTimestamp: Int64
    
    init(imagePath: String, index: Int, embeddings: [Float], facePath: String, processingTime: TimeInterval, success: Bool, error: String?, photoTimestamp: Int64) {
        self.imagePath = imagePath
        self.index = index
        self.embeddings = embeddings
        self.facePath = facePath
        self.processingTime = processingTime
        self.success = success
        self.error = error
        self.photoTimestamp = photoTimestamp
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
        if (currentPercent-lastEmittedPercent) > 1 {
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
        _ = embeddingSemaphore.wait(timeout: .now() + 30.0)
        return result
    }
    
    
    func storeEmbedding(
        _ type: String,
        _ galleryImagePath: String,
        _ embeddings: [Float],
        _ photoTimestamp: Int64
    ) {
        // Store embeddings with metadata
        let key = galleryImagePath
        storedEmbeddings[key] = embeddings
        do {
            try SharedObjectBoxManager.saveImageEmbedding(ImageEmbedding(name: "", galleryImagePath: galleryImagePath, photoTimestamp: photoTimestamp, embeddings: embeddings, createdAt: Date()))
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
    
}

struct EmbeddingResult {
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
    
    func clear() {
        accessQueue.async(flags: .barrier) {
            let itemCount = self.queue.count
            self.queue.removeAll()
            // Signal space semaphore for each removed item
            for _ in 0..<itemCount {
                self.spaceSemaphore.signal()
            }
        }
    }
}
