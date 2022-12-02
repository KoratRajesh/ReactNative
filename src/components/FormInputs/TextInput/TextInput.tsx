import { forwardRef, useRef, useState } from 'react';
import {
  NativeSyntheticEvent,
  Pressable,
  TextInput as RNTextInput,
  TextInputFocusEventData,
} from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  withTiming,
} from 'react-native-reanimated';

import { Stack } from '@components/Stack';

import { states } from '../states';

import styles from './styles';
import { dimensions } from '@foundation';

import { Props } from './types';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);
const AnimatedTextInput = Animated.createAnimatedComponent(RNTextInput);

const TIMING_CONFIG = {
  duration: 150,
  easing: Easing.inOut(Easing.ease),
};

// TODO: Use RawInput inside to remove duplicate code.
const TextInput = forwardRef<RNTextInput, Props>(
  (
    {
      icon,
      style,
      iconPosition = 'left',
      isDisabled = false,
      isInvalid = false,
      onFocus,
      onBlur,
      ...props
    },
    ref
  ) => {
    const stackDirection = iconPosition === 'right' ? 'row-reverse' : 'row';

    const [isFocused, setIsFocused] = useState(false);
    const inputRef = useRef<RNTextInput | null>(null);
    const focusInput = () => {
      if (ref && typeof ref !== 'function') {
        ref.current?.focus();
      } else if (inputRef.current) {
        inputRef.current.focus();
      }

      setIsFocused(true);
    };
    const blurInput = (e: NativeSyntheticEvent<TextInputFocusEventData>) => {
      setIsFocused(false);
      if (onBlur) {
        onBlur(e);
      }
    };

    const focusHandler = (e: NativeSyntheticEvent<TextInputFocusEventData>) => {
      focusInput();
      if (onFocus) {
        onFocus(e);
      }
    };

    let inputState: keyof typeof states = 'default';
    if (isDisabled) {
      inputState = 'disabled';
    } else if (isInvalid) {
      inputState = 'invalid';
    } else if (isFocused) {
      inputState = 'focused';
    }

    const {
      backgroundColor,
      borderColor,
      placeholderColor,
      color: textColor,
    } = states[inputState];

    const wrapperStyle = useAnimatedStyle(() => {
      return {
        backgroundColor: withTiming(backgroundColor, TIMING_CONFIG),
        borderColor: withTiming(borderColor, TIMING_CONFIG),
      };
    });

    const textInputStyle = useAnimatedStyle(() => {
      return { color: withTiming(textColor, TIMING_CONFIG) };
    });

    return (
      <AnimatedPressable
        style={[styles.wrapper, wrapperStyle, style]}
        onPress={focusInput}
      >
        <Stack direction={stackDirection} gap={dimensions[2.5]}>
          {icon}
          <AnimatedTextInput
            ref={ref ?? inputRef}
            cursorColor={borderColor}
            editable={!isDisabled}
            placeholderTextColor={placeholderColor}
            style={[styles.input, textInputStyle]}
            onBlur={blurInput}
            onFocus={focusHandler}
            onPressOut={focusInput}
            {...props}
          />
        </Stack>
      </AnimatedPressable>
    );
  }
);

export { TextInput };
