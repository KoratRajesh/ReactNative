import Animated, {
  Easing,
  useAnimatedStyle,
  withTiming,
} from 'react-native-reanimated';

import { states } from '../states';

import styles from './styles';

import { Props } from './types';
import { AnimatedStyledText } from '@components/StyledText';

const TIMING_CONFIG = {
  duration: 150,
  easing: Easing.inOut(Easing.ease),
};

const RawInput = ({
  isDisabled = false,
  isFocused = false,
  isInvalid = false,
  children,
  placeholder,
  style,
  ...props
}: Props) => {
  let inputState: keyof typeof states = 'default';
  if (isDisabled) {
    inputState = 'disabled';
  } else if (isInvalid) {
    inputState = 'invalid';
  } else if (isFocused) {
    inputState = 'focused';
  }

  const { backgroundColor, borderColor, placeholderColor } = states[inputState];

  const wrapperStyle = useAnimatedStyle(() => {
    return {
      backgroundColor: withTiming(backgroundColor, TIMING_CONFIG),
      borderColor: withTiming(borderColor, TIMING_CONFIG),
    };
  });

  const placeholderStyle = useAnimatedStyle(() => {
    return {
      color: withTiming(placeholderColor, TIMING_CONFIG),
    };
  });

  const renderedContent = children ?? (
    <AnimatedStyledText style={placeholderStyle} variant="b1">
      {placeholder}
    </AnimatedStyledText>
  );

  return (
    <Animated.View style={[styles.wrapper, wrapperStyle, style]} {...props}>
      {renderedContent}
    </Animated.View>
  );
};

export { RawInput };
