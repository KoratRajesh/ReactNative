import { cloneElement, isValidElement, useState } from 'react';
import { ColorValue, Pressable, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { StyledText } from '../StyledText';
import { Stack } from '../Stack';

import { styles } from './styles';
import { borderWidths, colors, dimensions, outerShadows } from '@foundation';
import { colorSchemes } from './colorSchemes';

import { Props } from './types';

const Chip = ({
  icon,
  iconPosition,
  isSelected,
  label,
  testID,
  colorScheme = 'purple',
  isDisabled = false,
  onChange,
  ...props
}: Props) => {
  const [isPressed, setIsPressed] = useState(false);
  const pressInHandler = () => setIsPressed(true);
  const pressOutHandler = () => setIsPressed(false);
  const pressHandler = () => {
    if (onChange) {
      onChange(!isSelected);
    }
  };

  const contentWrapperStyle = useAnimatedStyle(() => {
    const { x, y } = outerShadows.sm;
    let xOffset = -x;
    let yOffset = -y;
    let borderWidth: number = borderWidths.thick;

    let backgroundColor: ColorValue = colors.white;
    let borderColor: ColorValue = colors.black;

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

  let contentColor: ColorValue = colors.vampireBlack;
  if (isSelected) {
    contentColor = colorSchemes[colorScheme].contentColor;
  }
  if (isDisabled) {
    contentColor = colors.dGray;
  }
  const textStyle = { color: contentColor };

  const stackDirection = iconPosition === 'left' ? 'row' : 'row-reverse';
  const renderedIcon = isValidElement(icon)
    ? cloneElement(icon, { color: contentColor })
    : null;

  return (
    <Pressable
      style={styles.button}
      testID={testID}
      onPress={pressHandler}
      onPressIn={pressInHandler}
      onPressOut={pressOutHandler}
      {...props}
    >
      <View style={styles.shadow} />

      <Animated.View style={[styles.contentWrapper, contentWrapperStyle]}>
        <Stack
          direction={stackDirection}
          gap={dimensions[1]}
          style={styles.stack}
        >
          {renderedIcon}
          <StyledText style={textStyle} variant="b2-m">
            {label}
          </StyledText>
        </Stack>
      </Animated.View>
    </Pressable>
  );
};

export { Chip };
