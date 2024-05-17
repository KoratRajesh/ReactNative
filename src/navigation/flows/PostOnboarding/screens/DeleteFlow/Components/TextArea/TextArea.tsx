import {
  ActiveComplimentIcon,
  InActiveComplimentIcon,
  Show,
} from '@components';
import { colors, dimensions } from '@foundation';
import {
  NativeSyntheticEvent,
  Pressable,
  TextInput,
  TextInputFocusEventData,
  View,
} from 'react-native';

import styles from './styles';

import type { Props } from './types';
import { useState } from 'react';

const TextArea = ({
  isTextEmpty,
  onPress,
  showButton,
  onFocus,
  onBlur,
  ...props
}: Props) => {
  const [isFocused, setIsFocused] = useState(false);
  const bgColor = !isFocused
    ? colors._newColors.common.white
    : colors._newColors.primary.blueShadesBlue_10;
  const borderColor = !isFocused
    ? colors._newColors.typography.blueDisabled
    : colors._newColors.primary.yaleBlue;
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
      {/* <View style={styles.labelWrapper}>
        <StyledText style={styles.label} variant="b1-m">
          {label}
        </StyledText>
      </View> */}

      <TextInput
        multiline
        style={styles.input}
        textAlignVertical="top"
        onBlur={blurInput}
        onFocus={focusInput}
        {...props}
      />
      <Show when={showButton}>
        <View style={styles.iconView}>
          <Pressable onPress={onPress}>
            <Show
              when={!isTextEmpty}
              fallback={
                <InActiveComplimentIcon
                  color={colors._newColors.primary.blueShadesBlue_8}
                  size={dimensions[6]}
                />
              }
            >
              <ActiveComplimentIcon
                color={colors._newColors.primary.yaleBlue}
                size={dimensions[6]}
              />
            </Show>
          </Pressable>
        </View>
      </Show>
    </View>
  );
};

export default TextArea;
