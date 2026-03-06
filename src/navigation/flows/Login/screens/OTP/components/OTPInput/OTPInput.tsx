import React, { forwardRef, useRef, useState } from 'react';
import { Pressable, TextInput, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  withTiming,
} from 'react-native-reanimated';

import { StyledText, TextField } from '@components';

import styles from './styles';
import { borderWidths, colors } from '@foundation';

import type { DigitBoxProps, Props } from './types';

const TIMING_CONFIG = {
  duration: 150,
  easing: Easing.inOut(Easing.ease),
};

const OTPInput = forwardRef<TextInput, Props>(
  (
    {
      invalidFeedbackMessage,
      value,
      onChangeText,
      isInvalid = false,
      length = 6,
      ...props
    },
    ref
  ) => {
    const [isFocused, setIsFocused] = useState(false);
    const inputRef = useRef<TextInput>(null);
    const focusField = () => setIsFocused(true);
    const blurField = () => setIsFocused(false);
    // Imperatively focus the hidden input — needed on iOS so the keyboard
    // reopens when the user taps the digit boxes after dismissing the keyboard.
    const focusInput = () => {
      inputRef.current?.focus();
      setIsFocused(true);
    };

    const renderedDigitBoxes: React.ReactElement[] = [];
    for (let index = 0; index < length; index++) {
      const digit = value.charAt(index);
      const isDigitEmpty = digit.length === 0;

      renderedDigitBoxes.push(
        <DigitBox
          key={index}
          isFocused={isFocused}
          isInvalid={isInvalid}
          value={!isDigitEmpty ? digit : null}
        />
      );
    }

    return (
      <View style={styles.wrapper}>
        {/* Pressable wrapper ensures tapping anywhere on the digit boxes
            triggers an imperative .focus() call, reopening the keyboard on iOS */}
        <Pressable style={styles.digitBoxList} onPress={focusInput}>
          {renderedDigitBoxes}
        </Pressable>

        <TextField
          ref={(node) => {
            // Forward ref to both the caller and our internal ref
            inputRef.current = node;
            if (typeof ref === 'function') {
              ref(node);
            } else if (ref) {
              (ref as React.MutableRefObject<TextInput | null>).current = node;
            }
          }}
          autoFocus
          blurOnSubmit
          caretHidden
          disableFullscreenUI
          autoComplete="sms-otp"
          autoCorrect={false}
          clearButtonMode="never"
          invalidFeedbackText={invalidFeedbackMessage}
          isInvalid={isInvalid}
          keyboardType="number-pad"
          maxLength={length}
          spellCheck={false}
          style={styles.textInput}
          textContentType="oneTimeCode"
          underlineColorAndroid="transparent"
          onBlur={blurField}
          onChangeText={onChangeText}
          onFocus={focusField}
          onSubmitEditing={blurField}
          {...props}
        />
      </View>
    );
  }
);

const DigitBox = ({ isFocused, isInvalid, value }: DigitBoxProps) => {
  const boxStyle = useAnimatedStyle(() => {
    let borderColor: string = isFocused
      ? colors.primary.yaleBlue
      : colors.divider.dividerBlueDiv;
    let borderWidth: number = borderWidths['normal'];

    if (isInvalid) {
      borderColor = colors.semantics.cinnamonRed;
      borderWidth = borderWidths['thick'];
    }

    return {
      borderColor: withTiming(borderColor, TIMING_CONFIG),
      borderWidth: withTiming(borderWidth, TIMING_CONFIG),
      backgroundColor: !value
        ? colors.common.white
        : colors.primary.blueShadesBlue_10,
    };
  });

  return (
    <Animated.View style={[styles.digitBox, boxStyle]}>
      <StyledText
        variant="b1"
        style={{
          ...styles.digitInput,
          color: isInvalid ? colors.semantics.cinnamonRed : colors.common.black,
        }}
      >
        {value}
      </StyledText>
    </Animated.View>
  );
};

export default OTPInput;
