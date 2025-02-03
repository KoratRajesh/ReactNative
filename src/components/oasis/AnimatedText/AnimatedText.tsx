import { useCallback, useEffect, useRef } from 'react';
import { View, Animated } from 'react-native';
import { Props } from './types';
import StyledText from '../StyledText';
import styles from './styles';
// import * as Haptics from 'expo-haptics';
const AnimatedStyledText = Animated.createAnimatedComponent(StyledText);

const AnimatedText = ({
  content,
  duration = 1000,
  containerStyle,
  style,
  onFinish,
  ...props
}: Props) => {
  const wordsArr = content.trim().split(' ');

  const animatedValues = useRef(wordsArr.map(() => new Animated.Value(0)));
  // const giveHaptic = () => {
  //   Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  // };

  useEffect(() => {
    if (animatedValues.current.length !== wordsArr.length) {
      animatedValues.current = wordsArr.map(() => new Animated.Value(0));
    }
  }, [content, wordsArr]);

  const animated = useCallback(() => {
    let timeoutId: NodeJS.Timeout;
    const animations = wordsArr.map((_, i) =>
      Animated.timing(animatedValues.current[i], {
        toValue: 1,
        duration,
        useNativeDriver: true,
      })
    );

    Animated.stagger(duration / 5, animations).start(() => {
      const timeoutDuration = duration * (wordsArr.length / 5) * 1.1;
      wordsArr.forEach((_, i) => {
        setTimeout(() => {
          console.log('haptic', i);
          // giveHaptic(); // Trigger haptic feedback
        }, (i + 1) * (duration / wordsArr.length)); // Spread out the haptic feedback calls
      });
      timeoutId = setTimeout(() => {
        if (onFinish) {
          onFinish();
        }
      }, timeoutDuration);
    });

    return () => {
      clearTimeout(timeoutId);
    };
  }, [wordsArr, duration, onFinish]);

  useEffect(() => {
    animated();
  }, [content, animated]);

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
