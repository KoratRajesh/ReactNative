import { useState } from 'react';
import { Pressable, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { StyledText } from '@components/StyledText';
import { Stack } from '@components/Stack';

import { styles } from './styles';
import { borderWidths, colors, dimensions, outerShadows } from '@foundation';
import { colorSchemes } from './colorSchemes';

import { Props } from './types';

const Chip = ({
  colorScheme = 'purple',
  isDisabled = false,
  isSelected,
  icon,
  label,
  onChange,
}: Props) => {
  const [isPressed, setIsPressed] = useState(false);
  const pressInHandler = () => setIsPressed(true);
  const pressOutHandler = () => {
    setIsPressed(false);
    if (onChange) {
      onChange(!isSelected);
    }
  };

  const contentWrapperStyle = useAnimatedStyle(() => {
    const { x, y } = outerShadows.sm;
    let xOffset = -x;
    let yOffset = -y;
    let borderWidth = borderWidths.thick;

    let backgroundColor = colors.white;
    let borderColor = colors.black;

    if (isPressed) {
      xOffset = 0;
      yOffset = 0;
    }

    if (isSelected) {
      xOffset = 0;
      yOffset = 0;
      borderWidth = borderWidths.thicker;
      backgroundColor = colorSchemes[colorScheme].backgroundColor;
      borderColor = colorSchemes[colorScheme].borderColor;
    }

    if (isDisabled) {
      xOffset = 0;
      yOffset = 0;
      borderWidth = borderWidths.thicker;
      backgroundColor = colors.flashWhiteExtraLight;
      borderColor = colors.chillGrey5;
    }

    const isAnimationBouncy = isSelected || isPressed;
    const config = {
      mass: isAnimationBouncy ? 0.05 : 0.5,
      stiffness: isAnimationBouncy ? 350 : 150,
      damping: 5,
    };

    return {
      backgroundColor,
      borderColor,
      borderWidth: withTiming(borderWidth, { duration: 60 }),
      transform: [
        { translateX: withSpring(xOffset, config) },
        { translateY: withSpring(yOffset, config) },
      ],
    };
  });

  let contentColor = colors.vampireBlack;
  if (isSelected) {
    contentColor = colorSchemes[colorScheme].contentColor;
  }
  if (isDisabled) {
    contentColor = colors.dGray;
  }
  const textStyle = { color: contentColor };

  return (
    <Pressable
      style={styles.button}
      onPressIn={pressInHandler}
      onPressOut={pressOutHandler}
    >
      <View style={styles.shadow} />

      <Animated.View style={[styles.contentWrapper, contentWrapperStyle]}>
        {/* TODO: Add icon support */}
        <Stack gap={dimensions[1]}>
          {icon}
          <StyledText style={textStyle} variant="b2-m">
            {label}
          </StyledText>
        </Stack>
      </Animated.View>
    </Pressable>
  );
};

export { Chip };
