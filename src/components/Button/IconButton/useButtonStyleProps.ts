import { ColorValue } from 'react-native';
import {
  interpolateColor,
  SharedValue,
  useAnimatedStyle,
  useDerivedValue,
} from 'react-native-reanimated';

import { useDisabledAnimation } from '../shared/hooks';

import { colors, innerShadows } from '@foundation';

import { AnimatedShadowViewProps } from '../shared/components';
import { ButtonSize } from './types';

interface Params {
  backgroundColor: ColorValue;
  bounceAnimation: SharedValue<number>;
  contentColor: ColorValue;
  disabledBackgroundColor: ColorValue;
  isDisabled: boolean;
  pressedBackgroundColor: ColorValue;
  size: ButtonSize;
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

  // Shadow View / Button Container
  const animatedBackgroundStyle = useAnimatedStyle(() => {
    let animatedBackgroundColor;
    if (isDisabled) {
      animatedBackgroundColor = interpolateColor(
        disabledAnimation.value,
        [0, 1],
        [backgroundColor as string, disabledBackgroundColor as string]
      );
    } else {
      animatedBackgroundColor = interpolateColor(
        bounceAnimation.value,
        [0, 1],
        [pressedBackgroundColor as string, backgroundColor as string]
      );
    }

    return { backgroundColor: animatedBackgroundColor };
  });

  const animatedBorder = useAnimatedStyle(() => {
    return {
      borderColor: interpolateColor(
        disabledAnimation.value,
        [0, 1],
        [colors.black, colors.onyx]
      ),
    };
  });

  const shadow = innerShadows[size === 'sm' ? 'sm' : 'md'];
  const shadowBounceAnimation = useDerivedValue(() => {
    const factor = bounceAnimation.value;

    return {
      x: factor * shadow.x,
      y: factor * shadow.y,
    };
  });

  const shadowViewProps: Omit<AnimatedShadowViewProps, 'borderRadius'> = {
    animatedBackgroundStyle,
    otherAnimatedStyles: animatedBorder,
    shadowOffset: shadowBounceAnimation,
  };

  const contentWrapperStyle = useAnimatedStyle(() => {
    const bounceFactor = (1 - bounceAnimation.value) / 6;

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
    shadowViewProps,
  };
};

export { useButtonStyleProps };
