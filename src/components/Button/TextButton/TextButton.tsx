import { useEffect } from 'react';
import { Pressable } from 'react-native';
import Animated, {
  interpolateColor,
  useAnimatedStyle,
  useDerivedValue,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { Stack } from '../../Stack';
import { AnimatedStyledText } from '../../StyledText';

import { AnimatedIconColorProvider } from '@providers';

import styles from './styles';
import { dimensions } from '@foundation';
import { colorSchemes } from './colorSchemes';
import { sizes } from './sizes';

import { Props } from './types';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

// TODO: Add story for this component.
const TextButton = ({
  icon,
  iconPosition,
  label,
  testID,
  onPress,
  colorScheme = 'purple',
  isDisabled = false,
  size = 'lg',
  ...props
}: Props) => {
  /**
   * This can have three different values: -1, 0, 1.
   * -1 = Disabled
   * 0 = Default/Normal
   * 1 = Pressed
   */
  const buttonAnimation = useSharedValue(isDisabled ? -1 : 0);
  useEffect(() => {
    buttonAnimation.value = withTiming(isDisabled ? -1 : 0);
  }, [isDisabled, buttonAnimation]);

  const { buttonHeight, fontVariant } = sizes[size];

  const colorData = colorSchemes[colorScheme];

  const wrapperStyle = useAnimatedStyle(() => {
    return {
      backgroundColor: interpolateColor(
        buttonAnimation.value,
        [-1, 0, 1],
        [
          colorData.disabledBackgroundColor,
          colorData.defaultBackgroundColor,
          colorData.pressedBackgroundColor,
        ]
      ),
      height: buttonHeight,
    };
  });

  const contentColor = useDerivedValue(() => {
    return interpolateColor(
      buttonAnimation.value,
      [-1, 0, 1],
      [
        colorData.disabledContentColor,
        colorData.defaultContentColor,
        colorData.pressedContentColor,
      ]
    );
  });

  const textStyle = useAnimatedStyle(() => {
    return { color: contentColor.value };
  });

  const pressInHandler = () => {
    buttonAnimation.value = withTiming(1);
  };
  const pressOutHandler = () => {
    buttonAnimation.value = withTiming(0);
  };

  const buttonOrder = iconPosition === 'left' ? 'row-reverse' : 'row';

  return (
    <AnimatedPressable
      accessible
      accessibilityRole="button"
      disabled={isDisabled}
      style={[wrapperStyle, styles.wrapper]}
      testID={testID}
      onPress={onPress}
      onPressIn={pressInHandler}
      onPressOut={pressOutHandler}
      {...props}
    >
      <AnimatedIconColorProvider colorValue={contentColor}>
        <Stack
          direction={buttonOrder}
          gap={dimensions[1]}
          style={styles.container}
        >
          <AnimatedStyledText style={textStyle} variant={fontVariant}>
            {label}
          </AnimatedStyledText>

          {icon}
        </Stack>
      </AnimatedIconColorProvider>
    </AnimatedPressable>
  );
};

export { TextButton };
