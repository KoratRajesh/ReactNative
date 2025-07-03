import Foundation
import TensorFlowLite
//import CoreML
import UIKit
//import Accelerate

class TensorFlowLiteManager {
    private var interpreter: Interpreter?
    private var modelPath: String?
    private var inputShape: [Int] = []
    private var outputShape: [Int] = []
    
    // MARK: - Initialization
    init() {}
    
  func loadModel(modelName: String) throws {
    var modelURL: URL?
    
    // First try to load from this class's bundle
    let currentBundle = Bundle(for: type(of: self))
    modelURL = currentBundle.url(forResource: modelName, withExtension: "tflite")
    
    // If not found, try to find in all available bundles
    if modelURL == nil {
      let bundles = Bundle.allBundles + Bundle.allFrameworks
      for bundle in bundles {
        if let url = bundle.url(forResource: modelName, withExtension: "tflite") {
          modelURL = url
          print("Found model in bundle: \(bundle.bundleIdentifier ?? "unknown")")
          break
        }
      }
    }
    
    // Final fallback: try main bundle
    if modelURL == nil {
      modelURL = Bundle.main.url(forResource: modelName, withExtension: "tflite")
    }
    
    guard let finalModelURL = modelURL else {
      print("Failed to find model \(modelName).tflite in any bundle")
      throw TensorFlowLiteError.modelNotFound
    }
    
    modelPath = finalModelURL.path
    
    // Create interpreter with options
    var options = Interpreter.Options()
    options.threadCount = ProcessInfo.processInfo.processorCount
    
    // Enable Core ML delegate for better performance
    let coreMLDelegate = CoreMLDelegate()
    
    let metalDelegate = MetalDelegate()
    
    var delegates :[Delegate] = []
    
    if coreMLDelegate != nil {
      delegates.append(coreMLDelegate!)
    }
    if metalDelegate != nil {
      delegates.append(metalDelegate)
    }
    
    // Create interpreter
    interpreter = try Interpreter(modelPath: modelPath!,delegates: delegates)
      
   
      // Run inference ...
        
    
        // Get input and output details
    try setupInputOutputShapes()
        
    print("LiteRT model loaded successfully: \(modelName)")
    }
    
    private func setupInputOutputShapes() throws {
        guard let interpreter = interpreter else {
            throw TensorFlowLiteError.interpreterNotInitialized
        }
        
        // Get input details
        let inputCount = try interpreter.inputTensorCount
        if inputCount > 0 {
            let inputTensor = try interpreter.input(at: 0)
            inputShape = inputTensor.shape.dimensions
        }
        
        // Get output details
        let outputCount = try interpreter.outputTensorCount
        if outputCount > 0 {
            let outputTensor = try interpreter.output(at: 0)
            outputShape = outputTensor.shape.dimensions
        }
        
        print("Input shape: \(inputShape)")
        print("Output shape: \(outputShape)")
    }
    
    // MARK: - Image Processing
    func preprocessImage(_ image: UIImage, targetSize: CGSize) -> Data? {
        guard let cgImage = image.cgImage else { return nil }
        
        let width = Int(targetSize.width)
        let height = Int(targetSize.height)
        let channels = 3 // RGB
        
        // Create bitmap context
        let colorSpace = CGColorSpaceCreateDeviceRGB()
        let bitmapInfo = CGBitmapInfo(rawValue: CGImageAlphaInfo.premultipliedLast.rawValue)
        
        guard let context = CGContext(
            data: nil,
            width: width,
            height: height,
            bitsPerComponent: 8,
            bytesPerRow: width * channels,
            space: colorSpace,
            bitmapInfo: bitmapInfo.rawValue
        ) else { return nil }
        
        // Draw image
        context.draw(cgImage, in: CGRect(x: 0, y: 0, width: width, height: height))
        
        guard let data = context.data else { return nil }
        
        // Convert to float array and normalize
        let ptr = data.bindMemory(to: UInt8.self, capacity: width * height * channels)
        var floatData = [Float](repeating: 0, count: width * height * channels)
        
        for i in 0..<(width * height * channels) {
            floatData[i] = Float(ptr[i]) / 255.0
        }
        
        return Data(bytes: floatData, count: floatData.count * MemoryLayout<Float>.size)
    }
    
    // MARK: - Inference
    func runInference(inputData: Data) throws -> [Float] {
        guard let interpreter = interpreter else {
            throw TensorFlowLiteError.interpreterNotInitialized
        }
        
        // Allocate tensors
        try interpreter.allocateTensors()
        
        // Copy input data
        try interpreter.copy(inputData, toInputAt: 0)
        
        // Run inference
        try interpreter.invoke()
        
        // Get output data
        let outputTensor = try interpreter.output(at: 0)
        let outputData = outputTensor.data
        
        // Convert to float array
        let floatCount = outputData.count / MemoryLayout<Float>.size
        let floatArray = outputData.withUnsafeBytes { ptr in
            Array(ptr.bindMemory(to: Float.self).prefix(floatCount))
        }
        
        return floatArray
    }
    
    // MARK: - Face Embedding Extraction
    func extractFaceEmbeddings(from image: UIImage) throws -> [Float] {
        // Preprocess image to match model input size
        let targetSize = CGSize(width: 160, height: 160) // Common face recognition model size
        print("preprocessImage")
        guard let inputData = preprocessImage(image, targetSize: targetSize) else {
            print("Failed to preprocess image")
            throw TensorFlowLiteError.preprocessingFailed
        }
        
        // Run inference
        return try runInference(inputData: inputData)
    }
    
    // MARK: - Similarity Calculation
    func calculateSimilarity(embeddings1: [Float], embeddings2: [Float]) -> Float {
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
        
        let similarity = dotProduct / (sqrt(norm1) * sqrt(norm2))
        return max(0.0, min(1.0, similarity)) // Clamp between 0 and 1
    }
    
    // MARK: - Batch Processing
    func processBatch(images: [UIImage]) throws -> [[Float]] {
        var results: [[Float]] = []
        
        for image in images {
            let embeddings = try extractFaceEmbeddings(from: image)
            results.append(embeddings)
        }
        
        return results
    }
    
    // MARK: - Cleanup
    func cleanup() {
        interpreter = nil
        modelPath = nil
    }
}

// MARK: - Error Types
enum TensorFlowLiteError: Error, LocalizedError {
    case modelNotFound
    case interpreterNotInitialized
    case preprocessingFailed
    case inferenceFailed
    
    var errorDescription: String? {
        switch self {
        case .modelNotFound:
            return "TensorFlow Lite model file not found"
        case .interpreterNotInitialized:
            return "TensorFlow Lite interpreter not initialized"
        case .preprocessingFailed:
            return "Failed to preprocess image"
        case .inferenceFailed:
            return "Inference failed"
        }
    }
}

// MARK: - Extensions for better performance
extension TensorFlowLiteManager {
//    func preprocessImageOptimized(_ image: UIImage, targetSize: CGSize) -> Data? {
//        guard let cgImage = image.cgImage else { return nil }
//        
//        let width = Int(targetSize.width)
//        let height = Int(targetSize.height)
//        let channels = 3
//        
//        // Use vImage for optimized image processing
//        var format = vImage_CGImageFormat(
//            bitsPerComponent: 8,
//            bitsPerPixel: 32,
//            colorSpace: nil,
//            bitmapInfo: CGBitmapInfo(rawValue: CGImageAlphaInfo.premultipliedLast.rawValue),
//            version: 0,
//            decode: nil,
//            renderingIntent: .defaultIntent
//        )
//        
//        var sourceBuffer = vImage_Buffer()
//        var error = vImageBuffer_InitWithCGImage(&sourceBuffer, &format, nil, cgImage, vImage_Flags(kvImageNoFlags))
//        guard error == kvImageNoError else { return nil }
//        
//        defer { free(sourceBuffer.data) }
//        
//        // Create destination buffer
//        let destData = malloc(width * height * channels)
//        defer { free(destData) }
//        
//        var destBuffer = vImage_Buffer(
//            data: destData,
//            height: vImagePixelCount(height),
//            width: vImagePixelCount(width),
//            rowBytes: width * channels
//        )
//        
//        // Scale image
//        error = vImageScale_ARGB8888(&sourceBuffer, &destBuffer, nil, vImage_Flags(kvImageNoFlags))
//        guard error == kvImageNoError else { return nil }
//        
//        // Convert to float array
//        let ptr = destBuffer.data.bindMemory(to: UInt8.self, capacity: width * height * channels)
//        var floatData = [Float](repeating: 0, count: width * height * channels)
//        
//        vDSP_vfltu8(ptr, 1, &floatData, 1, vDSP_Length(width * height * channels))
//        vDSP_vsmul(&floatData, 1, [1.0/255.0], &floatData, 1, vDSP_Length(width * height * channels))
//        
//        return Data(bytes: floatData, count: floatData.count * MemoryLayout<Float>.size)
//    }
} 
