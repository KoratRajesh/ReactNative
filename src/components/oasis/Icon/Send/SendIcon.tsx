import { View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import Animated, { useAnimatedProps } from 'react-native-reanimated';

import Show from '../../Show';

import { useAnimatedIconColor } from '@providers';

import { animatedIconPropAdapter } from '@utils';

import { colors, dimensions } from '@foundation';

import type { AnimatedIconPathsProps, IconPathsProps, Props } from './types';
import React from 'react';

const AnimatedPath = Animated.createAnimatedComponent(Path);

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
 *          <SendIcon />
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
 *          <SendIcon color="pink" />
 *        ...
 *      </AnimatedIconColorProvider>
 *    );
 * }
 * ```
 *
 * In the above example, the `SendIcon` icon will be `pink` in color irrespective of
 * the value passed to `colorValue` prop of `AnimatedIconColorProvider` component.
 */
const SendIcon = ({
  color,
  fillColor = colors.semantics.aquaGreen,
  size = dimensions[4],
  strokeWidth,
}: Props) => {
  return (
    <View style={{ aspectRatio: 24 / 24, height: size }}>
      <Svg fill="none" height="100%" viewBox="0 0 24 24" width="100%">
        <Show
          fallback={<AnimatedIconPaths fillColor={fillColor} />}
          when={!!color}
        >
          <IconPaths
            color={color}
            fillColor={fillColor}
            strokeWidth={strokeWidth}
          />
        </Show>
      </Svg>
    </View>
  );
};

const IconPaths = ({
  color = colors.typography.vampireBlack,
  fillColor = colors.semantics.aquaGreen,
  strokeWidth = 1.6,
}: IconPathsProps) => {
  return (
    <>
      <Path
        d="m5.983 12.142-3.417-7.64C2.04 3.326 3.28 2.14 4.431 2.716l17.688 8.843a1.029 1.029 0 0 1-.016 1.848l-17.646 8.44c-1.162.555-2.38-.652-1.834-1.818l3.354-7.174a.857.857 0 0 0 .006-.713Z"
        fill={fillColor}
        stroke={color}
        strokeWidth={strokeWidth}
      />
      <Path
        d="M15 13.3a.8.8 0 0 0 0-1.6v1.6Zm-9 0h9v-1.6H6v1.6Z"
        fill={color}
      />
    </>
  );
};

const AnimatedIconPaths = ({
  fillColor = colors.semantics.aquaGreen,
}: AnimatedIconPathsProps) => {
  const animatedColor = useAnimatedIconColor();
  const animatedArrowProps = useAnimatedProps(
    () => ({ stroke: animatedColor.value }),
    [],
    animatedIconPropAdapter
  );
  const animatedLineProps = useAnimatedProps(
    () => ({ fill: animatedColor.value }),
    [],
    animatedIconPropAdapter
  );

  return (
    <>
      <AnimatedPath
        animatedProps={animatedArrowProps}
        d="m5.983 12.142-3.417-7.64C2.04 3.326 3.28 2.14 4.431 2.716l17.688 8.843a1.029 1.029 0 0 1-.016 1.848l-17.646 8.44c-1.162.555-2.38-.652-1.834-1.818l3.354-7.174a.857.857 0 0 0 .006-.713Z"
        fill={fillColor}
        strokeWidth={1.6}
      />
      <AnimatedPath
        animatedProps={animatedLineProps}
        d="M15 13.3a.8.8 0 0 0 0-1.6v1.6Zm-9 0h9v-1.6H6v1.6Z"
      />
    </>
  );
};

export default React.memo(SendIcon);
