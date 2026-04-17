import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { Keyboard, Platform } from 'react-native';
import { useEffect, useState } from 'react';

import type { Props } from './types';
import { dimensions } from '@foundation';
import { useKeyboardInsets } from '@hooks';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const MIN_BOTTOM_PADDING = dimensions[5];
const ANIMATION_DURATION = 100;
const KeyboardAdjustableFrame = ({
  children,
  style,
  extraPadding,
  keyboardGap,
  disabled,
}: Props) => {
  if (disabled) {
    return children;
  }
  return Platform.OS === 'ios' ? (
    <KeyboardAdjustableFrameIos
      extraPadding={extraPadding}
      keyboardGap={keyboardGap}
      style={style}
    >
      {children}
    </KeyboardAdjustableFrameIos>
  ) : (
    <KeyboardAdjustableFrameAndroid
      extraPadding={extraPadding}
      keyboardGap={keyboardGap}
      style={style}
    >
      {children}
    </KeyboardAdjustableFrameAndroid>
  );
};
const KeyboardAdjustableFrameIos = ({
  children,
  style,
  extraPadding,
  keyboardGap,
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

  const wrapperStyle = useAnimatedStyle(() => {
    return {
      flex: 1,
      paddingBottom: Math.max(
        MIN_BOTTOM_PADDING - bottom,
        extraPadding ?? keyboardHeight - bottom + (keyboardGap ?? 0)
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
  keyboardGap,
}: Props) => {
  const { height } = useKeyboardInsets();
  const { bottom } = useSafeAreaInsets();
  const noKeyboardBottomOffset = Math.max(MIN_BOTTOM_PADDING, bottom);

  useEffect(() => {
    // Track keyboard visibility for analytics
    const keyboardShowListener = Keyboard.addListener(
      'keyboardDidShow',
      (event) => {
        console.log(event);
      }
    );

    return () => {
      keyboardShowListener.remove();
    };
  }, [extraPadding, noKeyboardBottomOffset]);

  const wrapperStyle = useAnimatedStyle(() => {
    const keyboardHeight = height.value;

    return {
      flex: 1,
      paddingBottom: Math.max(
        MIN_BOTTOM_PADDING - bottom,
        extraPadding ?? keyboardHeight - bottom + (keyboardGap ?? 0)
      ),
    };
  });

  return (
    <Animated.View style={[wrapperStyle, style]}>{children}</Animated.View>
  );
};
