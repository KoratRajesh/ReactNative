import {
  NativeSyntheticEvent,
  TextInput,
  TextInputFocusEventData,
  View,
} from 'react-native';
import { forwardRef, useImperativeHandle, useRef, useState } from 'react';

import type { Props } from './types';
import { colors } from '@foundation';
import styles from './styles';

const TextArea = forwardRef<TextInput, Props>(
  ({ onFocus, onBlur, isSingleLine, numberOfLines = 1, ...props }, ref) => {
    const internalRef = useRef<TextInput>(null);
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

    // Expose the internal TextInput ref to the parent
    useImperativeHandle(ref, () => internalRef.current as TextInput);

    return (
      <View style={[styles.wrapper, { backgroundColor: bgColor, borderColor }]}>
        <TextInput
          ref={internalRef}
          style={[styles.input, { minHeight: height, height }]}
          textAlignVertical="top"
          onBlur={blurInput}
          onFocus={focusInput}
          {...props}
        />
      </View>
    );
  }
);

export default TextArea;
