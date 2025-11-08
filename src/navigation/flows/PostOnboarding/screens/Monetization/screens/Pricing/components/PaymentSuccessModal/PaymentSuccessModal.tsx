import { StyledText } from '@components';
import { LinearGradient } from 'expo-linear-gradient';
import AnimatedLottieView from 'lottie-react-native';
import { forwardRef } from 'react';
import type { Props } from './types';
// import Animated, { SlideInDown } from 'react-native-reanimated';
import { gradients } from '@foundation';

// const AnimatedText = Animated.createAnimatedComponent(StyledText);

const PaymentSuccessModal = forwardRef<AnimatedLottieView, Props>(
  ({ onAnimationFinish }, lottieRef) => {
    return (
      <LinearGradient
        colors={gradients.primaryBlue}
        style={{ alignItems: 'center', justifyContent: 'center', flex: 1 }}
      >
        <AnimatedLottieView
          ref={lottieRef}
          cacheComposition
          autoPlay={false}
          loop={false}
          source={require('@lottie/common/success.json')}
          speed={1.5}
          style={{ aspectRatio: 1, height: 160 }}
          onAnimationFinish={onAnimationFinish}
        />
        <StyledText variant="h3">Payment successful</StyledText>
        {/* <AnimatedText entering={SlideInDown.duration(800)} variant="h3">
          Payment successful
        </AnimatedText> */}
      </LinearGradient>
    );
  }
);
// () => setSuccessModalVisivle(false)

export default PaymentSuccessModal;
