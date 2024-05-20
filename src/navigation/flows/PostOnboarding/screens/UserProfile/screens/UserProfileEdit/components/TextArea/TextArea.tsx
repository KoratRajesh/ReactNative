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
  const { isSingleLine } = props;
  const [isFocused, setIsFocused] = useState(false);
  const bgColor = !isFocused
    ? colors._newColors.common.white
    : colors._newColors.primary.blueShadesBlue_10;
  const borderColor = !isFocused
    ? colors._newColors.typography.blueDisabled
    : colors._newColors.primary.yaleBlue;

  const focusInput = (e: NativeSyntheticEvent<TextInputFocusEventData>) => {
    console.log('focus');
    setIsFocused(true);
    if (onFocus) {
      onFocus(e);
    }
  };

  const blurInput = (e: NativeSyntheticEvent<TextInputFocusEventData>) => {
    console.log('blur');
    setIsFocused(false);
    if (onBlur) {
      onBlur(e);
    }
  };

  return (
    <View style={[styles.wrapper, { backgroundColor: bgColor, borderColor }]}>
      <TextInput
        multiline={!isSingleLine}
        style={[styles.input, isSingleLine ? { minHeight: 20 } : null]}
        textAlignVertical="top"
        onBlur={blurInput}
        onFocus={focusInput}
        {...props}
      />
    </View>
  );
};

export default TextArea;
