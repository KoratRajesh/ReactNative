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
import type { Props } from './types';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

const GradientProgressRing = ({
  completePercent,
  style,
  gradientColors = ['#00CDA4', '#CDEF39', '#F1E05D', '#F69C0F', '#FD6A08'],
  children,
  increasedBy,
}: Props) => {
  const radius = 61;
  const circumference = 2 * Math.PI * radius;
  const center = 64;
  const strokeWidth = 8;

  const progress = useSharedValue(0);
  const segments = [
    {
      startAngle: 0,
      endAngle: 72,
      startColor: gradientColors[0],
      endColor: gradientColors[1],
    },
    {
      startAngle: 72,
      endAngle: 144,
      startColor: gradientColors[1],
      endColor: gradientColors[2],
    },
    {
      startAngle: 144,
      endAngle: 216,
      startColor: gradientColors[2],
      endColor: gradientColors[3],
    },
    {
      startAngle: 216,
      endAngle: 288,
      startColor: gradientColors[3],
      endColor: gradientColors[4],
    },
    {
      startAngle: 288,
      endAngle: 360,
      startColor: gradientColors[4],
      endColor: gradientColors[0],
    },
  ];

  // Animated props for the progress circle
  const circleProps = useAnimatedProps(() => {
    return {
      strokeDashoffset: interpolate(progress.value, [0, 1], [circumference, 0]),
    };
  });

  useEffect(() => {
    const timer = setTimeout(() => {
      progress.value = withSpring(Math.min(1, completePercent / 100), {
        damping: 20,
        mass: 3,
      });
    }, 1000);

    return () => clearTimeout(timer);
  }, [completePercent, progress]);

  useEffect(() => {
    if (!increasedBy) return;
    const timer = setTimeout(() => {
      progress.value = withSpring(
        Math.min(1, (completePercent + increasedBy) / 100),
        {
          damping: 20,
          mass: 3,
        }
      );
    }, 1500);

    return () => clearTimeout(timer);
  }, [completePercent, increasedBy, progress]);

  return (
    <View style={[styles.wrapper, style]}>
      <Svg fill="none" viewBox="0 0 128 128">
        <Defs>
          {segments.map((segment, index) => (
            <LinearGradient
              key={`gradient-${index}`}
              id={`segmentGradient${index}`}
              x1="0%"
              x2="100%"
              y1="0%"
              y2="100%"
              gradientTransform={`rotate(${
                22.6 + index * 72
              } ${center} ${center})`}
            >
              <Stop offset="0%" stopColor={segment.startColor} />
              <Stop offset="100%" stopColor={segment.endColor} />
            </LinearGradient>
          ))}

          {/* Single gradient for fallback */}
          <LinearGradient
            gradientTransform={`rotate(22.6 ${center} ${center})`}
            id="progressGradient"
            x1="0%"
            x2="100%"
            y1="0%"
            y2="100%"
          >
            <Stop offset="22.7%" stopColor={gradientColors[0]} />
            <Stop offset="37.63%" stopColor={gradientColors[1]} />
            <Stop offset="52.56%" stopColor={gradientColors[2]} />
            <Stop offset="67.49%" stopColor={gradientColors[3]} />
            <Stop offset="82.42%" stopColor={gradientColors[4]} />
          </LinearGradient>
        </Defs>

        {/* Background circle */}
        <Circle
          cx={center}
          cy={center}
          fill="none"
          r={radius}
          stroke="rgba(0, 0, 0, 1)"
          strokeWidth={strokeWidth}
        />

        {/* Method 1: Single circle with complex gradient (simpler but less accurate) */}
        <AnimatedCircle
          animatedProps={circleProps}
          cx={center}
          cy={center}
          fill="none"
          r={radius}
          stroke="url(#progressGradient)"
          strokeDasharray={circumference}
          strokeLinecap="round"
          strokeWidth={strokeWidth}
          transform={`rotate(18 ${center} ${center})`}
        />
      </Svg>
      {children ? (
        <View style={styles.childrenContainer}>{children}</View>
      ) : null}
    </View>
  );
};

export default GradientProgressRing;
