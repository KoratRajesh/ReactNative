import Animated, {
  useAnimatedStyle,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { ColorValue, Pressable } from 'react-native';
import { borderWidths, colors, dimensions, outerShadows } from '@foundation';
import { cloneElement, isValidElement, useState } from 'react';

import type { Props } from './types';
import StyledText from '../../StyledText';
import colorSchemes from './colorSchemes';
import styles from './styles';

const Chip = ({
  icon,
  iconPosition,
  isSelected,
  label,
  testID,
  size = 'md',
  colorScheme = 'green',
  isDisabled = false,
  onChange,
  onIconPress,
  onPress,
  textVariant,
  iconColor,
  selectedTextColor,
  ...props
}: Props) => {
  const [isPressed, setIsPressed] = useState(false);
  const pressInHandler = () => setIsPressed(true);
  const pressOutHandler = () => setIsPressed(false);
  const pressHandler = () => {
    if (onPress) {
      onPress();
    }
    if (onChange) {
      onChange(!isSelected);
    }
  };

  const contentWrapperStyle = useAnimatedStyle(() => {
    const { x, y } = outerShadows.none;
    let xOffset = -x;
    let yOffset = -y;
    let borderWidth: number = borderWidths.normal;

    let backgroundColor: ColorValue = colors.common.white;
    let borderColor: ColorValue = colors.divider.dividerBlueDiv;

    if (isPressed) {
      xOffset = 0;
      yOffset = 0;
    }

    if (isSelected) {
      xOffset = 0;
      yOffset = 0;
      borderWidth = borderWidths.normal;
      backgroundColor = colorSchemes[colorScheme].backgroundColor;
      borderColor = colorSchemes[colorScheme].borderColor;
    }

    if (isDisabled) {
      xOffset = 0;
      yOffset = 0;
      borderWidth = borderWidths.normal;
      backgroundColor = colors.monoVariants.chillGrey_3;
      borderColor = colors.monoVariants.chillGrey_5;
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
      paddingHorizontal: dimensions[2],
      paddingVertical: size === 'md' ? dimensions[2] : dimensions[1],
      borderWidth: withTiming(borderWidth, { duration: 60 }),
      flexDirection: iconPosition === 'left' ? 'row' : 'row-reverse',
      transform: [
        { translateX: withSpring(xOffset, config) },
        { translateY: withSpring(yOffset, config) },
      ],
    };
  });

  let contentColor: ColorValue = colors.typography.onyx;
  if (isSelected) {
    contentColor = selectedTextColor ?? colorSchemes[colorScheme].contentColor;
  }
  if (isDisabled) {
    contentColor = colors.typography.tDisabled;
  }
  const textStyle = {
    color: contentColor,
    paddingLeft: iconPosition == 'left' ? 5 : 0,
  };

  const renderedIcon = isValidElement(icon)
    ? cloneElement(icon, { color: iconColor ?? contentColor })
    : null;

  return (
    <Pressable
      testID={testID}
      onPress={pressHandler}
      onPressIn={pressInHandler}
      onPressOut={pressOutHandler}
      {...props}
    >
      <Animated.View style={[styles.contentWrapper, contentWrapperStyle]}>
        <Pressable
          style={{ paddingLeft: icon && iconPosition != 'left' ? 5 : 0 }}
          onPress={onIconPress}
        >
          {renderedIcon}
        </Pressable>
        <StyledText
          style={textStyle}
          variant={textVariant ? textVariant : 'b2-m'}
        >
          {label}
        </StyledText>
      </Animated.View>
    </Pressable>
  );
};

export default Chip;
