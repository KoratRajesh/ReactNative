import { StyledText } from '@components';
import { colors } from '@foundation';
import { useEffect, useState, useRef, useMemo } from 'react';
import { View } from 'react-native';
import Animated, {
  useSharedValue,
  withSequence,
  withTiming,
  useAnimatedStyle,
} from 'react-native-reanimated';

const AnimatedStyledText = Animated.createAnimatedComponent(StyledText);

type OfferCountdownProps = {
  timeInMs: number;
  onTimeEnd: () => void;
  color?: string;
  prefix?: string;
};

const OfferCountdown = ({
  timeInMs,
  onTimeEnd,
  color,
  prefix,
}: OfferCountdownProps) => {
  const [remainingTime, setRemainingTime] = useState(timeInMs);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const hasEnded = useRef(false);
  const scale = useSharedValue(1);

  useEffect(() => {
    setRemainingTime(timeInMs);
    hasEnded.current = false;
  }, [timeInMs]);

  useEffect(() => {
    if (remainingTime <= 0) return;

    intervalRef.current = setInterval(() => {
      setRemainingTime((prev) => {
        const newTime = prev - 1000;
        if (newTime <= 0) {
          if (intervalRef.current) clearInterval(intervalRef.current);
          if (!hasEnded.current) {
            hasEnded.current = true;
            onTimeEnd?.();
          }
          return 0;
        }
        return newTime;
      });

      scale.value = withSequence(
        withTiming(1.15, { duration: 150 }),
        withTiming(1, { duration: 150 })
      );
    }, 1000);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [onTimeEnd, scale, remainingTime]);

  const time = useMemo(() => {
    const hours = Math.floor(remainingTime / 3600000);
    const minutes = Math.floor((remainingTime % 3600000) / 60000);
    const seconds = Math.floor((remainingTime % 60000) / 1000);
    return { hours, minutes, seconds };
  }, [remainingTime]);

  const formatTime = (val: number) => String(val).padStart(2, '0');

  const unitLabel = time.hours > 0 ? 'Hrs' : time.minutes > 0 ? 'Mins' : 'Secs';

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
      <StyledText style={{ color: colors.common.white }}>
        {prefix || '⌛ Offer expires in'}
      </StyledText>
      <AnimatedStyledText
        style={[
          {
            color: color || colors.semantics.cinnamonRedRed_1,
            fontWeight: '600',
          },
          animatedStyle,
        ]}
      >
        {time.hours}:{formatTime(time.minutes)}:{formatTime(time.seconds)}{' '}
        {unitLabel}
      </AnimatedStyledText>
    </View>
  );
};

export default OfferCountdown;
