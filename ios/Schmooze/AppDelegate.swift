// import Expo
// import FirebaseCore
// import React
// import ReactAppDependencyProvider

// @UIApplicationMain
// public class AppDelegate: ExpoAppDelegate {
//   var window: UIWindow?

//   var reactNativeDelegate: ExpoReactNativeFactoryDelegate?
//   var reactNativeFactory: RCTReactNativeFactory?

//   public override func application(
//     _ application: UIApplication,
//     didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey: Any]? = nil
//   ) -> Bool {
//     let delegate = ReactNativeDelegate()
//     let factory = ExpoReactNativeFactory(delegate: delegate)
//     delegate.dependencyProvider = RCTAppDependencyProvider()

//     reactNativeDelegate = delegate
//     reactNativeFactory = factory
//     bindReactNativeFactory(factory)

// #if os(iOS) || os(tvOS)
//     window = UIWindow(frame: UIScreen.main.bounds)
// // @generated begin @react-native-firebase/app-didFinishLaunchingWithOptions - expo prebuild (DO NOT MODIFY) sync-10e8520570672fd76b2403b7e1e27f5198a6349a
// FirebaseApp.configure()
// // @generated end @react-native-firebase/app-didFinishLaunchingWithOptions
//     factory.startReactNative(
//       withModuleName: "main",
//       in: window,
//       launchOptions: launchOptions)
// #endif

//     return super.application(application, didFinishLaunchingWithOptions: launchOptions)
//   }

//   // Linking API
//   public override func application(
//     _ app: UIApplication,
//     open url: URL,
//     options: [UIApplication.OpenURLOptionsKey: Any] = [:]
//   ) -> Bool {
//     return super.application(app, open: url, options: options) || RCTLinkingManager.application(app, open: url, options: options)
//   }

//   // Universal Links
//   public override func application(
//     _ application: UIApplication,
//     continue userActivity: NSUserActivity,
//     restorationHandler: @escaping ([UIUserActivityRestoring]?) -> Void
//   ) -> Bool {
//     let result = RCTLinkingManager.application(application, continue: userActivity, restorationHandler: restorationHandler)
//     return super.application(application, continue: userActivity, restorationHandler: restorationHandler) || result
//   }
// }

// class ReactNativeDelegate: ExpoReactNativeFactoryDelegate {
//   // Extension point for config-plugins

//   override func sourceURL(for bridge: RCTBridge) -> URL? {
//     // needed to return the correct URL for expo-dev-client.
//     bridge.bundleURL ?? bundleURL()
//   }

//   override func bundleURL() -> URL? {
// #if DEBUG
//     return RCTBundleURLProvider.sharedSettings().jsBundleURL(forBundleRoot: ".expo/.virtual-metro-entry")
// #else
//     return Bundle.main.url(forResource: "main", withExtension: "jsbundle")
// #endif
//   }
// }
import Expo
import FirebaseCore
import React
import ReactAppDependencyProvider
import WebEngage
import UserNotifications
//import RNAppsFlyer

@UIApplicationMain
public class AppDelegate: ExpoAppDelegate, UNUserNotificationCenterDelegate {
  var window: UIWindow?
//  var webridge: WEGWebEngageBridge?

  var reactNativeDelegate: ExpoReactNativeFactoryDelegate?
  var reactNativeFactory: RCTReactNativeFactory?

  public override func application(
    _ application: UIApplication,
    didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey: Any]? = nil
  ) -> Bool {
    // Initialize WebEngage bridge
//    webridge = WEGWebEngageBridge()

    let delegate = ReactNativeDelegate()
    let factory = ExpoReactNativeFactory(delegate: delegate)
    delegate.dependencyProvider = RCTAppDependencyProvider()

    reactNativeDelegate = delegate
    reactNativeFactory = factory
    bindReactNativeFactory(factory)

#if os(iOS) || os(tvOS)
    window = UIWindow(frame: UIScreen.main.bounds)
    // Configure Firebase
    FirebaseApp.configure()

    // Configure WebEngage
//    WebEngage.sharedInstance().application(
//      application,
//      didFinishLaunchingWithOptions: launchOptions,
//      notificationDelegate: webridge,
//      autoRegister: false
//    )
//    WebEngage.sharedInstance().pushNotificationDelegate = webridge

    // Set UNUserNotificationCenter delegate for push notifications
    if #available(iOS 10.0, *) {
      UNUserNotificationCenter.current().delegate = self
    }

    // Start React Native
    factory.startReactNative(
      withModuleName: "main",
      in: window,
      launchOptions: launchOptions
    )

    // Set root view background color
    if let rootView = window?.rootViewController?.view {
      if #available(iOS 13.0, *) {
        rootView.backgroundColor = .systemBackground
      } else {
        rootView.backgroundColor = .white
      }
    }
#endif

    return super.application(application, didFinishLaunchingWithOptions: launchOptions)
  }

  // MARK: - Push Notification Delegates

  public func userNotificationCenter(
    _ center: UNUserNotificationCenter,
    willPresent notification: UNNotification,
    withCompletionHandler completionHandler: @escaping (UNNotificationPresentationOptions) -> Void
  ) {
    print("Notification will present: \(notification)")
    WEGManualIntegration.userNotificationCenter(center, willPresent: notification)
    if #available(iOS 10.0, *) {
      completionHandler([.alert, .sound, .badge])
    } else {
      completionHandler([.alert, .sound])
    }
  }

  public func userNotificationCenter(
    _ center: UNUserNotificationCenter,
    didReceive response: UNNotificationResponse,
    withCompletionHandler completionHandler: @escaping () -> Void
  ) {
    print("Notification response received: \(response)")
    WEGManualIntegration.userNotificationCenter(center, didReceive: response)
    completionHandler()
  }

  public override func application(
    _ application: UIApplication,
    didRegisterForRemoteNotificationsWithDeviceToken deviceToken: Data
  ) {
    super.application(application, didRegisterForRemoteNotificationsWithDeviceToken: deviceToken)
    // Forward to WebEngage or other services if needed
  }

  public override func application(
    _ application: UIApplication,
    didFailToRegisterForRemoteNotificationsWithError error: Error
  ) {
    super.application(application, didFailToRegisterForRemoteNotificationsWithError: error)
    print("Failed to register for remote notifications: \(error)")
  }

  public override func application(
    _ application: UIApplication,
    didReceiveRemoteNotification userInfo: [AnyHashable: Any],
    fetchCompletionHandler completionHandler: @escaping (UIBackgroundFetchResult) -> Void
  ) {
    super.application(application, didReceiveRemoteNotification: userInfo, fetchCompletionHandler: completionHandler)
    // Forward to WebEngage or Firebase if needed
    completionHandler(.noData)
  }

  // MARK: - Linking API

  public override func application(
    _ app: UIApplication,
    open url: URL,
    options: [UIApplication.OpenURLOptionsKey: Any] = [:]
  ) -> Bool {
    // Handle AppsFlyer deep links
//    AppsFlyerAttribution.shared()?.handleOpenUrl(url, options: options)
    // Handle React Native Linking and superclass
    let linkingResult = RCTLinkingManager.application(app, open: url, options: options)
    let superResult = super.application(app, open: url, options: options)
    return linkingResult || superResult
  }

  // MARK: - Universal Links

  public override func application(
    _ application: UIApplication,
    continue userActivity: NSUserActivity,
    restorationHandler: @escaping ([UIUserActivityRestoring]?) -> Void
  ) -> Bool {
    // Handle AppsFlyer universal links
//    AppsFlyerAttribution.shared()?.continueUserActivity(userActivity, restorationHandler: restorationHandler)
    // Handle React Native Linking and superclass
    let linkingResult = RCTLinkingManager.application(application, continue: userActivity, restorationHandler: restorationHandler)
    let superResult = super.application(application, continue: userActivity, restorationHandler: restorationHandler)
    return linkingResult || superResult
  }
}

class ReactNativeDelegate: ExpoReactNativeFactoryDelegate {
  override func sourceURL(for bridge: RCTBridge) -> URL? {
    bridge.bundleURL ?? bundleURL()
  }

  override func bundleURL() -> URL? {
#if DEBUG
    return RCTBundleURLProvider.sharedSettings().jsBundleURL(forBundleRoot: ".expo/.virtual-metro-entry")
#else
    return Bundle.main.url(forResource: "main", withExtension: "jsbundle")
#endif
  }
}
