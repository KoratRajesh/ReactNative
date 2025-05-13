import { useEffect } from 'react';
import { View, ViewStyle } from 'react-native';
import Svg from 'react-native-svg';
import Animated, {
  useAnimatedProps,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { colors } from '@foundation';
import { Circle } from 'react-native-svg';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);
const ProgressRing = ({
  completePercent,
  style,
  strokeWidth = 3,
}: {
  completePercent: number;
  strokeWidth?: number;
  style?: ViewStyle;
}) => {
  const radius = 62.5;
  const circumference = 2 * Math.PI * radius;

  const progress = useSharedValue(0);

  const circleProps = useAnimatedProps(() => {
    const offset = circumference * (1 - progress.value);

    return {
      strokeDashoffset: offset,
    };
  });

  useEffect(() => {
    progress.value = withSpring(Math.min(1, completePercent / 100), {
      damping: 20,
      mass: 3,
    });
  }, [progress, completePercent]);

  return (
    <View style={style}>
      <Svg fill="none" viewBox="0 0 128 128">
        <AnimatedCircle
          animatedProps={circleProps}
          cx={64}
          cy={64}
          origin="64, 64"
          r={radius}
          rotation="-90"
          stroke={colors.background.tidalGreen}
          strokeDasharray={circumference}
          strokeLinecap="round"
          strokeWidth={strokeWidth}
        />
      </Svg>
    </View>
  );
};

export default ProgressRing;
