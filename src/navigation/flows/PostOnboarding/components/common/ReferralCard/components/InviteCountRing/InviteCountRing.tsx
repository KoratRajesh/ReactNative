import { useEffect } from 'react';
import { View } from 'react-native';
import Animated, {
  interpolate,
  useAnimatedProps,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { Circle, Svg } from 'react-native-svg';

import styles from './styles';
import { colors } from '@foundation';

import type { Props } from './types';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

const InviteCountRing = ({
  color = colors._newColors.primary.yaleBlue,
  completePercent,
  style,
}: Props) => {
  const fullRingOffset = 800;
  const emptyRingOffset = 1200;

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
      <Svg fill={'none'} viewBox="0 0 72 72">
        <AnimatedCircle
          cx={36}
          cy={36}
          r={36}
          stroke={colors._newColors.common.white}
          strokeDasharray={392}
          strokeLinecap="round"
          strokeWidth={4}
        />
        <AnimatedCircle
          animatedProps={circleProps}
          cx={36}
          cy={36}
          r={32}
          stroke={color}
          strokeDasharray={400}
          strokeLinecap="round"
          strokeWidth={8}
        />
      </Svg>
    </View>
  );
};

export default InviteCountRing;
