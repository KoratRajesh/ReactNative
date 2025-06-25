import { useEffect } from 'react';
import { View } from 'react-native';
import Animated, {
  interpolate,
  useAnimatedProps,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { Circle, Defs, LinearGradient, Stop, Svg } from 'react-native-svg';

import styles from './styles';
import { colors } from '@foundation';

import type { Props } from './types';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

const GradientProgressRing = ({
  color = colors.primary.yaleBlue,
  completePercent,
  style,
  gradientColors = ['#00CDA4', '#CDEF39', '#F1E05D', '#F69C0F', '#FD6A08'],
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
        {gradientColors?.length >= 2 && (
          <Defs>
            <LinearGradient id="progressGradient" x1="0" x2="1" y1="0" y2="1">
              {gradientColors.map((stopColor, index) => (
                <Stop
                  key={stopColor}
                  offset={`${(index / (gradientColors.length - 1)) * 100}%`}
                  stopColor={stopColor}
                />
              ))}
            </LinearGradient>
          </Defs>
        )}

        <Circle
          cx={64}
          cy={64}
          fill="none"
          r={62.5}
          stroke="black"
          strokeDasharray={392}
          strokeLinecap="round"
          strokeWidth={5}
        />

        <AnimatedCircle
          animatedProps={circleProps}
          cx={64}
          cy={64}
          r={62.5}
          strokeDasharray={392}
          strokeLinecap="round"
          strokeWidth={5}
          stroke={
            gradientColors?.length >= 2 ? 'url(#progressGradient)' : color
          }
        />
      </Svg>
    </View>
  );
};

export default GradientProgressRing;
