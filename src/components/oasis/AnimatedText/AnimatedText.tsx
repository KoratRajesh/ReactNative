import * as Haptics from 'expo-haptics';
import { useCallback, useEffect, useMemo, useRef } from 'react';
import { Animated, Platform, Vibration, View } from 'react-native';
import StyledText from '../StyledText';
import styles from './styles';
import { Props } from './types';

const AnimatedStyledText = Animated.createAnimatedComponent(StyledText);

const AnimatedText = ({
  content,
  duration = 1000,
  containerStyle,
  style,
  onFinish,
  forPovCard = false,
  disableHaptics = false,
  ...props
}: Props) => {
  const wordsArr = useMemo(() => content.trim().split(' '), [content]);
  const animatedValues = useRef(wordsArr.map(() => new Animated.Value(0)));
  const hasAnimatedOnce = useRef(false);
  const rafId = useRef<number | null>(null);

  useEffect(() => {
    if (animatedValues.current.length !== wordsArr.length) {
      animatedValues.current = wordsArr.map(() => new Animated.Value(0));
    }
  }, [wordsArr]);

  const triggerHaptic = useCallback(() => {
    if (disableHaptics) return;

    if (Platform.OS === 'ios') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    } else {
      Vibration.cancel();
      Vibration.vibrate(10);
    }
  }, [disableHaptics]);

  const animated = useCallback(() => {
    const delayPerWord = duration / 5;
    const animations = animatedValues.current.map((value) =>
      Animated.timing(value, {
        toValue: 1,
        duration,
        useNativeDriver: true,
      })
    );

    Animated.stagger(delayPerWord, animations).start(({ finished }) => {
      if (finished) {
        rafId.current = requestAnimationFrame(() => {
          onFinish?.();
        });
      }
    });

    return () => {
      if (rafId.current) {
        cancelAnimationFrame(rafId.current);
      }
    };
  }, [duration, onFinish]);

  const povAnimated = useCallback(() => {
    animatedValues.current.forEach((val) => val.setValue(0));
    const delayPerWord = duration / 5;
    const animations = animatedValues.current.map((value) =>
      Animated.timing(value, {
        toValue: 1,
        duration,
        useNativeDriver: true,
      })
    );

    Animated.stagger(delayPerWord, animations).start(({ finished }) => {
      if (finished) {
        rafId.current = requestAnimationFrame(() => {
          onFinish?.();
        });
      }
    });

    if (!disableHaptics) {
      wordsArr.forEach(() => {
        requestAnimationFrame(() => {
          triggerHaptic();
        });
      });
    }

    return () => {
      if (rafId.current) {
        cancelAnimationFrame(rafId.current);
      }
    };
  }, [wordsArr, duration, onFinish, triggerHaptic, disableHaptics]);

  useEffect(() => {
    if (hasAnimatedOnce.current) return;
    hasAnimatedOnce.current = true;

    const cleanup = forPovCard ? povAnimated() : animated();
    return cleanup;
  }, [forPovCard, animated, povAnimated]);

  return (
    <View style={[containerStyle, styles.textWrapper]}>
      {wordsArr.map((word, index) => (
        <AnimatedStyledText
          key={`${word}-${index}`}
          style={[style, { opacity: animatedValues.current[index] }]}
          {...props}
        >
          {word}{' '}
        </AnimatedStyledText>
      ))}
    </View>
  );
};

export default AnimatedText;
