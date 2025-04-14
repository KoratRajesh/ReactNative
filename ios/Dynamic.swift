//
//  Dynamic.swift
//  Schmooze
//
//  Created by Rajesh Korat on 08/04/25.
//

import UIKit
import Lottie

@objc class Dynamic: NSObject {
  @objc func createAnimationView(withRootView rootView: UIView, lottieName: String) -> UIView {
    let animationView = LottieAnimationView(name: "splash")
    animationView.frame = rootView.bounds
    animationView.contentMode = .scaleAspectFit
    animationView.loopMode = .playOnce
    return animationView
  }

  @objc func play(animationView: LottieAnimationView) {
    animationView.play()
  }
}
