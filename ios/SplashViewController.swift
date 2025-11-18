import UIKit
import Lottie

class SplashViewController: UIViewController {
    private var animationView: LottieAnimationView?
    private let minimumDisplayTime: Double = 2.0 // Minimum time to show splash screen (seconds)
    private var animationStartTime: Date?

    override func viewDidLoad() {
        super.viewDidLoad()
        view.backgroundColor = .white // Match animation background
        setupAnimation()
    }

    private func setupAnimation() {
        // Check if there's a saved Lottie file, otherwise use default
        let animation: LottieAnimation?
        
        if let savedLottiePath = LottieStorageModule.getSavedLottiePath(),
           let jsonData = try? Data(contentsOf: URL(fileURLWithPath: savedLottiePath)),
           let jsonString = String(data: jsonData, encoding: .utf8) {
            // Load from saved file
            animation = try? LottieAnimation.from(json: jsonString)
            print("Loaded saved Lottie animation from: \(savedLottiePath)")
        } else {
            // Load the default Lottie animation from bundle
            animation = LottieAnimation.named("lottieSplashScreenIos")
        }
        
        guard let animation = animation else {
            print("Error: Failed to load Lottie animation")
            transitionToMainApp()
            return
        }

        animationView = LottieAnimationView(animation: animation)
        animationView?.frame = view.bounds
        animationView?.contentMode = .scaleAspectFit
        animationView?.loopMode = .playOnce // Play only once
        animationView?.animationSpeed = 1.0

        // Add animation view to the view hierarchy
        if let animationView = animationView {
            view.addSubview(animationView)
        } else {
            print("Error: Failed to initialize LottieAnimationView")
            transitionToMainApp()
            return
        }

        // Log animation duration
        if let duration = animationView?.animation?.duration {
            print("Lottie animation duration: \(duration) seconds")
        }

        // Record start time and play animation
        animationStartTime = Date()
        animationView?.play { [weak self] (finished) in
            guard let self = self else { return }
            if finished {
                print("Lottie animation completed successfully")
            } else {
                print("Lottie animation interrupted")
            }

            // Ensure minimum display time
            if let startTime = self.animationStartTime {
                let elapsedTime = Date().timeIntervalSince(startTime)
                let remainingTime = max(0, self.minimumDisplayTime - elapsedTime)
                DispatchQueue.main.asyncAfter(deadline: .now() + remainingTime) {
                    self.transitionToMainApp()
                }
            } else {
                self.transitionToMainApp()
            }
        }
    }

    private func transitionToMainApp() {
        print("Transitioning to React Native app at \(Date())")
        guard let appDelegate = UIApplication.shared.delegate as? AppDelegate else {
            print("Error: Failed to get AppDelegate")
            return
        }
        guard let window = appDelegate.window else {
            print("Error: Window is nil")
            return
        }
        guard let reactNativeFactory = appDelegate.reactNativeFactory else {
            print("Error: reactNativeFactory is nil")
            return
        }

        // Start React Native environment
        reactNativeFactory.startReactNative(
            withModuleName: "main",
            in: window,
            launchOptions: appDelegate.launchOptions
        )

        // Transition with fade (no need to set rootViewController since startReactNative handles it)
        UIView.transition(with: window, duration: 0.3, options: .transitionCrossDissolve, animations: {
            // startReactNative already sets the rootViewController
        }, completion: { _ in
            window.makeKeyAndVisible()
            print("Transition to React Native completed")
        })
    }
}
