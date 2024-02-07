import Animated, { useAnimatedStyle } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useKeyboardInsets } from '@hooks';

import { dimensions } from '@foundation';

import type { Props } from './types';

const MIN_BOTTOM_PADDING = dimensions[5];

const KeyboardAdjustableFrame = ({ children, style, extraPadding }: Props) => {
  const { height } = useKeyboardInsets();

  /**
   * This block tightly couples the component to this screen. If this component is planned
   * for re-use, kindly remove this block and adjust the `paddingBottom` in styles to only
   * use `height` shared value.
   */
  const { bottom } = useSafeAreaInsets();
  const noKeyboardBottomOffset = Math.max(MIN_BOTTOM_PADDING, bottom);

  const wrapperStyle = useAnimatedStyle(() => {
    return {
      flex: 1,
      paddingBottom: Math.max(
        0,
        extraPadding ??
          height.value - noKeyboardBottomOffset + MIN_BOTTOM_PADDING
      ),
    };
  });

  return (
    <Animated.View style={[wrapperStyle, style]}>{children}</Animated.View>
  );
};

export default KeyboardAdjustableFrame;
