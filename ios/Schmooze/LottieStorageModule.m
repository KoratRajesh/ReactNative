//
//  LottieStorageModule.m
//  Schmooze
//
//  Bridge file to expose Swift LottieStorageModule to React Native
//

#import <React/RCTBridgeModule.h>

@interface RCT_EXTERN_MODULE(LottieStorageModule, NSObject)

// Save Lottie JSON to local storage
RCT_EXTERN_METHOD(saveLottie:(NSString *)lottieJson
                  resolver:(RCTPromiseResolveBlock)resolve
                  rejecter:(RCTPromiseRejectBlock)reject)

// Check if a saved Lottie file exists
RCT_EXTERN_METHOD(hasSavedLottie:(RCTPromiseResolveBlock)resolve
                  rejecter:(RCTPromiseRejectBlock)reject)

// Clear saved Lottie file
RCT_EXTERN_METHOD(clearLottie:(RCTPromiseResolveBlock)resolve
                  rejecter:(RCTPromiseRejectBlock)reject)

// Required for new architecture compatibility
+ (BOOL)requiresMainQueueSetup
{
  return NO;
}

@end
