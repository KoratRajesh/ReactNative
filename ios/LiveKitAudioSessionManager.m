#import <React/RCTBridgeModule.h>

@interface RCT_EXTERN_MODULE(LiveKitAudioSessionManager, NSObject)

RCT_EXTERN_METHOD(configureAudioSession)
RCT_EXTERN_METHOD(deactivateAudioSession)
RCT_EXTERN_METHOD(resetToDefaultAudioSession)

@end
