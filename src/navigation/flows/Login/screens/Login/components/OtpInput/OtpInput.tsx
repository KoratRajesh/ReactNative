import { forwardRef, useState } from 'react';
import { TextInput, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  withTiming,
} from 'react-native-reanimated';

import { StyledText, TextField } from '@components';

import styles from './styles';
import { colors } from '@foundation';

import type { DigitBoxProps, Props } from './types';

const DIGIT_PLACEHOLDER = '0';

const TIMING_CONFIG = {
  duration: 150,
  easing: Easing.inOut(Easing.ease),
};

const OtpInput = forwardRef<TextInput, Props>(
  (
    {
      value,
      onChangeText,
      isInvalid = false,
      length = 6,
      invalidFeedbackText,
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
          placeholder={DIGIT_PLACEHOLDER}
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
          invalidFeedbackText={invalidFeedbackText}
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

const DigitBox = ({
  isFocused,
  isInvalid,
  value,
  placeholder = DIGIT_PLACEHOLDER,
}: DigitBoxProps) => {
  const boxStyle = useAnimatedStyle(() => {
    let backgroundColor: string = isFocused ? colors.titanWhite : colors.white;
    let borderColor: string = isFocused ? colors.lilacPurple : colors.black;
    if (isInvalid) {
      backgroundColor = colors.redAccent;
      borderColor = colors.cinnabarRed;
    }

    return {
      backgroundColor: withTiming(backgroundColor, TIMING_CONFIG),
      borderColor: withTiming(borderColor, TIMING_CONFIG),
    };
  });

  return (
    <Animated.View style={[styles.digitBox, boxStyle]}>
      <StyledText
        variant="b1"
        style={{
          ...styles.digitInput,
          color: value ? colors.black : colors.philippineGray,
        }}
      >
        {value ?? placeholder}
      </StyledText>
    </Animated.View>
  );
};

export default OtpInput;
