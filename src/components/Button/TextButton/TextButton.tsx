import { useState } from 'react';
import { Pressable } from 'react-native';
import Animated, {
  useAnimatedStyle,
  withTiming,
} from 'react-native-reanimated';

import { Stack } from '@components/Stack';
import { AnimatedStyledText } from '@components/StyledText';

import styles from './styles';
import { dimensions } from '@foundation';
import { colorSchemes } from './colorSchemes';

import { Props } from './types';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

// TODO: Add icon support
const TextButton = ({
  colorScheme = 'purple',
  isDisabled = false,
  size = 'lg',
  icon,
  iconPosition,
  label,
  onPress,
  ...props
}: Props) => {
  const [isPressed, setIsPressed] = useState(false);

  const textVariant = size === 'lg' ? 'b1-m' : 'b2-m';
  const colorData = colorSchemes[colorScheme];

  const wrapperStyle = useAnimatedStyle(() => {
    let backgroundColor = isPressed
      ? colorData.pressedBackgroundColor
      : colorData.defaultBackgroundColor;
    if (isDisabled) {
      backgroundColor = colorData.disabledBackgroundColor;
    }

    return {
      backgroundColor: withTiming(backgroundColor),
    };
  });

  const textStyle = useAnimatedStyle(() => {
    let color = isPressed
      ? colorData.pressedContentColor
      : colorData.defaultContentColor;
    if (isDisabled) {
      color = colorData.disabledContentColor;
    }

    return { color: withTiming(color) };
  });

  // TODO: Remove console logs after icon support is added.
  if (icon || iconPosition) {
    console.debug('Missing icon support in text button');
  }

  const pressInHandler = () => setIsPressed(true);
  const pressOutHandler = () => {
    setIsPressed(false);
    if (onPress) {
      onPress();
    }
  };

  return (
    <AnimatedPressable
      accessible
      accessibilityRole="button"
      disabled={isDisabled}
      style={[wrapperStyle, styles.wrapper]}
      onPressIn={pressInHandler}
      onPressOut={pressOutHandler}
      {...props}
    >
      <Stack direction="row" gap={dimensions[1]}>
        <AnimatedStyledText style={textStyle} variant={textVariant}>
          {label}
        </AnimatedStyledText>

        {/* TODO: Add icon */}
      </Stack>
    </AnimatedPressable>
  );
};

export { TextButton };
