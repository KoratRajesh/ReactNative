import Animated, {
  Easing,
  useAnimatedStyle,
  withTiming,
} from 'react-native-reanimated';

import Show from '../../Show';
import { AnimatedStyledText } from '../../StyledText';

import states, { State } from '../variants';

import styles from './styles';

import type { Props } from './types';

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
  let inputState: State = 'default';
  if (isDisabled) {
    inputState = 'disabled';
  } else if (isInvalid) {
    inputState = 'invalid';
  } else if (isFocused) {
    inputState = 'focused';
  }

  const { backgroundColor, borderColor, placeholderColor } =
    states['v1'][inputState];

  const wrapperStyle = useAnimatedStyle(() => {
    return {
      backgroundColor: withTiming(backgroundColor, TIMING_CONFIG),
      borderColor: withTiming(borderColor, TIMING_CONFIG),
    };
  });

  const placeholderStyle = useAnimatedStyle(() => {
    return { color: withTiming(placeholderColor, TIMING_CONFIG) };
  });

  return (
    <Animated.View style={[styles.wrapper, wrapperStyle, style]} {...props}>
      {children}
      <Show when={!children}>
        <AnimatedStyledText style={placeholderStyle} variant="b1">
          {placeholder}
        </AnimatedStyledText>
      </Show>
    </Animated.View>
  );
};

export default RawInput;
