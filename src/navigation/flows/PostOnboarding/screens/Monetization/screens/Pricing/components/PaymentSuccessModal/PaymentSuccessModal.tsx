import { Show, StyledText } from '@components';
import { LinearGradient } from 'expo-linear-gradient';
import AnimatedLottieView from 'lottie-react-native';
import { forwardRef, useRef } from 'react';
import type { Props } from './types';
import Animated, { SlideInDown } from 'react-native-reanimated';
import { View } from 'react-native';
import LoaderModal from '../LoaderModal';
import { colors } from '@foundation';

const PaymentSuccessModal = forwardRef<AnimatedLottieView, Props>(
  ({ onAnimationFinish, loading }, lottieRef) => {
    const AnimatedText = Animated.createAnimatedComponent(StyledText);
    const loaderLottieRef = useRef<AnimatedLottieView>(null);

    return (
      <Show
        when={!loading}
        fallback={
          <>
            {loading ? (
              <View
                style={{
                  backgroundColor: colors.black,
                  height: '100%',
                  opacity: 0.5,
                  position: 'absolute',
                  width: '100%',
                }}
              />
            ) : null}
            <LoaderModal
              ref={loaderLottieRef}
              isModalVisible={loading}
              onShow={() => loaderLottieRef.current?.play()}
            />
          </>
        }
      >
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
      </Show>
    );
  }
);
// () => setSuccessModalVisivle(false)

export default PaymentSuccessModal;
