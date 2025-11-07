import { ColorValue, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import Animated, { useAnimatedProps } from 'react-native-reanimated';

import Show from '../../Show';

import { useAnimatedIconColor } from '@providers';

import { animatedIconPropAdapter } from '@utils';

import { colors, dimensions } from '@foundation';

import type { Props } from '../types';
import React from 'react';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

/**
 * @description - A component that renders the *Back with Shaft* icon.
 *
 * @param props.color - Optional prop for setting the color of displayed icon.
 * @param props.size - Size of the square container for icon. Defaults to `16`.
 *
 * @remarks
 *
 * The icon color transitions can be made smooth by not passing the color value to `color`
 * prop. Instead, wrap the icon component sub-tree with `AnimatedIconColorProvider`
 * component (any level above the icon component), create a Reanimated Shared Value (by
 * using the `useSharedValue` or `useDerivedValue` hook at the time of writing) for the
 * color, and passing the shared value to the `colorValue` prop of
 * `AnimatedIconColorProvider`. For example,
 *
 * ```typescript
 * const SomeComponent = () => {
 *    const animatedColor = useDerivedValue(() => {
 *      const grey = '#969696';
 *      const black = '#000000';
 *
 *      return interpolateColor(
 *        disabledAnimation.value,
 *        [0, 1],
 *        [black, grey]
 *      );
 *    });
 *
 *    // The icon will transition from black to grey when disabled.
 *    return (
 *      <AnimatedIconColorProvider colorValue={animatedColor}>
 *        ...
 *          <MenuHorizontalIcon />
 *        ...
 *      </AnimatedIconColorProvider>
 *    );
 * }
 * ```
 *
 * If the `AnimatedIconColorProvider` component is used at the same time with `color`
 * prop, the latter will take precedence over the former's color value. For example,
 *
 * ```typescript
 * const SomeComponent = () => {
 *    const animatedColor = useDerivedValue(() => {
 *      const grey = '#969696';
 *      const black = '#000000';
 *
 *      return interpolateColor(
 *        disabledAnimation.value,
 *        [0, 1],
 *        [black, grey]
 *      );
 *    });
 *
 *    // The icon will transition from black to grey when disabled.
 *    return (
 *      <AnimatedIconColorProvider colorValue={animatedColor}>
 *        ...
 *          <MenuHorizontalIcon color="pink" />
 *        ...
 *      </AnimatedIconColorProvider>
 *    );
 * }
 * ```
 *
 * In the above example, the `MenuHorizontalIcon` icon will be `pink` in color
 * irrespective of the value passed to `colorValue` prop of `AnimatedIconColorProvider`
 * component.
 */
const MenuHorizontalIcon = ({ color, size = dimensions[4] }: Props) => {
  return (
    <View style={{ aspectRatio: 1 / 1, width: size }}>
      <Svg fill="none" height="100%" viewBox="0 0 16 16" width="100%">
        <Show fallback={<AnimatedCircles />} when={!!color}>
          <Circles color={color} />
        </Show>
      </Svg>
    </View>
  );
};

const Circles = ({
  color = colors.typography.vampireBlack,
}: {
  color?: ColorValue;
}) => {
  return (
    <>
      <Circle fill={color} r={1.5} transform="matrix(0 1 1 0 3 8)" />
      <Circle fill={color} r={1.5} transform="matrix(0 1 1 0 8 8)" />
      <Circle fill={color} r={1.5} transform="matrix(0 1 1 0 13 8)" />
    </>
  );
};

const AnimatedCircles = () => {
  const animatedColor = useAnimatedIconColor();
  const animatedProps = useAnimatedProps(
    () => ({ fill: animatedColor.value }),
    [],
    animatedIconPropAdapter
  );

  return (
    <>
      <AnimatedCircle
        animatedProps={animatedProps}
        r={1.5}
        transform="matrix(0 1 1 0 3 8)"
      />
      <AnimatedCircle
        animatedProps={animatedProps}
        r={1.5}
        transform="matrix(0 1 1 0 8 8)"
      />
      <AnimatedCircle
        animatedProps={animatedProps}
        r={1.5}
        transform="matrix(0 1 1 0 13 8)"
      />
    </>
  );
};

export default React.memo(MenuHorizontalIcon);
