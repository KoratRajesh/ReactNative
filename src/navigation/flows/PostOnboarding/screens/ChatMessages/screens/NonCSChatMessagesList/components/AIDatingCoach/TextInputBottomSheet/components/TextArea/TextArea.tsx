import {
  ActiveComplimentIcon,
  InActiveComplimentIcon,
  Show,
} from '@components';
import { Pressable, TextInput, View } from 'react-native';
import { colors, dimensions } from '@foundation';

import type { Props } from './types';
import styles from './styles';
// import { useBottomSheetInternal } from '@gorhom/bottom-sheet';
import { useState } from 'react';

const TextArea = ({
  isTextEmpty,
  onPress,
  showButton,

  ...props
}: Props) => {
  const [isFocused, setIsFocused] = useState(false);
  const bgColor = !isFocused
    ? colors.common.white
    : colors.primary.blueShadesBlue_10;
  const borderColor = !isFocused
    ? colors.typography.blueDisabled
    : colors.primary.yaleBlue;

  // const { shouldHandleKeyboardEvents } = useBottomSheetInternal();
  const focusHandler = () => {
    setIsFocused(true);
    // shouldHandleKeyboardEvents.value = true;
  };
  const blurHandler = () => {
    setIsFocused(false);
    // shouldHandleKeyboardEvents.value = false;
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
        onBlur={blurHandler}
        onFocus={focusHandler}
        {...props}
      />
      <Show when={showButton}>
        <View style={styles.iconView}>
          <Pressable onPress={onPress}>
            <Show
              when={!isTextEmpty}
              fallback={
                <InActiveComplimentIcon
                  color={colors.primary.blueShadesBlue_8}
                  size={dimensions[6]}
                />
              }
            >
              <ActiveComplimentIcon
                color={colors.primary.yaleBlue}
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
