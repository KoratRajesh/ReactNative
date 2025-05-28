import Expo
import FirebaseCore
import React
import ReactAppDependencyProvider
import WebEngage
import UserNotifications
import AppsFlyerLib

@UIApplicationMain
public class AppDelegate: ExpoAppDelegate, UNUserNotificationCenterDelegate {
  var window: UIWindow?
  var weBridge: WEGWebEngageBridge?
  var reactNativeDelegate: ExpoReactNativeFactoryDelegate?
  var reactNativeFactory: RCTReactNativeFactory?
  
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
      FirebaseApp.configure()
     
      if #available(iOS 10.0, *) {
      EmbraceInitializer.start()
          UNUserNotificationCenter.current().delegate = self
      }

      factory.startReactNative(
          withModuleName: "main",
          in: window,
          launchOptions: launchOptions
      )

    if let rootViewController = window?.rootViewController {
        let rootView = rootViewController.view!
        rootView.backgroundColor = UIColor(named: "SplashScreenBackground") // Fallback color
        rootView.frame = window!.bounds
        rootView.autoresizingMask = [.flexibleWidth, .flexibleHeight]

        // Add splash screen image view
        let splashImageView = UIImageView(image: UIImage(named: "SplashScreenLogo"))
        splashImageView.contentMode = .scaleAspectFill
        splashImageView.clipsToBounds = true
        splashImageView.translatesAutoresizingMaskIntoConstraints = false
        rootView.addSubview(splashImageView)

        // Pin image view to superview edges (ignoring safe areas)
        NSLayoutConstraint.activate([
            splashImageView.leadingAnchor.constraint(equalTo: rootView.leadingAnchor),
            splashImageView.trailingAnchor.constraint(equalTo: rootView.trailingAnchor),
            splashImageView.topAnchor.constraint(equalTo: rootView.topAnchor),
            splashImageView.bottomAnchor.constraint(equalTo: rootView.bottomAnchor)
        ])

        // Set image view background color as fallback
        splashImageView.backgroundColor = UIColor(named: "SplashScreenBackground")

        // Disable safe area insets to ensure full-screen coverage
        if #available(iOS 11.0, *) {
            rootViewController.viewRespectsSystemMinimumLayoutMargins = false
            rootViewController.additionalSafeAreaInsets = .zero
        }

        // Ensure React Native view fills the root view and overlays splash image
        if let reactNativeView = rootView.subviews.first(where: { $0 !== splashImageView }) {
            reactNativeView.frame = rootView.bounds
            reactNativeView.autoresizingMask = [.flexibleWidth, .flexibleHeight]
            reactNativeView.translatesAutoresizingMaskIntoConstraints = false
            // Pin React Native view to superview edges
            NSLayoutConstraint.activate([
                reactNativeView.leadingAnchor.constraint(equalTo: rootView.leadingAnchor),
                reactNativeView.trailingAnchor.constraint(equalTo: rootView.trailingAnchor),
                reactNativeView.topAnchor.constraint(equalTo: rootView.topAnchor),
                reactNativeView.bottomAnchor.constraint(equalTo: rootView.bottomAnchor)
            ])
            rootView.bringSubviewToFront(reactNativeView) // Ensure React Native view is on top
        }
    }

    window?.makeKeyAndVisible()
    self.weBridge = WEGWebEngageBridge()
    WebEngage.sharedInstance().pushNotificationDelegate = self.weBridge
    WebEngage.sharedInstance().application(application, didFinishLaunchingWithOptions: launchOptions, notificationDelegate: self.weBridge, autoRegister: false)
    // MARK: - Manual APNs Registration
        if #available(iOS 10.0, *) {
            let center = UNUserNotificationCenter.current()
            center.delegate = self
            center.requestAuthorization(options: [.alert, .sound, .badge]) { granted, error in
                if granted {
                    DispatchQueue.main.async {
                        UIApplication.shared.registerForRemoteNotifications()
                    }
                } else if let error = error {
                    print("❌ Notification permission error: \(error)")
                }
            }
        } else {
            let settings = UIUserNotificationSettings(types: [.alert, .badge, .sound], categories: nil)
            UIApplication.shared.registerUserNotificationSettings(settings)
            UIApplication.shared.registerForRemoteNotifications()
        }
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
