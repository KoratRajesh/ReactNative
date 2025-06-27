import { useCallback, useEffect } from 'react';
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
  children,
  increasedBy,
}: Props) => {
  const radius = 61; 
  const circumference = 2 * Math.PI * radius;
  const fullRingOffset = 0;
  const emptyRingOffset = circumference;

  const progress = useSharedValue(0);
  const circleProps = useAnimatedProps(() => {
    return {
      strokeDashoffset: interpolate(
        progress.value,
        [0, 1],
        [circumference, 0]
      ),
    };
  });

  const blackCircleProps = useAnimatedProps(() => {
    const progressLength = progress.value * circumference;
    const blackLength = circumference - progressLength;
    return {
      strokeDasharray: `0 ${progressLength} ${blackLength} 0`,
      strokeDashoffset: 0,
    };
  });
  const onProgressDone=useCallback(()=>{
    console.log('onProgressDone',completePercent,increasedBy)
    progress.value = withSpring(
      Math.min(1, (completePercent+(increasedBy||0)) / 100), 
      {
        damping: 20,
        mass: 3,
      }
    );
  },[increasedBy])
  useEffect(() => {
    const timer = setTimeout(() => {
      progress.value = withSpring(
        Math.min(1, completePercent / 100), 
        {
          damping: 20,
          mass: 3,
        },
      );
    }, 1000);

    return () => clearTimeout(timer);
  }, []);
  useEffect(() => {
    if(!increasedBy) return;
    const timer = setTimeout(() => {
      progress.value = withSpring(
        Math.min(1, (completePercent+increasedBy) / 100), 
        {
          damping: 20,
          mass: 3,
        },
      );
    }, 1500);

    return () => clearTimeout(timer);
  }, []);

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

        <AnimatedCircle
          animatedProps={circleProps}
          cx={64}
          cy={64}
          r={radius}
          strokeDasharray={circumference}
          strokeLinecap="round"
          strokeWidth={8}
          fill="none"
          stroke={
            gradientColors?.length >= 2 ? 'url(#progressGradient)' : color
          }
        />

        <AnimatedCircle
          animatedProps={blackCircleProps}
          cx={64}
          cy={64}
          r={radius}
          strokeLinecap="round"
          strokeWidth={8}
          fill="none"
          stroke="rgba(0, 0, 0, 0.8)"
        />
      </Svg>
      {children && (
        <View style={styles.childrenContainer}>
          {children}
        </View>
      )}
    </View>
  );
};

export default GradientProgressRing;
