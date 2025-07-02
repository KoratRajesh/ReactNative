import Expo
import FirebaseCore
import React
import ReactAppDependencyProvider
import WebEngage
import UserNotifications
import AppsFlyerLib
import ObjectBox

@UIApplicationMain
public class AppDelegate: ExpoAppDelegate, UNUserNotificationCenterDelegate {
    var window: UIWindow?
    var weBridge: WEGWebEngageBridge?
    var reactNativeDelegate: ExpoReactNativeFactoryDelegate?
    var reactNativeFactory: RCTReactNativeFactory?
    var launchOptions: [UIApplication.LaunchOptionsKey: Any]? 

    public override func application(
        _ application: UIApplication,
        didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey: Any]? = nil
    ) -> Bool {
 

        let delegate = ReactNativeDelegate()
        let factory = ExpoReactNativeFactory(delegate: delegate)
        delegate.dependencyProvider = RCTAppDependencyProvider()

        reactNativeDelegate = delegate
        reactNativeFactory = factory
        bindReactNativeFactory(factory)
      


        window = UIWindow(frame: UIScreen.main.bounds)
        self.launchOptions = launchOptions // Store launch options

        // Configure Firebase and other services
        DispatchQueue.global(qos: .background).async {
            FirebaseApp.configure()
        }

        if #available(iOS 10.0, *) {
            EmbraceInitializer.start()
            UNUserNotificationCenter.current().delegate = self
        }

        // Set SplashViewController as initial root view controller
#if !DEBUG
        let splashViewController = SplashViewController()
        window?.rootViewController = splashViewController
        window?.makeKeyAndVisible()
#else
      factory.startReactNative(
             withModuleName: "main",
             in: window,
             launchOptions: launchOptions
         )
#endif
        // WebEngage and other integrations
        self.weBridge = WEGWebEngageBridge()
        WebEngage.sharedInstance().pushNotificationDelegate = self.weBridge
        WebEngage.sharedInstance().application(application, didFinishLaunchingWithOptions: launchOptions, notificationDelegate: self.weBridge, autoRegister: false)


        do {
            let documentsPath = FileManager.default.urls(for: .documentDirectory, in: .userDomainMask)[0]
            let objectBoxPath = documentsPath.appendingPathComponent("objectbox")
            
            try FileManager.default.createDirectory(at: objectBoxPath, withIntermediateDirectories: true)
            
            let store = try Store(directoryPath: objectBoxPath.path)
            
           
            
            print("ObjectBox initialized successfully at: \(objectBoxPath.path)")
        } catch {
            print("Failed to initialize ObjectBox: \(error)")
        }
        return super.application(application, didFinishLaunchingWithOptions: launchOptions)

    }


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
    AppsFlyerAttribution.shared().handleOpen(url, options: options)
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

    AppsFlyerAttribution.shared().continue(
        userActivity,
        restorationHandler: { restorationHandler($0 as? [UIUserActivityRestoring]) }
    )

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
