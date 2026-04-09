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
        const keyboardHeight = event.endCoordinates.height;
        AnalyticsManager.logEvent({
          eventType: EventEnum.KEYBOARD_VISIBILITY,
          eventName: 'Keyboard Show',
          properties: {
            keyboard_height: keyboardHeight,
            extraPadding,
            metadata:
              keyboardHeight - noKeyboardBottomOffset + MIN_BOTTOM_PADDING,
          },
        });
      }
    );
    const keyboardHideListener = Keyboard.addListener('keyboardDidHide', () => {
      AnalyticsManager.logEvent({
        eventType: EventEnum.KEYBOARD_VISIBILITY,
        eventName: 'Keyboard Hide',
        properties: {
          keyboard_height: 0,
          extraPadding,
          metadata: 0,
        },
      });
    });

    return () => {
      keyboardShowListener.remove();
      keyboardHideListener.remove();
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
