import { useEffect } from 'react';
import { Image, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';

import styles from './styles';

import type { Props } from './types';

const AnimatedRings = ({ children }: Props) => {
  const progress = useSharedValue(0);
  useEffect(() => {
    progress.value = withDelay(
      100,
      withTiming(1, {
        duration: 600,
        easing: Easing.inOut(Easing.ease),
      })
    );
  }, [progress]);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: progress.value }],
    };
  });

  return (
    <View style={styles.wrapper}>
      <Animated.View style={[styles.fillerBackground, animatedStyle]} />
      <Animated.View style={[styles.ring, styles.firstRing, animatedStyle]}>
        <Animated.View style={[styles.ring, styles.secondRing, animatedStyle]}>
          <Animated.View style={[styles.ring, styles.thirdRing, animatedStyle]}>
            <Animated.View
              style={[styles.ring, styles.fourthRing, animatedStyle]}
            />
          </Animated.View>
        </Animated.View>
        <View style={styles.starsBackgroundWrapper}>
          <Image
            resizeMethod="resize"
            resizeMode="contain"
            source={require('@images/match-success-screen/stars.webp')}
            style={styles.starsBackground}
          />
        </View>
      </Animated.View>

      {children}
    </View>
  );
};

export default AnimatedRings;
