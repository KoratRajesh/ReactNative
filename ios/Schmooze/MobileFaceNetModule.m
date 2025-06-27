#import <React/RCTBridgeModule.h>
#import <React/RCTEventEmitter.h>

@interface RCT_EXTERN_MODULE(MobileFaceNetModule, RCTEventEmitter)

RCT_EXTERN_METHOD(compare:(NSString *)providedImagePath
                  resolver:(RCTPromiseResolveBlock)resolve
                  rejecter:(RCTPromiseRejectBlock)reject)

RCT_EXTERN_METHOD(cleanup)

RCT_EXTERN_METHOD(supportedEvents)
@end