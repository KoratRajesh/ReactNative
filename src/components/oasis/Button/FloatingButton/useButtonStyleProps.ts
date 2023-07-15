import type { ColorValue } from 'react-native';
import {
  interpolateColor,
  SharedValue,
  useAnimatedStyle,
  useDerivedValue,
} from 'react-native-reanimated';

import { dimensions } from '@foundation';

const SHADOW_OFFSET = {
  x: dimensions[0.5],
  y: dimensions[1.5],
};

interface Params {
  backgroundColor: ColorValue;
  bounceAnimation: SharedValue<number>;
  pressedBackgroundColor: ColorValue;
  variant: 'solid' | 'gradient';
}
const gradientColors = ['#042337', '#0D476E'];

const useButtonStyleProps = ({
  backgroundColor,
  bounceAnimation,
  pressedBackgroundColor,
  variant,
}: Params) => {
  const backgroundColorAnimation = useDerivedValue(() => {
    const animatedBackgroundColor = interpolateColor(
      bounceAnimation.value,
      [0, 1],
      variant === 'gradient'
        ? gradientColors
        : [pressedBackgroundColor as string, backgroundColor as string]
    );

    return animatedBackgroundColor;
  });

  const shadowOffsetAnimation = useDerivedValue(() => {
    const factor = bounceAnimation.value;

    return {
      x: factor * SHADOW_OFFSET.x,
      y: factor * SHADOW_OFFSET.y,
    };
  });

  const contentWrapperStyle = useAnimatedStyle(() => {
    const bounceFactor = (1 - bounceAnimation.value) / 4;

    return {
      transform: [
        { translateX: bounceFactor * SHADOW_OFFSET.x },
        { translateY: bounceFactor * SHADOW_OFFSET.y },
      ],
    };
  });

  return {
    contentWrapperStyle,
    animatedBackgroundColor: backgroundColorAnimation,
    animatedShadowOffset: shadowOffsetAnimation,
  };
};

export default useButtonStyleProps;
