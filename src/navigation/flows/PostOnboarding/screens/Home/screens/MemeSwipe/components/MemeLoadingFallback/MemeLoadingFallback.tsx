import { useEffect } from 'react';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

import { OutlinedText } from '@components';

import styles from './styles';

const MemeLoadingFallback = () => {
  const textAnimation = useSharedValue(0);
  const wrapperStyle = useAnimatedStyle(() => {
    return { transform: [{ translateY: -7.5 * textAnimation.value }] };
  });

  useEffect(() => {
    textAnimation.value = withRepeat(
      withTiming(1, { duration: 875, easing: Easing.inOut(Easing.ease) }),
      -1,
      true
    );
  }, [textAnimation]);

  return (
    <Animated.View style={[styles.wrapper, wrapperStyle]}>
      <OutlinedText shadowVariant="lg" variant="h1-pro">
        PULLING THEM ALL
      </OutlinedText>
      <OutlinedText shadowVariant="lg" variant="h1-pro">
        FROM THE
      </OutlinedText>
      <OutlinedText shadowVariant="lg" variant="h1-pro">
        MEMEVERSE
      </OutlinedText>
    </Animated.View>
  );
};

export default MemeLoadingFallback;
