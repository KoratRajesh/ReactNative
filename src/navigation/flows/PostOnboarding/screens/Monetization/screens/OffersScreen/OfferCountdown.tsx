import { StyledText } from '@components';
import { colors } from '@foundation';
import { useEffect, useState, useRef } from 'react';
import { View } from 'react-native';
import Animated, {
  useSharedValue,
  withSequence,
  withTiming,
  useAnimatedStyle,
} from 'react-native-reanimated';

// Format helper
function formatTime(seconds: number) {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  return [h, m, s].map((v) => String(v).padStart(2, '0')).join(':');
}

const AnimatedStyledText = Animated.createAnimatedComponent(StyledText);

const OfferCountdown = () => {
  const [remaining, setRemaining] = useState(5 * 3600 + 29 * 60 + 14);
  const scale = useSharedValue(1);
  const intervalRef = useRef<number | null>(null);

  useEffect(() => {
    if (remaining <= 0) return;
    intervalRef.current = setInterval(() => {
      setRemaining((r) => {
        if (r <= 1 && intervalRef.current) {
          clearInterval(intervalRef.current);
          return 0;
        }
        return r - 1;
      });
      scale.value = withSequence(
        withTiming(1.15, { duration: 150 }),
        withTiming(1, { duration: 150 })
      );
    }, 1000);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [remaining, scale]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
      }}
    >
      <StyledText style={{ color: colors.typography.vampireBlack }}>
        ⌛ Offer expires in
      </StyledText>
      <AnimatedStyledText
        style={[
          {
            color: colors.semantics.cinnamonRedRed_1,
            fontWeight: '600',
          },
          animatedStyle,
        ]}
      >
        {formatTime(remaining)} Hrs
      </AnimatedStyledText>
    </View>
  );
};

export default OfferCountdown;
