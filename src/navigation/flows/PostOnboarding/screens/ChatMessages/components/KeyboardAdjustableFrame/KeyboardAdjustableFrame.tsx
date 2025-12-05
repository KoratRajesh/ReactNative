import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { dimensions } from '@foundation';
import { useEffect, useState } from 'react';
import { Keyboard, Platform } from 'react-native';

import { useKeyboardInsets } from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';
import type { Props } from './types';

const MIN_BOTTOM_PADDING = dimensions[5];
const ANIMATION_DURATION = 100;
const KeyboardAdjustableFrame = ({ children, style, extraPadding }: Props) => {
  return Platform.OS === 'ios' ? (
    <KeyboardAdjustableFrameIos extraPadding={extraPadding} style={style}>
      {children}
    </KeyboardAdjustableFrameIos>
  ) : (
    <KeyboardAdjustableFrameAndroid extraPadding={extraPadding} style={style}>
      {children}
    </KeyboardAdjustableFrameAndroid>
  );
};
const KeyboardAdjustableFrameIos = ({
  children,
  style,
  extraPadding,
}: Props) => {
  const animatedKeyboardHeight = useSharedValue(0);
  const [keyboardHeight, setKeyboardHeight] = useState(0);

  useEffect(() => {
    const keyboardShowListener = Keyboard.addListener(
      'keyboardWillShow',
      (event) => {
        const { height: keyboardHeight } = event.endCoordinates;
        setKeyboardHeight(keyboardHeight);
        animatedKeyboardHeight.value = withTiming(keyboardHeight, {
          duration: event.duration || ANIMATION_DURATION,
        });
      }
    );
    const keyboardHideListener = Keyboard.addListener(
      'keyboardWillHide',
      (event) => {
        setKeyboardHeight(0);
        animatedKeyboardHeight.value = withTiming(0, {
          duration: event.duration || ANIMATION_DURATION,
        });
      }
    );
    return () => {
      keyboardShowListener.remove();
      keyboardHideListener.remove();
    };
  }, [animatedKeyboardHeight]);
  const { bottom } = useSafeAreaInsets();
  const noKeyboardBottomOffset = Math.max(MIN_BOTTOM_PADDING, bottom);
  useEffect(() => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.KEYBOARD_VISIBILITY,
      eventName: 'Keyboard Show',
      properties: {
        keyboard_height: keyboardHeight,
        extraPadding,
        metadata: keyboardHeight - noKeyboardBottomOffset + MIN_BOTTOM_PADDING,
      },
    });
  }, [extraPadding, keyboardHeight, noKeyboardBottomOffset]);
  const wrapperStyle = useAnimatedStyle(() => {
    return {
      flex: 1,
      paddingBottom: Math.max(
        0,
        extraPadding ??
          animatedKeyboardHeight.value -
            noKeyboardBottomOffset +
            MIN_BOTTOM_PADDING
      ),
    };
  });

  return (
    <Animated.View style={[wrapperStyle, style]}>{children}</Animated.View>
  );
};

export default KeyboardAdjustableFrame;

const KeyboardAdjustableFrameAndroid = ({
  children,
  style,
  extraPadding,
}: Props) => {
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
  useEffect(() => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.KEYBOARD_VISIBILITY,
      eventName: 'Keyboard Show',
      properties: {
        keyboard_height: keyboardHeight,
        extraPadding,
        isEmojiKeyboard,
        metadata: isEmojiKeyboard
          ? keyboardHeight - noKeyboardBottomOffset + MIN_BOTTOM_PADDING
          : height.value - noKeyboardBottomOffset + MIN_BOTTOM_PADDING,
      },
    });
  }, [
    extraPadding,
    height.value,
    isEmojiKeyboard,
    keyboardHeight,
    noKeyboardBottomOffset,
  ]);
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
