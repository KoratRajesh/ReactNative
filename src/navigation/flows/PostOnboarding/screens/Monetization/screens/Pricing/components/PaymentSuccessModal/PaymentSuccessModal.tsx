import { StyledText } from '@components';
import { LinearGradient } from 'expo-linear-gradient';
import AnimatedLottieView from 'lottie-react-native';
import { forwardRef } from 'react';
import type { Props } from './types';
import Animated, { SlideInDown } from 'react-native-reanimated';

const PaymentSuccessModal = forwardRef<AnimatedLottieView, Props>(
  ({ onAnimationFinish }, lottieRef) => {
    const AnimatedText = Animated.createAnimatedComponent(StyledText);
    return (
      <LinearGradient
        colors={['#CDE7F9', '#9FD2F4']}
        style={{ alignItems: 'center', justifyContent: 'center', flex: 1 }}
      >
        <AnimatedLottieView
          ref={lottieRef}
          autoPlay={false}
          loop={false}
          source={require('@lottie/common/success.json')}
          style={{ aspectRatio: 1, height: 160 }}
          onAnimationFinish={onAnimationFinish}
        />
        <AnimatedText
          entering={SlideInDown.duration(800).springify()}
          variant="h3"
        >
          Payment successful
        </AnimatedText>
      </LinearGradient>
    );
  }
);
// () => setSuccessModalVisivle(false)

export default PaymentSuccessModal;
