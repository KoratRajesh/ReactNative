import Foundation
import AVFoundation

@objc(LiveKitAudioSessionManager)
class LiveKitAudioSessionManager: NSObject {
    
    static let shared = LiveKitAudioSessionManager()
    
    private override init() {
        super.init()
    }
    
    @objc func configureAudioSession() {
        let audioSession = AVAudioSession.sharedInstance()
        
        do {
            // Configure for bidirectional audio (playback and recording)
            try audioSession.setCategory( 
                .playAndRecord,
                mode: .videoChat,
                options: [.allowBluetooth, .defaultToSpeaker, .mixWithOthers]
            )
            
            // Activate the audio session
            try audioSession.setActive(true, options: [])
            
            print("✅ LiveKit audio session configured successfully")
        } catch {
            print("❌ Failed to configure audio session: \(error.localizedDescription)")
        }
    }
    
    @objc func deactivateAudioSession() {
        let audioSession = AVAudioSession.sharedInstance()
        
        do {
            try audioSession.setActive(false, options: .notifyOthersOnDeactivation)
            print("✅ LiveKit audio session deactivated")
        } catch {
            print("❌ Failed to deactivate audio session: \(error.localizedDescription)")
        }
    }
    
    @objc func resetToDefaultAudioSession() {
        let audioSession = AVAudioSession.sharedInstance()
        
        do {
            // Reset to playback for video content
            try audioSession.setCategory(.playback, mode: .default, options: [.mixWithOthers])
            print("✅ Audio session reset to default playback mode")
        } catch {
            print("❌ Failed to reset audio session: \(error.localizedDescription)")
        }
    }
}
