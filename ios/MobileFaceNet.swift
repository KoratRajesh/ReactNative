import Foundation
import UIKit
import React
import TensorFlowLite

@objc(MobileFaceNet)
class MobileFaceNet: NSObject, RCTBridgeModule {
    
    // MARK: - RCTBridgeModule
    static func moduleName() -> String! {
        return "MobileFaceNet"
    }
    
    static func requiresMainQueueSetup() -> Bool {
        return false
    }
    
    // Private properties
    private var interpreter: Interpreter?
    private let modelFileName = "facenet_int_quantized"
    private let inputImageSize = 112
    private let embeddingSize = 128
    
    override init() {
        super.init()
        loadModel()
    }
    
    // MARK: - React Native Methods
    @objc
    func compare(_ bitmap1: String, bitmap2: String, resolver: @escaping RCTPromiseResolveBlock, rejecter: @escaping RCTPromiseRejectBlock) {
        
        guard let interpreter = self.interpreter else {
            rejecter("MODEL_NOT_LOADED", "TensorFlow Lite model not loaded", nil)
            return
        }
        
        guard let image1 = getBitmapFromString(bitmap1),
              let image2 = getBitmapFromString(bitmap2) else {
            rejecter("INVALID_BITMAP", "Failed to decode bitmap from string", nil)
            return
        }
        
        do {
            let similarity = try performComparison(image1: image1, image2: image2, interpreter: interpreter)
            resolver(similarity)
        } catch {
            rejecter("COMPARISON_ERROR", error.localizedDescription, error)
        }
    }
    
    // MARK: - Private Methods
    private func loadModel() {
        guard let modelPath = Bundle.main.path(forResource: modelFileName, ofType: "tflite") else {
            print("Failed to load model file.")
            return
        }
        
        do {
            var options = Interpreter.Options()
            options.threadCount = 4
            interpreter = try Interpreter(modelPath: modelPath, options: options)
            try interpreter?.allocateTensors()
        } catch let error {
            print("Failed to create the interpreter with error: \(error.localizedDescription)")
        }
    }
    
    private func performComparison(image1: UIImage, image2: UIImage, interpreter: Interpreter) throws -> Float {
        // Resize images to required input size
        guard let resizedImage1 = image1.resized(to: CGSize(width: inputImageSize, height: inputImageSize)),
              let resizedImage2 = image2.resized(to: CGSize(width: inputImageSize, height: inputImageSize)) else {
            throw NSError(domain: "ImageProcessingError", code: 1, userInfo: [NSLocalizedDescriptionKey: "Failed to resize images"])
        }
        
        // Convert images to input tensors
        let inputData = try createInputData(image1: resizedImage1, image2: resizedImage2)
        
        // Copy input data to interpreter
        try interpreter.copy(inputData, toInputAt: 0)
        
        // Run inference
        try interpreter.invoke()
        
        // Get output tensor
        let outputTensor = try interpreter.output(at: 0)
        let outputData = outputTensor.data
        
        // Convert output data to float array
        let embeddings = outputData.withUnsafeBytes { bytes in
            Array(UnsafeBufferPointer<Float>(start: bytes.bindMemory(to: Float.self).baseAddress!, count: embeddingSize * 2))
        }
        
        // Normalize embeddings
        let normalizedEmbeddings = l2Normalize(embeddings: embeddings)
        
        // Calculate similarity
        return calculateSimilarity(embedding1: Array(normalizedEmbeddings[0..<embeddingSize]),
                                 embedding2: Array(normalizedEmbeddings[embeddingSize..<embeddingSize*2]))
    }
    
    private func createInputData(image1: UIImage, image2: UIImage) throws -> Data {
        var inputData = Data()
        
        for image in [image1, image2] {
            let normalizedPixels = try normalizeImage(image)
            let pixelData = Data(bytes: normalizedPixels, count: normalizedPixels.count * MemoryLayout<Float>.size)
            inputData.append(pixelData)
        }
        
        return inputData
    }
    
    private func normalizeImage(_ image: UIImage) throws -> [Float] {
        guard let cgImage = image.cgImage else {
            throw NSError(domain: "ImageProcessingError", code: 2, userInfo: [NSLocalizedDescriptionKey: "Failed to get CGImage"])
        }
        
        let width = cgImage.width
        let height = cgImage.height
        let bytesPerPixel = 4
        let bytesPerRow = bytesPerPixel * width
        let bitsPerComponent = 8
        
        var pixelData = [UInt8](repeating: 0, count: height * width * bytesPerPixel)
        
        let context = CGContext(data: &pixelData,
                               width: width,
                               height: height,
                               bitsPerComponent: bitsPerComponent,
                               bytesPerRow: bytesPerRow,
                               space: CGColorSpaceCreateDeviceRGB(),
                               bitmapInfo: CGImageAlphaInfo.noneSkipLast.rawValue)
        
        context?.draw(cgImage, in: CGRect(x: 0, y: 0, width: width, height: height))
        
        var normalizedPixels = [Float](repeating: 0, count: height * width * 3)
        let imageMean: Float = 127.5
        let imageStd: Float = 128.0
        
        for i in 0..<(height * width) {
            let r = Float(pixelData[i * bytesPerPixel]) // Red
            let g = Float(pixelData[i * bytesPerPixel + 1]) // Green
            let b = Float(pixelData[i * bytesPerPixel + 2]) // Blue
            
            normalizedPixels[i * 3] = (r - imageMean) / imageStd
            normalizedPixels[i * 3 + 1] = (g - imageMean) / imageStd
            normalizedPixels[i * 3 + 2] = (b - imageMean) / imageStd
        }
        
        return normalizedPixels
    }
    
    private func l2Normalize(embeddings: [Float]) -> [Float] {
        let epsilon: Float = 1e-10
        var normalizedEmbeddings = [Float](repeating: 0, count: embeddings.count)
        
        for i in 0..<2 { // Two embeddings
            let startIndex = i * embeddingSize
            let endIndex = startIndex + embeddingSize
            let embedding = Array(embeddings[startIndex..<endIndex])
            
            let squareSum = embedding.reduce(0) { $0 + $1 * $1 }
            let norm = sqrt(max(squareSum, epsilon))
            
            for j in 0..<embeddingSize {
                normalizedEmbeddings[startIndex + j] = embedding[j] / norm
            }
        }
        
        return normalizedEmbeddings
    }
    
    private func calculateSimilarity(embedding1: [Float], embedding2: [Float]) -> Float {
        var dist: Float = 0
        for i in 0..<embeddingSize {
            let diff = embedding1[i] - embedding2[i]
            dist += diff * diff
        }
        
        var same: Float = 0
        for i in 0..<400 {
            let threshold: Float = 0.01 * Float(i + 1)
            if dist < threshold {
                same += 1.0 / 400.0
            }
        }
        
        return same
    }
    
    private func getBitmapFromString(_ encodedString: String) -> UIImage? {
        if encodedString.hasPrefix("data:image") {
            // Handle base64 data URL
            let components = encodedString.components(separatedBy: ",")
            if components.count == 2,
               let data = Data(base64Encoded: components[1]) {
                return UIImage(data: data)
            }
        } else if encodedString.hasPrefix("file://") {
            // Handle file URL
            let url = URL(string: encodedString)
            if let url = url,
               let data = try? Data(contentsOf: url) {
                return UIImage(data: data)
            }
        } else {
            // Handle direct base64 string
            if let data = Data(base64Encoded: encodedString) {
                return UIImage(data: data)
            }
        }
        
        return nil
    }
}

// MARK: - UIImage Extension
extension UIImage {
    func resized(to size: CGSize) -> UIImage? {
        UIGraphicsBeginImageContextWithOptions(size, false, 0.0)
        defer { UIGraphicsEndImageContext() }
        draw(in: CGRect(origin: .zero, size: size))
        return UIGraphicsGetImageFromCurrentImageContext()
    }
}
