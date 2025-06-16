import { useEffect } from 'react';
import { View } from 'react-native';

import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';
import colorSchemes from './colorScheme';

import styles from './styles';

import type { Props } from './types';
import FastImage from '@d11/react-native-fast-image';

const AnimatedRings = ({ children, colorScheme = 'blue' }: Props) => {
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
      <Animated.View
        style={[
          styles.ring,
          styles.firstRing,
          animatedStyle,
          { backgroundColor: colorSchemes[colorScheme].ringOneColor },
        ]}
      >
        <Animated.View
          style={[
            styles.ring,
            animatedStyle,
            { backgroundColor: colorSchemes[colorScheme].ringTwoColor },
          ]}
        >
          <Animated.View
            style={[
              styles.ring,
              animatedStyle,
              { backgroundColor: colorSchemes[colorScheme].ringThreeColor },
            ]}
          >
            <Animated.View
              style={[
                styles.ring,
                animatedStyle,
                { backgroundColor: colorSchemes[colorScheme].ringFourColor },
              ]}
            />
          </Animated.View>
        </Animated.View>
        <View style={styles.starsBackgroundWrapper}>
          <FastImage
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
