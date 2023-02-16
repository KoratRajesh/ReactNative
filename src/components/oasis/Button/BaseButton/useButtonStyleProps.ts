import type { ColorValue } from 'react-native';
import {
  interpolateColor,
  SharedValue,
  useAnimatedStyle,
  useDerivedValue,
} from 'react-native-reanimated';

import { useDisabledAnimation } from '../shared';

import { colors, innerShadows } from '@foundation';

interface Params {
  backgroundColor: ColorValue;
  bounceAnimation: SharedValue<number>;
  contentColor: ColorValue;
  disabledBackgroundColor: ColorValue;
  isDisabled: boolean;
  pressedBackgroundColor: ColorValue;
  size: 'sm' | 'md' | 'lg';
}

const useButtonStyleProps = ({
  backgroundColor,
  bounceAnimation,
  contentColor,
  disabledBackgroundColor,
  isDisabled,
  pressedBackgroundColor,
  size,
}: Params) => {
  const disabledAnimation = useDisabledAnimation(isDisabled);

  const backgroundColorAnimation = useDerivedValue(() => {
    let animatedBackgroundColor = interpolateColor(
      bounceAnimation.value,
      [0, 1],
      [pressedBackgroundColor as string, backgroundColor as string]
    );

    if (isDisabled) {
      animatedBackgroundColor = interpolateColor(
        disabledAnimation.value,
        [0, 1],
        [backgroundColor as string, disabledBackgroundColor as string]
      );
    }

    return animatedBackgroundColor;
  });

  const borderColorAnimation = useDerivedValue(() => {
    const color = interpolateColor(
      disabledAnimation.value,
      [0, 1],
      [colors.black, colors.onyx]
    );

    return color;
  });

  const shadow = innerShadows[size === 'lg' ? 'md' : 'sm'];
  const shadowOffsetAnimation = useDerivedValue(() => {
    const factor = bounceAnimation.value;

    return {
      x: factor * shadow.x,
      y: factor * shadow.y,
    };
  });

  const contentWrapperStyle = useAnimatedStyle(() => {
    const bounceFactor = (1 - bounceAnimation.value) / 4;

    return {
      transform: [
        { translateX: bounceFactor * shadow.x },
        { translateY: bounceFactor * shadow.y },
      ],
    };
  });

  const animatedContentColor = useDerivedValue(() => {
    return interpolateColor(
      disabledAnimation.value,
      [0, 1],
      [contentColor as string, colors.dGray]
    );
  });

  // Button Text
  const animatedTextStyle = useAnimatedStyle(() => {
    return { color: animatedContentColor.value };
  });

  return {
    animatedContentColor,
    animatedTextStyle,
    contentWrapperStyle,
    animatedBackgroundColor: backgroundColorAnimation,
    animatedBorderColor: borderColorAnimation,
    animatedShadowOffset: shadowOffsetAnimation,
  };
};

export default useButtonStyleProps;
