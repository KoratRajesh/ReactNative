import { useEffect } from 'react';
import { StyleProp, ViewStyle } from 'react-native';
import Animated, {
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import styles from './styles';

import type { Props } from './types';

const BlurView = ({ style, ...props }: Props) => {
  const opacity = useSharedValue(0);
  const animatedStyle = useAnimatedStyle(() => {
    return { opacity: interpolate(opacity.value, [0, 100], [0, 1]) };
  });

  let wrapperStyle: StyleProp<ViewStyle> = [styles.wrapper, animatedStyle];
  if (Array.isArray(style)) {
    wrapperStyle = [...wrapperStyle, ...style];
  } else {
    wrapperStyle.push(style);
  }

  useEffect(() => {
    opacity.value = withTiming(100);
    return () => {
      opacity.value = withTiming(0);
    };
  }, [opacity]);

  return <Animated.View style={wrapperStyle} {...props} />;
};

export default BlurView;
