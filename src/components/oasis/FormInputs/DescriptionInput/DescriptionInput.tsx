import { forwardRef, MutableRefObject, useRef, useState } from 'react';
import {
  ColorValue,
  NativeSyntheticEvent,
  Pressable,
  TextInput,
  TextInputFocusEventData,
} from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  withTiming,
} from 'react-native-reanimated';

import { SendIcon } from '../../Icon';
import Show from '../../Show';

import states, { State } from '../variants';

import styles from './styles';
import { colors, dimensions } from '@foundation';

import type { Props } from './types';

const TIMING_CONFIG = {
  duration: 150,
  easing: Easing.inOut(Easing.ease),
};

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);
const AnimatedTextInput = Animated.createAnimatedComponent(TextInput);

const DescriptionInput = forwardRef<TextInput, Props>(
  (
    {
      clearTextOnSubmit = false,
      hasIcon = true,
      isDisabled = false,
      defaultValue,
      onBlur,
      onChangeText,
      onFocus,
      onSubmit,
      ...props
    },
    ref
  ) => {
    const [isEmpty, setIsEmpty] = useState((defaultValue?.length ?? 0) === 0);

    const inputRef = useRef<TextInput | null>(null);
    const focusInput = () => {
      if (ref && typeof ref !== 'function') {
        ref.current?.focus();
      } else if (inputRef.current) {
        inputRef.current.focus();
      }

      setIsFocused(true);
    };

    const [isFocused, setIsFocused] = useState(false);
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
    const textChangeHandler = (text: string) => {
      setIsEmpty(text.length === 0);
      if (onChangeText) {
        onChangeText(text);
      }
    };
    const submitHandler = () => {
      let currentRef: MutableRefObject<TextInput | null> | null = null;

      if (ref && typeof ref !== 'function') {
        currentRef = ref;
      } else if (inputRef.current) {
        currentRef = inputRef;
      }

      if (currentRef) {
        currentRef.current?.blur();
        if (clearTextOnSubmit) {
          setIsEmpty(true);
          currentRef.current?.clear();
        }
      }

      setIsFocused(false);
      if (onSubmit) {
        onSubmit();
      }
    };

    let iconFillColor: ColorValue = colors.aquamarineGreen;
    let iconOutlineColor: ColorValue = colors.vampireBlack;
    if (isDisabled || isEmpty) {
      iconFillColor = colors.chillGrey3;
      iconOutlineColor = colors.dGray;
    }

    let inputState: State = 'default';
    if (isDisabled) {
      inputState = 'disabled';
    } else if (isFocused) {
      inputState = 'focused';
    }

    const {
      backgroundColor,
      borderColor,
      placeholderColor,
      color: textColor,
    } = states['experimental'][inputState];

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
        style={[styles.wrapper, wrapperStyle]}
        onPress={focusInput}
      >
        <AnimatedTextInput
          ref={ref ?? inputRef}
          multiline
          cursorColor={borderColor}
          editable={!isDisabled}
          placeholderTextColor={placeholderColor}
          style={[styles.input, textInputStyle]}
          textAlignVertical="top"
          verticalAlign="top"
          onBlur={blurInput}
          onChangeText={textChangeHandler}
          onFocus={focusHandler}
          onPressOut={focusInput}
          {...props}
        />
        <Show when={hasIcon}>
          <Pressable disabled={isDisabled || isEmpty} onPress={submitHandler}>
            <SendIcon
              color={iconOutlineColor}
              fillColor={iconFillColor}
              size={dimensions[6]}
            />
          </Pressable>
        </Show>
      </AnimatedPressable>
    );
  }
);

export default DescriptionInput;
