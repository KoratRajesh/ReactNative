import Foundation
import UIKit

class ModelDownloadManager {
    private let documentsPath = FileManager.default.urls(for: .documentDirectory, in: .userDomainMask)[0]
    
    // MARK: - Model Download
    func downloadModel(from url: URL, modelName: String, completion: @escaping (Result<String, Error>) -> Void) {
        let task = URLSession.shared.downloadTask(with: url) { [weak self] localURL, response, error in
            guard let self = self else { return }
            
            if let error = error {
                DispatchQueue.main.async {
                    completion(.failure(error))
                }
                return
            }
            
            guard let localURL = localURL else {
                DispatchQueue.main.async {
                    completion(.failure(ModelDownloadError.noLocalURL))
                }
                return
            }
            
            // Move to documents directory
            let destinationURL = self.documentsPath.appendingPathComponent("\(modelName).tflite")
            
            do {
                // Remove existing file if it exists
                if FileManager.default.fileExists(atPath: destinationURL.path) {
                    try FileManager.default.removeItem(at: destinationURL)
                }
                
                // Move downloaded file
                try FileManager.default.moveItem(at: localURL, to: destinationURL)
                
                DispatchQueue.main.async {
                    completion(.success(destinationURL.path))
                }
            } catch {
                DispatchQueue.main.async {
                    completion(.failure(error))
                }
            }
        }
        
        task.resume()
    }
    
    // MARK: - Model Validation
    func validateModel(at path: String) -> Bool {
        return FileManager.default.fileExists(atPath: path)
    }
    
    // MARK: - Model Size
    func getModelSize(at path: String) -> Int64? {
        do {
            let attributes = try FileManager.default.attributesOfItem(atPath: path)
            return attributes[.size] as? Int64
        } catch {
            return nil
        }
    }
    
    // MARK: - Model Cleanup
    func removeModel(at path: String) -> Bool {
        do {
            try FileManager.default.removeItem(atPath: path)
            return true
        } catch {
            return false
        }
    }
    
    // MARK: - Available Models
    func getAvailableModels() -> [String] {
        do {
            let files = try FileManager.default.contentsOfDirectory(at: documentsPath, includingPropertiesForKeys: nil)
            return files.filter { $0.pathExtension == "tflite" }.map { $0.lastPathComponent }
        } catch {
            return []
        }
    }
}

// MARK: - Error Types
enum ModelDownloadError: Error, LocalizedError {
    case noLocalURL
    case invalidModel
    case downloadFailed
    
    var errorDescription: String? {
        switch self {
        case .noLocalURL:
            return "No local URL received from download"
        case .invalidModel:
            return "Invalid model file"
        case .downloadFailed:
            return "Model download failed"
        }
    }
}

// MARK: - Model Configuration
struct ModelConfig {
    let name: String
    let url: URL
    let expectedSize: Int64
    let inputShape: [Int]
    let outputShape: [Int]
    
    static let mobileFaceNet = ModelConfig(
        name: "mobilefacenet",
        url: URL(string: "https://your-server.com/models/mobilefacenet.tflite")!,
        expectedSize: 1024 * 1024, // 1MB example
        inputShape: [1, 160, 160, 3],
        outputShape: [1, 192] // 192-dimensional embeddings
    )
} 