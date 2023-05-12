import { forwardRef, useImperativeHandle } from 'react';
import { Dimensions } from 'react-native';
import Animated, {
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';

import styles from './styles';

import type { Props, Ref } from './types';

const MAX_OFFSET = Dimensions.get('screen').width * 1.5;

const AutoSwipeable = forwardRef<Ref, Props>(({ children }, ref) => {
  const horizontalOffset = useSharedValue(0);
  const wrapperStyle = useAnimatedStyle(() => {
    return {
      transform: [
        { translateX: horizontalOffset.value },
        {
          translateY: interpolate(
            horizontalOffset.value,
            [-MAX_OFFSET, 0, MAX_OFFSET],
            [100, 0, 100]
          ),
        },
        {
          rotate: `${interpolate(
            horizontalOffset.value,
            [0, MAX_OFFSET],
            [0, 15]
          )}deg`,
        },
      ],
    };
  });

  useImperativeHandle(ref, () => ({
    swipe: (direction) => {
      const finalOffset = direction === 'right' ? MAX_OFFSET : -MAX_OFFSET;
      horizontalOffset.value = withSpring(finalOffset, { stiffness: 150 });
    },
  }));

  return (
    <Animated.View style={[styles.wrapper, wrapperStyle]}>
      {children}
    </Animated.View>
  );
});

export default AutoSwipeable;
