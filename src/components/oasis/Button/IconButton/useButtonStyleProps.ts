import { ColorValue } from 'react-native';
import {
  interpolateColor,
  SharedValue,
  useAnimatedStyle,
  useDerivedValue,
} from 'react-native-reanimated';

import { useDisabledAnimation } from '../shared';

import { colors, innerShadows } from '@foundation';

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

  const animatedBackgroundColor = useDerivedValue(() => {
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

  const animatedBorderColor = useDerivedValue(() => {
    const color = interpolateColor(
      disabledAnimation.value,
      [0, 1],
      [colors.black, colors.onyx]
    );

    return color;
  });

  const shadow = size === 'lg' ? innerShadows['md'] : innerShadows['sm'];
  const animatedShadowOffset = useDerivedValue(() => {
    const factor = bounceAnimation.value;

    return {
      x: factor * shadow.x,
      y: factor * shadow.y,
    };
  });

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

  return {
    animatedBackgroundColor,
    animatedBorderColor,
    animatedContentColor,
    animatedShadowOffset,
    contentWrapperStyle,
  };
};

export default useButtonStyleProps;
