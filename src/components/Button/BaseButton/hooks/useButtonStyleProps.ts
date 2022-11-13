import { useEffect } from 'react';
import { ColorValue } from 'react-native';
import {
  interpolate,
  interpolateColor,
  SharedValue,
  useAnimatedProps,
  useAnimatedStyle,
  useDerivedValue,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { colors, innerShadows } from '@foundation';

import { IconProps } from '@components/Icon';
import { AnimatedShadowViewProps } from '../components';

interface Params {
  backgroundColor: ColorValue;
  bounceAnimation: SharedValue<number>;
  contentColor: ColorValue;
  disabledBackgroundColor: ColorValue;
  isDisabled: boolean;
  pressedBackgroundColor: ColorValue;
  size: 'sm' | 'lg';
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
  const animatedBackgroundColor = useAnimatedStyle(() => {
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
    animatedBackgroundStyle: animatedBackgroundColor,
    otherAnimatedStyles: animatedBorder,
    shadowOffset: shadowBounceAnimation,
  };

  const contentWrapperStyle = useAnimatedStyle(() => {
    const bounceFactor = (1 - bounceAnimation.value) / 4;

    return {
      transform: [
        { translateX: bounceFactor * shadow.x },
        { translateY: bounceFactor * shadow.y },
      ],
    };
  });

  // Button Text
  const animatedTextStyle = useAnimatedStyle(() => {
    return {
      color: interpolateColor(
        disabledAnimation.value,
        [0, 1],
        [contentColor as string, colors.dGray]
      ),
    };
  });

  const iconProps = useAnimatedProps<IconProps>(() => {
    return {
      color: interpolateColor(
        disabledAnimation.value,
        [0, 1],
        [contentColor as string, colors.dGray]
      ),
      size: interpolate(disabledAnimation.value, [0, 1], [10, 30]),
    };
  });

  return {
    animatedTextStyle,
    contentWrapperStyle,
    iconProps,
    shadowViewProps,
  };
};

const useDisabledAnimation = (isDisabled: boolean) => {
  const disabledAnimation = useSharedValue(0);

  useEffect(() => {
    if (isDisabled) {
      disabledAnimation.value = withTiming(1, { duration: 100 });
    } else {
      disabledAnimation.value = withSpring(0, { velocity: 8 });
    }
  }, [disabledAnimation, isDisabled]);

  return disabledAnimation;
};

export { useButtonStyleProps };
