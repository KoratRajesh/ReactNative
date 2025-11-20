import { ColorValue, View } from 'react-native';
import Svg, { ClipPath, Defs, G, Path } from 'react-native-svg';
import Animated, { useAnimatedProps } from 'react-native-reanimated';

import Show from '../../Show';

import { useAnimatedIconColor } from '@providers';

import { animatedIconPropAdapter } from '@utils';

import { colors, dimensions } from '@foundation';

import type { Props } from '../types';
import React from 'react';

const AnimatedG = Animated.createAnimatedComponent(G);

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
 *          <UploadIcon />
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
 *          <UploadIcon color="pink" />
 *        ...
 *      </AnimatedIconColorProvider>
 *    );
 * }
 * ```
 *
 * In the above example, the `UploadIcon` icon will be `pink` in color irrespective of the
 * value passed to `colorValue` prop of `AnimatedIconColorProvider` component.
 */
const UploadIcon = ({ color, size = dimensions[4] }: Props) => {
  return (
    <View style={{ aspectRatio: 1 / 1, width: size }}>
      <Svg fill="none" height="100%" viewBox="0 0 16 16" width="100%">
        <Show fallback={<AnimatedIconG />} when={!!color}>
          <IconG color={color} />
        </Show>

        <Defs>
          <ClipPath id="a">
            <Path d="M0 0h16v16H0z" fill="#fff" />
          </ClipPath>
        </Defs>
      </Svg>
    </View>
  );
};

const IconG = ({
  color = colors.typography.vampireBlack,
}: {
  color?: ColorValue;
}) => {
  return (
    <G
      clipPath="url(#a)"
      stroke={color}
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={1.6}
    >
      <Path d="M13.185 1.667H2.815M11.704 9.037C10.454 7.41 9.658 6.597 8 5.333 6.373 6.6 5.576 7.423 4.296 9.037M8 5.333v9.63" />
    </G>
  );
};

const AnimatedIconG = () => {
  const animatedColor = useAnimatedIconColor();
  const animatedProps = useAnimatedProps(
    () => ({ stroke: animatedColor.value }),
    [],
    animatedIconPropAdapter
  );

  return (
    <AnimatedG
      animatedProps={animatedProps}
      clipPath="url(#a)"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={1.6}
    >
      <Path d="M13.185 1.667H2.815M11.704 9.037C10.454 7.41 9.658 6.597 8 5.333 6.373 6.6 5.576 7.423 4.296 9.037M8 5.333v9.63" />
    </AnimatedG>
  );
};

export default React.memo(UploadIcon);
