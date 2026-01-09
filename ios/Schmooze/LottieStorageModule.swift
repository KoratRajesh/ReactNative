import Foundation
import React

@objc(LottieStorageModule)
class LottieStorageModule: NSObject {
    
    private static let LOTTIE_FILE_NAME = "saved_lottie_splash.json"
    
    /**
     * Get the file path where the Lottie JSON will be saved
     */
    private static func getLottieFilePath() -> URL {
        let documentsDirectory = FileManager.default.urls(for: .documentDirectory, in: .userDomainMask)[0]
        return documentsDirectory.appendingPathComponent(LOTTIE_FILE_NAME)
    }
    
    /**
     * Get the path to the saved Lottie file (for native use)
     * This is a static method that can be called from SplashViewController
     */
    @objc static func getSavedLottiePath() -> String? {
        let fileURL = getLottieFilePath()
        if FileManager.default.fileExists(atPath: fileURL.path) {
            let fileSize = (try? FileManager.default.attributesOfItem(atPath: fileURL.path)[.size] as? NSNumber)?.intValue ?? 0
            if fileSize > 0 {
                return fileURL.path
            }
        }
        return nil
    }
    
    /**
     * Check if a saved Lottie file exists
     */
    @objc static func hasSavedLottie() -> Bool {
        return getSavedLottiePath() != nil
    }
}

// MARK: - RCTBridgeModule (compatible with both old and new architecture)
// Note: Bridge modules are automatically bridged to TurboModules in new architecture
extension LottieStorageModule: RCTBridgeModule {
    
    static func moduleName() -> String! {
        return "LottieStorageModule"
    }
    
    static func requiresMainQueueSetup() -> Bool {
        return false
    }
}

// MARK: - React Native Methods
extension LottieStorageModule {
    
    /**
     * Save Lottie JSON string to local storage
     */
    @objc
    func saveLottie(_ lottieJson: String, resolver resolve: @escaping RCTPromiseResolveBlock, rejecter reject: @escaping RCTPromiseRejectBlock) {
        DispatchQueue.global(qos: .userInitiated).async {
            do {
                let fileURL = LottieStorageModule.getLottieFilePath()
                
                // Create parent directory if it doesn't exist
                let directoryURL = fileURL.deletingLastPathComponent()
                try FileManager.default.createDirectory(at: directoryURL, withIntermediateDirectories: true, attributes: nil)
                
                // Write the JSON to file
                try lottieJson.write(to: fileURL, atomically: true, encoding: .utf8)
                
                print("LottieStorageModule: Lottie JSON saved successfully to: \(fileURL.path)")
                resolve(fileURL.path)
            } catch {
                print("LottieStorageModule: Error saving Lottie JSON: \(error.localizedDescription)")
                reject("SAVE_ERROR", "Failed to save Lottie JSON: \(error.localizedDescription)", error)
            }
        }
    }
    
    /**
     * Check if a saved Lottie file exists
     */
    @objc
    func hasSavedLottie(_ resolve: @escaping RCTPromiseResolveBlock, rejecter reject: @escaping RCTPromiseRejectBlock) {
        DispatchQueue.global(qos: .userInitiated).async {
            let exists = LottieStorageModule.hasSavedLottie()
            resolve(exists)
        }
    }

    /**
     * Clear saved Lottie
     */
    @objc
    func clearLottie(_ resolve: @escaping RCTPromiseResolveBlock,
                     rejecter reject: @escaping RCTPromiseRejectBlock) {
        DispatchQueue.global(qos: .userInitiated).async {
            do {
                let fileURL = LottieStorageModule.getLottieFilePath()
                if FileManager.default.fileExists(atPath: fileURL.path) {
                    try FileManager.default.removeItem(at: fileURL)
                    print("LottieStorageModule: Lottie file removed")
                    resolve(true)
                } else {
                    print("LottieStorageModule: No Lottie file found to delete")
                    resolve(false)
                }
            } catch {
                print("LottieStorageModule: Delete error → \(error.localizedDescription)")
                reject("DELETE_ERROR", "Failed to delete Lottie JSON: \(error.localizedDescription)", error)
            }
        }
    }

}

