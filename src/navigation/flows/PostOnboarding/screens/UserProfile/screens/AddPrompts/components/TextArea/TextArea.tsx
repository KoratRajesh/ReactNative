import {
  NativeSyntheticEvent,
  TextInput,
  TextInputFocusEventData,
  View,
} from 'react-native';
import styles from './styles';
import type { Props } from './types';
import { useState } from 'react';
import { colors } from '@foundation';

const TextArea = ({ onFocus, onBlur, ...props }: Props) => {
  // const { isSingleLine } = props;
  const { isSingleLine, numberOfLines = 1 } = props;
  const [isFocused, setIsFocused] = useState(false);
  const bgColor = !isFocused
    ? colors.common.white
    : colors.primary.blueShadesBlue_10;
  const borderColor = !isFocused
    ? colors.typography.blueDisabled
    : colors.primary.yaleBlue;
  const lineHeight = 20;
  const height = isSingleLine ? lineHeight : lineHeight * numberOfLines;
  const focusInput = (e: NativeSyntheticEvent<TextInputFocusEventData>) => {
    setIsFocused(true);
    if (onFocus) {
      onFocus(e);
    }
  };

  const blurInput = (e: NativeSyntheticEvent<TextInputFocusEventData>) => {
    setIsFocused(false);
    if (onBlur) {
      onBlur(e);
    }
  };

  return (
    <View style={[styles.wrapper, { backgroundColor: bgColor, borderColor }]}>
      <TextInput
        multiline={!isSingleLine}
        style={[styles.input, { minHeight: height, height }]}
        textAlignVertical="top"
        onBlur={blurInput}
        onFocus={focusInput}
        {...props}
      />
    </View>
  );
};

export default TextArea;
