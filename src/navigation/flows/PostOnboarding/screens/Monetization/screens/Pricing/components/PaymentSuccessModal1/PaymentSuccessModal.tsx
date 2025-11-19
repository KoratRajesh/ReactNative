import { PrimaryButton, StyledText } from '@components';
import { LinearGradient } from 'expo-linear-gradient';
import AnimatedLottieView from 'lottie-react-native';
import type { Props } from './types';
import { Dimensions, View } from 'react-native';
import { useEffect, useRef, useState } from 'react';
import styles from './styles';
import FastImage from '@d11/react-native-fast-image';

import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  interpolate,
} from 'react-native-reanimated';

const PaymentSuccessModal = ({
  isPremiumPurchase,
  buttonTitle,
  infoText,
  infoTitle,
}: Props) => {
  const screenHeight = Dimensions.get('window').height;
  const slideProgress = useSharedValue(0);

  const [showSuccessCard, setShowSuccessCard] = useState(false);
  const [cardHeight, setCardHeight] = useState(0);

  const lottieRef = useRef<AnimatedLottieView>(null);

  const bottomInfo =
    infoText ??
    'Unused Supervibes and compliments expire at the end of every week';

  const infoTitleText =
    infoTitle ?? 'You’ve successfully upgraded to Schmooze premium!';

  const gradientColors = isPremiumPurchase
    ? (['#0C6267', '#05252C'] as const)
    : (['#CDE7F9', '#9FD2F4'] as const);

  useEffect(() => {
    lottieRef.current?.play();
  }, []);

  const onAnimationFinish = () => {
    setShowSuccessCard(true);
  };

  useEffect(() => {
    if (showSuccessCard) {
      slideProgress.value = withTiming(1, { duration: 800 });
    }
  }, [showSuccessCard, slideProgress]);

  const calculatedShift = cardHeight > 0 ? Math.max(0, cardHeight / 2 - 80) : 0;

  const topStyle = useAnimatedStyle(() => ({
    transform: [
      {
        translateY: interpolate(
          slideProgress.value,
          [0, 1],
          [0, -calculatedShift]
        ),
      },
    ],
  }));
  const bottomCardStyle = useAnimatedStyle(() => ({
    transform: [
      {
        translateY: interpolate(slideProgress.value, [0, 1], [screenHeight, 0]),
      },
    ],
  }));

  return (
    <View style={styles.wrapper}>
      <LinearGradient colors={gradientColors} style={styles.bgWrapper} />
      <Animated.View style={[styles.centerContainer, topStyle]}>
        <AnimatedLottieView
          ref={lottieRef}
          cacheComposition
          autoPlay={false}
          loop={false}
          source={require('@lottie/common/success.json')}
          style={styles.lottie}
          onAnimationFinish={onAnimationFinish}
        />
        <StyledText style={styles.whiteText} variant="h3-r">
          Payment successful
        </StyledText>
      </Animated.View>

      {showSuccessCard ? (
        <Animated.View
          style={[styles.bottomViewWrap, bottomCardStyle]}
          onLayout={(e) => setCardHeight(e.nativeEvent.layout.height)}
        >
          <View style={styles.bottomViewInside}>
            <FastImage
              source={require('@images/user-profile/rays.webp')}
              style={styles.rays}
            />
            <FastImage
              resizeMode="contain"
              source={require('@images/common/premium.webp')}
              style={styles.productIcon}
            />

            <StyledText style={styles.whiteText} variant="h2">
              {infoTitleText}
            </StyledText>
            <View style={styles.btnWrap}>
              <PrimaryButton
                label={buttonTitle ?? 'Continue'}
                size="lg"
                variant="white"
              />
            </View>
          </View>

          <StyledText style={styles.infoText} variant="c1-i">
            {bottomInfo}
          </StyledText>
        </Animated.View>
      ) : null}
    </View>
  );
};

export default PaymentSuccessModal;
