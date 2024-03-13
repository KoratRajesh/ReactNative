#import <RCTAppDelegate.h>
#import <UIKit/UIKit.h>
#import <Expo/Expo.h>
#import <WEGWebEngageBridge.h>

@interface AppDelegate : EXAppDelegateWrapper
@property (nonatomic, strong) WEGWebEngageBridge *webridge;
@end
