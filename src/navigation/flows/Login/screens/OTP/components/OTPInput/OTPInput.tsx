import { forwardRef, useState } from 'react';
import { TextInput, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  withTiming,
} from 'react-native-reanimated';

import { StyledText, TextField } from '@components';

import styles from './styles';
import { borderWidths, colors } from '@foundation';

import type { DigitBoxProps, Props } from './types';

const FOCUSED_FIELD_BORDER_COLOR = '#1576B8';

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
    const focusField = () => setIsFocused(true);
    const blurField = () => setIsFocused(false);

    const renderedDigitBoxes: JSX.Element[] = [];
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
        <View style={styles.digitBoxList}>{renderedDigitBoxes}</View>

        <TextField
          ref={ref}
          autoFocus
          caretHidden
          disableFullscreenUI
          autoComplete="sms-otp"
          autoCorrect={false}
          blurOnSubmit={false}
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
          onPressOut={focusField}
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
      ? FOCUSED_FIELD_BORDER_COLOR
      : colors.black;
    let borderWidth: number = isFocused
      ? borderWidths['thick']
      : borderWidths['zero'];
    if (isInvalid) {
      borderColor = colors.cinnabarRed;
      borderWidth = borderWidths['thick'];
    }

    return {
      borderColor: withTiming(borderColor, TIMING_CONFIG),
      borderWidth: withTiming(borderWidth, TIMING_CONFIG),
    };
  });

  return (
    <Animated.View style={[styles.digitBox, boxStyle]}>
      <StyledText
        variant="b1"
        style={{
          ...styles.digitInput,
          color: isInvalid ? colors.cinnabarRed : colors.black,
        }}
      >
        {value}
      </StyledText>
    </Animated.View>
  );
};

export default OTPInput;
