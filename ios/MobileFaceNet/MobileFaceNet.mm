//
//  MobileFaceNet.m
//  Schmooze
//
//  Created by Ayush Singh on 6/30/25.
//

#import "MobileFaceNet.h"



// #import "Schmooze-Swift.h"


@implementation MobileFaceNet


RCT_EXPORT_MODULE()


// MobileFaceNetImpl *nativedeviceinformation = [[MobileFaceNetImpl alloc] init];

- (std::shared_ptr<facebook::react::TurboModule>)getTurboModule:
    (const facebook::react::ObjCTurboModule::InitParams &)params
{
    return std::make_shared<facebook::react::NativeMobileFaceNetSpecJSI>(params);
}





- (void)compare:(nonnull NSString *)bitmap1 resolve:(nonnull RCTPromiseResolveBlock)resolve reject:(nonnull RCTPromiseRejectBlock)reject { 
 
}

- (void)testFaceDetection:(nonnull NSString *)bitmap1 resolve:(nonnull RCTPromiseResolveBlock)resolve reject:(nonnull RCTPromiseRejectBlock)reject { 

}

@end
