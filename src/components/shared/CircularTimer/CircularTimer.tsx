import { CrossIcon, StyledText } from '@components';
import { colors, dimensions } from '@foundation';
import { useEffect, useRef, useState } from 'react';
import { View, Animated, Pressable, Easing } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import styles from './styles';
import { CircularTimerProps } from './types';
const AnimatedCircle = Animated.createAnimatedComponent(Circle);

const CircularTimer = ({
  onClose,
  seconds,
  onTimeout,
  showCrossBorder = false,
  crossIconColor = colors.common.white,
  circleFillColor = colors.common.black,
  progressColor = colors.background.tidalGreen,
  progressBgColor = colors.typography.onyx,
  crossStrokeWidth,
}: CircularTimerProps) => {
  const [secondsLeft, setSecondsLeft] = useState(seconds);
  const [showCloseIcon, setShowCloseIcon] = useState(false);
  const animatedProgress = useRef(new Animated.Value(0)).current;

  const size = 32;
  const strokeWidth = 2;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  useEffect(() => {
    setTimeout(() => {
      Animated.timing(animatedProgress, {
        toValue: 1,
        duration: (seconds + 1) * 1000,
        easing: Easing.inOut(Easing.quad),
        useNativeDriver: true,
      }).start();
    }, 1000);
  }, [animatedProgress, seconds]);

  useEffect(() => {
    if (showCloseIcon) return;
    if (secondsLeft > 0) {
      const interval = setInterval(() => {
        setSecondsLeft((prev) => prev - 1);
      }, 1000);
      return () => clearInterval(interval);
    } else {
      setShowCloseIcon(true);
      if (onTimeout) onTimeout();
    }
  }, [onTimeout, secondsLeft, showCloseIcon]);

  const strokeDashoffset = animatedProgress.interpolate({
    inputRange: [0, 1],
    outputRange: [circumference, 0],
  });

  if (showCloseIcon) {
    return (
      <Pressable onPress={onClose}>
        <View
          style={[
            styles.crossBtnWrap,
            showCrossBorder && { borderColor: colors.typography.onyx },
          ]}
        >
          <CrossIcon
            color={crossIconColor}
            size={showCrossBorder ? dimensions[5] : dimensions[6]}
            strokeWidth={crossStrokeWidth}
          />
        </View>
      </Pressable>
    );
  }

  return (
    <View style={styles.timerViewWrapper}>
      <Svg height={size} width={size}>
        <Circle
          cx={size / 2}
          cy={size / 2}
          fill={circleFillColor}
          r={radius}
          stroke={progressColor}
          strokeWidth={strokeWidth}
        />
        <AnimatedCircle
          cx={size / 2}
          cy={size / 2}
          fill="none"
          origin={`${size / 2}, ${size / 2}`}
          r={radius}
          rotation="-90"
          stroke={progressBgColor}
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          strokeWidth={strokeWidth}
        />
      </Svg>
      <StyledText
        variant="b1-m"
        style={{
          color: progressColor,
          position: 'absolute',
        }}
      >
        {secondsLeft}
      </StyledText>
    </View>
  );
};

export default CircularTimer;
