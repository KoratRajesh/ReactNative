import { View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  withTiming,
} from 'react-native-reanimated';

import { Stack, StyledText, TextField } from '@components';

import styles from './styles';
import { colors, dimensions } from '@foundation';

import { DigitBoxProps, Props } from './types';

const DIGIT_PLACEHOLDER = '0';

const TIMING_CONFIG = {
  duration: 150,
  easing: Easing.inOut(Easing.ease),
};

const OtpInput = ({
  value,
  onChangeText,
  isInvalid = false,
  length = 6,
  ...props
}: Props) => {
  const renderedDigitBoxes: JSX.Element[] = [];
  for (let index = 0; index < length; index++) {
    const digit = value.charAt(index);
    const isDigitEmpty = digit.length === 0;

    renderedDigitBoxes.push(
      <DigitBox
        key={index}
        isInvalid={isInvalid}
        placeholder={DIGIT_PLACEHOLDER}
        value={!isDigitEmpty ? digit : null}
      />
    );
  }

  return (
    <View style={styles.wrapper}>
      <Stack direction="row" gap={dimensions[2]} style={styles.digitBoxList}>
        {renderedDigitBoxes}
      </Stack>

      <TextField
        caretHidden
        disableFullscreenUI
        autoCapitalize="characters"
        autoCorrect={false}
        blurOnSubmit={false}
        clearButtonMode="never"
        invalidFeedbackText="Wrong OTP entered"
        isInvalid={isInvalid}
        keyboardType="number-pad"
        maxLength={length}
        spellCheck={false}
        style={styles.textInput}
        underlineColorAndroid="transparent"
        onChangeText={onChangeText}
        {...props}
      />
    </View>
  );
};

const DigitBox = ({
  isInvalid,
  value,
  placeholder = DIGIT_PLACEHOLDER,
}: DigitBoxProps) => {
  const boxStyle = useAnimatedStyle(() => {
    const backgroundColor = isInvalid ? colors.redAccent : colors.white;
    const borderColor = isInvalid ? colors.cinnabarRed : colors.black;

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

export { OtpInput };
