import Animated, { useAnimatedStyle } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useKeyboardInsets } from '@hooks';

import { dimensions } from '@foundation';
import { useEffect, useState } from 'react';
import { Keyboard } from 'react-native';

import type { Props } from './types';

const MIN_BOTTOM_PADDING = dimensions[5];

const KeyboardAdjustableFrame = ({ children, style, extraPadding }: Props) => {
  const { height } = useKeyboardInsets();
  const [keyboardHeight, setKeyboardHeight] = useState(height.value);
  const [isEmojiKeyboard, setIsEmojiKeyboard] = useState(false);

  useEffect(() => {
    const keyboardShowListener = Keyboard.addListener(
      'keyboardDidShow',
      (event) => {
        const { height: keyboardHeight } = event.endCoordinates;
        setKeyboardHeight(keyboardHeight);
        setIsEmojiKeyboard(keyboardHeight > 300);
      }
    );
    const keyboardHideListener = Keyboard.addListener('keyboardDidHide', () => {
      setKeyboardHeight(0);
      setIsEmojiKeyboard(false);
    });
    return () => {
      keyboardShowListener.remove();
      keyboardHideListener.remove();
    };
  }, []);

  const { bottom } = useSafeAreaInsets();
  const noKeyboardBottomOffset = Math.max(MIN_BOTTOM_PADDING, bottom);

  const wrapperStyle = useAnimatedStyle(() => {
    return {
      flex: 1,
      paddingBottom: Math.max(
        0,
        extraPadding ??
          (isEmojiKeyboard
            ? keyboardHeight - noKeyboardBottomOffset + MIN_BOTTOM_PADDING
            : height.value - noKeyboardBottomOffset + MIN_BOTTOM_PADDING)
      ),
    };
  });

  return (
    <Animated.View style={[wrapperStyle, style]}>{children}</Animated.View>
  );
};

export default KeyboardAdjustableFrame;
