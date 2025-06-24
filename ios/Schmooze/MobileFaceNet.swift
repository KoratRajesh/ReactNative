import Foundation
import UIKit
import Vision
import Photos
import CoreML
import TensorFlowLiteC

@objc(MobileFaceNet)
class MobileFaceNet: RCTEventEmitter {
    
    private var hasListeners = false
    private let processingQueue = DispatchQueue(label: "face-comparison", qos: .userInitiated)
    
    // TensorFlow Lite model constants - matching Android exactly
    private static let MODEL_FILE = "facenet_512.tflite"
    private static let INPUT_IMAGE_SIZE = 160
    private static let EMBEDDING_SIZE = 512
    
    private var interpreter: OpaquePointer?
    
    override init() {
        super.init()
        setupTensorFlowLite()
    }
    
    private func setupTensorFlowLite() {
        guard let modelPath = Bundle.main.path(forResource: "facenet_512", ofType: "tflite") else {
            print("❌ facenet_512.tflite model not found in bundle")
            return
        }
        
        // Create interpreter using C API
        let options = TfLiteInterpreterOptionsCreate()
        TfLiteInterpreterOptionsSetNumThreads(options, 4)
        
        interpreter = TfLiteInterpreterCreate(TfLiteModelCreateFromFile(modelPath), options)
        
        if interpreter != nil {
            let status = TfLiteInterpreterAllocateTensors(interpreter)
            if status == kTfLiteOk {
                print("✅ TensorFlow Lite model loaded successfully")
            } else {
                print("❌ Failed to allocate tensors: \(status)")
                TfLiteInterpreterDelete(interpreter)
                interpreter = nil
            }
        }
        
        TfLiteInterpreterOptionsDelete(options)
    }
    
    deinit {
        if let interpreter = interpreter {
            TfLiteInterpreterDelete(interpreter)
        }
    }
    
    // MARK: - RCTEventEmitter overrides
    
    override func supportedEvents() -> [String] {
        return [
            "FaceComparisonStarted",
            "FaceComparisonProgress", 
            "FaceComparisonCompleted",
            "FaceComparisonError"
        ]
    }
    
    override func startObserving() {
        hasListeners = true
    }
    
    override func stopObserving() {
        hasListeners = false
    }
    
    // MARK: - React Methods
    
    @objc
    func compare(_ imagePath: String, resolve: @escaping RCTPromiseResolveBlock, reject: @escaping RCTPromiseRejectBlock) {
        
        processingQueue.async { [weak self] in
            guard let self = self else { return }
            
            Task {
                do {
                    let startTime = CFAbsoluteTimeGetCurrent()
                    
                    // Load provided image
                    guard let providedImage = self.loadImage(from: imagePath) else {
                        DispatchQueue.main.async {
                            reject("INVALID_IMAGE", "Could not load provided image", nil)
                        }
                        return
                    }
                    
                    // Extract face embeddings from provided image
                    let providedFaceResult = try await self.detectAndCropFace(from: providedImage)
                    guard let providedFaceEmbeddings = providedFaceResult.embeddings,
                          let providedFacePath = providedFaceResult.facePath else {
                        DispatchQueue.main.async {
                            reject("NO_FACE_DETECTED", "No face detected in provided image", nil)
                        }
                        return
                    }
                    
                    // Get gallery images
                    let galleryStart = CFAbsoluteTimeGetCurrent()
                    let galleryImages = try await self.getGalleryImages()
                    let galleryTime = CFAbsoluteTimeGetCurrent() - galleryStart
                    
                    // Emit started event
                    if self.hasListeners {
                        DispatchQueue.main.async {
                            self.sendEvent(withName: "FaceComparisonStarted", body: [
                                "totalImages": galleryImages.count
                            ])
                        }
                    }
                    
                    let dbStart = CFAbsoluteTimeGetCurrent()
                    var comparisonResults: [[String: Any]] = []
                    var processedCount = 0
                    
                    // Process gallery images
                    for (index, galleryImageAsset) in galleryImages.enumerated() {
                        await autoreleasepool {
                            do {
                                if let galleryImage = try self.loadImageFromAsset(galleryImageAsset) {
                                    if let result = try await self.processGalleryImage(
                                        galleryImage: galleryImage,
                                        galleryAsset: galleryImageAsset,
                                        providedFaceEmbeddings: providedFaceEmbeddings,
                                        providedImagePath: imagePath,
                                        providedFacePath: providedFacePath,
                                        index: index
                                    ) {
                                        comparisonResults.append(result)
                                    }
                                }
                            } catch {
                                print("Error processing gallery image \(index): \(error)")
                            }
                            
                            processedCount += 1
                            
                            // Emit progress
                            if self.hasListeners && processedCount % 50 == 0 {
                                DispatchQueue.main.async {
                                    self.sendEvent(withName: "FaceComparisonProgress", body: [
                                        "data": comparisonResults,
                                        "progressData": [
                                            "totalImagesProcessed": processedCount,
                                            "totalImages": galleryImages.count
                                        ]
                                    ])
                                }
                            }
                        }
                    }
                    
                    let dbTime = CFAbsoluteTimeGetCurrent() - dbStart
                    let totalTime = CFAbsoluteTimeGetCurrent() - startTime
                    
                    let result: [String: Any] = [
                        "data": comparisonResults,
                        "timeTakenToScanGalleryInSec": String(format: "%.2f", galleryTime),
                        "timeTakenToGetDataFromDbInSec": String(format: "%.2f", dbTime),
                        "time": String(format: "%.2f", totalTime),
                        "totalImagesProcessed": String(processedCount)
                    ]
                    
                    // Emit completed event
                    if self.hasListeners {
                        DispatchQueue.main.async {
                            self.sendEvent(withName: "FaceComparisonCompleted", body: result)
                        }
                    }
                    
                    DispatchQueue.main.async {
                        resolve(result)
                    }
                    
                } catch {
                    DispatchQueue.main.async {
                        if self.hasListeners {
                            self.sendEvent(withName: "FaceComparisonError", body: [
                                "error": error.localizedDescription
                            ])
                        }
                        reject("COMPARISON_FAILED", error.localizedDescription, error)
                    }
                }
            }
        }
    }
    
    @objc
    func testFaceDetection(_ imagePath: String, resolve: @escaping RCTPromiseResolveBlock, reject: @escaping RCTPromiseRejectBlock) {
        
        processingQueue.async { [weak self] in
            guard let self = self else { return }
            
            Task {
                do {
                    guard let image = self.loadImage(from: imagePath) else {
                        DispatchQueue.main.async {
                            reject("INVALID_IMAGE", "Could not load image", nil)
                        }
                        return
                    }
                    
                    let result = try await self.detectAndCropFace(from: image)
                    let photoQuality = self.analyzePhotoQuality(image: image, face: result.face)
                    
                    DispatchQueue.main.async {
                        resolve(photoQuality)
                    }
                    
                } catch {
                    DispatchQueue.main.async {
                        reject("FACE_DETECTION_FAILED", error.localizedDescription, error)
                    }
                }
            }
        }
    }
}

// MARK: - Face Detection and Processing

extension MobileFaceNet {
    
    private struct FaceDetectionResult {
        let face: VNFaceObservation?
        let embeddings: [Float]?
        let facePath: String?
        let croppedImage: UIImage?
    }
    
    private func detectAndCropFace(from image: UIImage) async throws -> FaceDetectionResult {
        return try await withCheckedThrowingContinuation { continuation in
            
            guard let cgImage = image.cgImage else {
                continuation.resume(throwing: NSError(domain: "MobileFaceNet", code: -1, userInfo: [NSLocalizedDescriptionKey: "Could not get CGImage"]))
                return
            }
            
            let request = VNDetectFaceRectanglesRequest { request, error in
                if let error = error {
                    continuation.resume(throwing: error)
                    return
                }
                
                guard let observations = request.results as? [VNFaceObservation],
                      let face = observations.first else {
                    continuation.resume(returning: FaceDetectionResult(face: nil, embeddings: nil, facePath: nil, croppedImage: nil))
                    return
                }
                
                // Crop face
                let croppedImage = self.cropFace(from: image, faceObservation: face)
                
                // Generate embeddings (simplified - in real implementation you'd use a face recognition model)
                let embeddings = self.generateFaceEmbeddings(from: croppedImage ?? image)
                
                // Save cropped face
                var facePath: String? = nil
                if let croppedImage = croppedImage {
                    facePath = self.saveBitmapToLocal(image: croppedImage)
                }
                
                let result = FaceDetectionResult(
                    face: face,
                    embeddings: embeddings,
                    facePath: facePath,
                    croppedImage: croppedImage
                )
                
                continuation.resume(returning: result)
            }
            
            let handler = VNImageRequestHandler(cgImage: cgImage, options: [:])
            do {
                try handler.perform([request])
            } catch {
                continuation.resume(throwing: error)
            }
        }
    }
    
    private func cropFace(from image: UIImage, faceObservation: VNFaceObservation) -> UIImage? {
        guard let cgImage = image.cgImage else { return nil }
        
        let imageSize = CGSize(width: cgImage.width, height: cgImage.height)
        
        // Convert normalized coordinates to image coordinates
        let faceRect = VNImageRectForNormalizedRect(faceObservation.boundingBox, Int(imageSize.width), Int(imageSize.height))
        
        // Add padding
        let padding: CGFloat = 50
        let paddedRect = CGRect(
            x: max(0, faceRect.origin.x - padding),
            y: max(0, faceRect.origin.y - padding),
            width: min(imageSize.width - max(0, faceRect.origin.x - padding), faceRect.width + 2 * padding),
            height: min(imageSize.height - max(0, faceRect.origin.y - padding), faceRect.height + 2 * padding)
        )
        
        guard let croppedCGImage = cgImage.cropping(to: paddedRect) else { return nil }
        
        return UIImage(cgImage: croppedCGImage)
    }
    
    private func generateFaceEmbeddings(from image: UIImage) -> [Float] {
        guard let interpreter = self.interpreter else {
            print("❌ TensorFlow Lite interpreter not available")
            return []
        }
        
        // Scale bitmap to 160x160 (exact same as Android)
        let scaledImage = image.resized(to: CGSize(width: MobileFaceNet.INPUT_IMAGE_SIZE, height: MobileFaceNet.INPUT_IMAGE_SIZE))
        
        // Normalize image exactly like Android: (pixel - 127.5) / 128.0
        guard let normalizedData = normalizeImage(scaledImage) else {
            print("❌ Failed to normalize image")
            return []
        }
        
        // Get input tensor
        let inputTensor = TfLiteInterpreterGetInputTensor(interpreter, 0)
        guard inputTensor != nil else {
            print("❌ Failed to get input tensor")
            return []
        }
        
        // Copy input data
        let inputData = Data(bytes: normalizedData, count: normalizedData.count * MemoryLayout<Float>.size)
        let copyStatus = inputData.withUnsafeBytes { bytes in
            TfLiteTensorCopyFromBuffer(inputTensor, bytes.bindMemory(to: UInt8.self).baseAddress, inputData.count)
        }
        
        guard copyStatus == kTfLiteOk else {
            print("❌ Failed to copy input data: \(copyStatus)")
            return []
        }
        
        // Run inference
        let invokeStatus = TfLiteInterpreterInvoke(interpreter)
        guard invokeStatus == kTfLiteOk else {
            print("❌ Failed to invoke interpreter: \(invokeStatus)")
            return []
        }
        
        // Get output tensor
        let outputTensor = TfLiteInterpreterGetOutputTensor(interpreter, 0)
        guard outputTensor != nil else {
            print("❌ Failed to get output tensor")
            return []
        }
        
        // Read output data
        let outputData = TfLiteTensorData(outputTensor)
        let outputSize = TfLiteTensorByteSize(outputTensor)
        
        var embeddings = [Float](repeating: 0, count: MobileFaceNet.EMBEDDING_SIZE)
        embeddings.withUnsafeMutableBytes { bytes in
            memcpy(bytes.baseAddress, outputData, outputSize)
        }
        
        // L2 normalize the embeddings (exactly like Android)
        let normalizedEmbeddings = l2Normalize(embeddings)
        
        return normalizedEmbeddings
    }
    
    // Exact same normalization as Android: (pixel - 127.5) / 128.0
    private func normalizeImage(_ image: UIImage) -> [Float]? {
        guard let cgImage = image.cgImage else { return nil }
        
        let width = MobileFaceNet.INPUT_IMAGE_SIZE
        let height = MobileFaceNet.INPUT_IMAGE_SIZE
        
        let colorSpace = CGColorSpaceCreateDeviceRGB()
        let bytesPerPixel = 4
        let bytesPerRow = bytesPerPixel * width
        let bitsPerComponent = 8
        
        var pixelData = [UInt8](repeating: 0, count: width * height * bytesPerPixel)
        
        let context = CGContext(
            data: &pixelData,
            width: width,
            height: height,
            bitsPerComponent: bitsPerComponent,
            bytesPerRow: bytesPerRow,
            space: colorSpace,
            bitmapInfo: CGImageAlphaInfo.noneSkipLast.rawValue
        )
        
        context?.draw(cgImage, in: CGRect(x: 0, y: 0, width: width, height: height))
        
        // FaceNet-512 normalization parameters (exactly like Android)
        let imageMean: Float = 127.5
        let imageStd: Float = 128.0
        
        var normalizedPixels = [Float]()
        normalizedPixels.reserveCapacity(width * height * 3)
        
        for y in 0..<height {
            for x in 0..<width {
                let pixelIndex = (y * width + x) * bytesPerPixel
                
                let r = Float(pixelData[pixelIndex])
                let g = Float(pixelData[pixelIndex + 1])
                let b = Float(pixelData[pixelIndex + 2])
                
                // Apply exact same normalization as Android
                normalizedPixels.append((r - imageMean) / imageStd)
                normalizedPixels.append((g - imageMean) / imageStd)
                normalizedPixels.append((b - imageMean) / imageStd)
            }
        }
        
        return normalizedPixels
    }
    
    // Exact same L2 normalization as Android
    private func l2Normalize(_ embeddings: [Float]) -> [Float] {
        let epsilon: Double = 1e-10
        
        // Calculate square sum
        var squareSum: Double = 0
        for value in embeddings {
            squareSum += Double(value * value)
        }
        
        // Calculate norm
        let norm = sqrt(max(squareSum, epsilon))
        
        // Normalize
        return embeddings.map { Float(Double($0) / norm) }
    }
    
    private func calculateSimilarity(embeddings1: [Float], embeddings2: [Float]) -> Float {
        guard embeddings1.count == embeddings2.count else { return -1 }
        
        // Calculate cosine similarity
        var dotProduct: Float = 0
        var norm1: Float = 0
        var norm2: Float = 0
        
        for i in 0..<embeddings1.count {
            dotProduct += embeddings1[i] * embeddings2[i]
            norm1 += embeddings1[i] * embeddings1[i]
            norm2 += embeddings2[i] * embeddings2[i]
        }
        
        let similarity = dotProduct / (sqrt(norm1) * sqrt(norm2))
        return max(0, (1 - similarity) / 2) // Convert to distance (0-1, lower is better)
    }
}

// MARK: - Gallery Access

extension MobileFaceNet {
    
    private func getGalleryImages() async throws -> [PHAsset] {
        return try await withCheckedThrowingContinuation { continuation in
            
            let authStatus = PHPhotoLibrary.authorizationStatus(for: .readWrite)
            
            if authStatus == .authorized || authStatus == .limited {
                self.fetchGalleryImages { assets in
                    continuation.resume(returning: assets)
                }
            } else {
                PHPhotoLibrary.requestAuthorization(for: .readWrite) { status in
                    if status == .authorized || status == .limited {
                        self.fetchGalleryImages { assets in
                            continuation.resume(returning: assets)
                        }
                    } else {
                        continuation.resume(throwing: NSError(domain: "MobileFaceNet", code: -2, userInfo: [NSLocalizedDescriptionKey: "Photo library access denied"]))
                    }
                }
            }
        }
    }
    
    private func fetchGalleryImages(completion: @escaping ([PHAsset]) -> Void) {
        let fetchOptions = PHFetchOptions()
        fetchOptions.sortDescriptors = [NSSortDescriptor(key: "modificationDate", ascending: false)]
        fetchOptions.fetchLimit = 3000
        fetchOptions.predicate = NSPredicate(format: "mediaType == %d", PHAssetMediaType.image.rawValue)
        
        let assets = PHAsset.fetchAssets(with: fetchOptions)
        var imageAssets: [PHAsset] = []
        
        assets.enumerateObjects { asset, _, _ in
            imageAssets.append(asset)
        }
        
        completion(imageAssets)
    }
    
    private func loadImageFromAsset(_ asset: PHAsset) throws -> UIImage? {
        var resultImage: UIImage?
        var error: Error?
        let semaphore = DispatchSemaphore(value: 0)
        
        let options = PHImageRequestOptions()
        options.isSynchronous = true
        options.deliveryMode = .highQualityFormat
        options.resizeMode = .fast
        
        PHImageManager.default().requestImage(
            for: asset,
            targetSize: CGSize(width: 512, height: 512),
            contentMode: .aspectFit,
            options: options
        ) { image, info in
            resultImage = image
            if let info = info, let err = info[PHImageErrorKey] as? Error {
                error = err
            }
            semaphore.signal()
        }
        
        semaphore.wait()
        
        if let error = error {
            throw error
        }
        
        return resultImage
    }
}

// MARK: - Image Processing

extension MobileFaceNet {
    
    private func processGalleryImage(
        galleryImage: UIImage,
        galleryAsset: PHAsset,
        providedFaceEmbeddings: [Float],
        providedImagePath: String,
        providedFacePath: String,
        index: Int
    ) throws -> [String: Any]? {
        
        let processStart = CFAbsoluteTimeGetCurrent()
        
        // Detect face in gallery image
        let galleryFaceResult = try await detectAndCropFace(from: galleryImage)
        
        guard let galleryFaceEmbeddings = galleryFaceResult.embeddings,
              let galleryFacePath = galleryFaceResult.facePath else {
            return nil // No face detected
        }
        
        // Calculate similarity
        let similarity = calculateSimilarity(embeddings1: providedFaceEmbeddings, embeddings2: galleryFaceEmbeddings)
        
        // Analyze photo quality
        let photoQuality = analyzePhotoQuality(image: galleryImage, face: galleryFaceResult.face)
        
        let processTime = CFAbsoluteTimeGetCurrent() - processStart
        
        // Get image path
        let imagePath = getAssetPath(asset: galleryAsset) ?? ""
        
        return [
            "providedImagePath": providedImagePath,
            "matchedImagePath": imagePath,
            "providedFacePath": providedFacePath,
            "matchedFacePath": galleryFacePath,
            "score": String(format: "%.4f", similarity),
            "timeTakenToProcessEachImageInSec": String(format: "%.4f", processTime),
            "photoQuality": photoQuality
        ]
    }
    
    private func analyzePhotoQuality(image: UIImage, face: VNFaceObservation?) -> [String: Any] {
        guard let face = face else {
            return [
                "totalScore": 0,
                "faceDetected": 0,
                "faceSize": 0,
                "faceCentering": 0,
                "brightness": 0,
                "sharpness": 0
            ]
        }
        
        // Calculate various quality metrics
        let faceSize = calculateFaceSize(face: face, imageSize: image.size)
        let faceCentering = calculateFaceCentering(face: face)
        let brightness = calculateBrightness(image: image)
        let sharpness = calculateSharpness(image: image)
        
        let totalScore = (faceSize + faceCentering + brightness + sharpness) / 4.0
        
        return [
            "totalScore": Int(totalScore * 100),
            "faceDetected": 100,
            "faceSize": Int(faceSize * 100),
            "faceCentering": Int(faceCentering * 100),
            "brightness": Int(brightness * 100),
            "sharpness": Int(sharpness * 100)
        ]
    }
    
    private func calculateFaceSize(face: VNFaceObservation, imageSize: CGSize) -> Float {
        let faceArea = face.boundingBox.width * face.boundingBox.height
        let imageArea = Float(1.0) // Normalized coordinates
        let ratio = Float(faceArea / imageArea)
        return min(1.0, ratio * 10) // Scale to 0-1
    }
    
    private func calculateFaceCentering(face: VNFaceObservation) -> Float {
        let centerX = face.boundingBox.midX
        let centerY = face.boundingBox.midY
        let distanceFromCenter = sqrt(pow(centerX - 0.5, 2) + pow(centerY - 0.5, 2))
        return Float(max(0, 1 - distanceFromCenter * 2))
    }
    
    private func calculateBrightness(image: UIImage) -> Float {
        guard let cgImage = image.cgImage else { return 0.5 }
        
        // Simplified brightness calculation
        let colorSpace = CGColorSpaceCreateDeviceGray()
        let context = CGContext(data: nil, width: 1, height: 1, bitsPerComponent: 8, bytesPerRow: 1, space: colorSpace, bitmapInfo: 0)
        
        context?.draw(cgImage, in: CGRect(x: 0, y: 0, width: 1, height: 1))
        
        guard let data = context?.data else { return 0.5 }
        let brightness = data.load(as: UInt8.self)
        
        return Float(brightness) / 255.0
    }
    
    private func calculateSharpness(image: UIImage) -> Float {
        // Simplified sharpness calculation
        // In a real implementation, you'd use Laplacian or other edge detection
        return 0.7 // Placeholder
    }
}

// MARK: - Utility Methods

extension MobileFaceNet {
    
    private func loadImage(from path: String) -> UIImage? {
        let cleanPath = path.replacingOccurrences(of: "file://", with: "")
        return UIImage(contentsOfFile: cleanPath)
    }
    
    private func saveBitmapToLocal(image: UIImage) -> String? {
        let documentsDirectory = FileManager.default.urls(for: .documentDirectory, in: .userDomainMask).first!
        let fileName = "face_\(UUID().uuidString).jpg"
        let fileURL = documentsDirectory.appendingPathComponent(fileName)
        
        guard let data = image.jpegData(compressionQuality: 0.8) else { return nil }
        
        do {
            try data.write(to: fileURL)
            return fileURL.path
        } catch {
            print("Error saving image: \(error)")
            return nil
        }
    }
    
    private func getAssetPath(asset: PHAsset) -> String? {
        // This is a simplified version - getting the actual file path from PHAsset is complex
        return "content://\(asset.localIdentifier)"
    }
}

// MARK: - Helper Extensions

extension UIImage {
    func resized(to size: CGSize) -> UIImage {
        return UIGraphicsImageRenderer(size: size).image { _ in
            draw(in: CGRect(origin: .zero, size: size))
        }
    }
}

extension Data {
    func toArray<T>(type: T.Type) -> [T] where T: ExpressibleByIntegerLiteral {
        var array = Array<T>(repeating: 0, count: self.count / MemoryLayout<T>.stride)
        _ = array.withUnsafeMutableBytes { copyBytes(to: $0) }
        return array
    }
}

// MARK: - React Native Module Registration

@objc(MobileFaceNetModule)
class MobileFaceNetModule: NSObject {
    
    @objc
    static func requiresMainQueueSetup() -> Bool {
        return false
    }
    
    @objc
    func constantsToExport() -> [AnyHashable: Any] {
        return [:]
    }
} 