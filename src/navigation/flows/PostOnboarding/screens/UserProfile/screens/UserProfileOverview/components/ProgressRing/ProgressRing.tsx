import { useEffect } from 'react';
import { View } from 'react-native';
import Animated, {
  interpolate,
  useAnimatedProps,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { Circle, Svg } from 'react-native-svg';

import { colors } from '@foundation';
import styles from './styles';

import type { Props } from './types';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

const ProgressRing = ({
  color = colors.primary.yaleBlue,
  backgroundColor,
  completePercent,
  style,
  ringWidth = 3.5,
}: Props) => {
  const fullRingOffset = 784;
  const emptyRingOffset = 1176;

  const progress = useSharedValue(0);
  const circleProps = useAnimatedProps(() => {
    return {
      strokeDashoffset: interpolate(
        progress.value,
        [0, 1],
        [emptyRingOffset, fullRingOffset]
      ),
    };
  });

  useEffect(() => {
    progress.value = withSpring(Math.min(1, completePercent / 100), {
      damping: 20,
      mass: 3,
    });
  }, [progress, completePercent]);

  return (
    <View style={[styles.wrapper, style]}>
      <Svg fill="none" viewBox="0 0 128 128">
        {!!backgroundColor && (
          <Circle
            cx={64}
            cy={64}
            r={62.5}
            stroke={backgroundColor}
            strokeDasharray={392}
            strokeLinecap="round"
            strokeWidth={ringWidth}
          />
        )}
        <AnimatedCircle
          animatedProps={circleProps}
          cx={64}
          cy={64}
          r={62.5}
          stroke={color}
          strokeDasharray={392}
          strokeLinecap="round"
          strokeWidth={ringWidth}
        />
      </Svg>
    </View>
  );
};

export default ProgressRing;
