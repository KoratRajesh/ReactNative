import { View } from 'react-native';
import Svg, { ClipPath, Defs, G, Path } from 'react-native-svg';
import Animated, { useAnimatedProps } from 'react-native-reanimated';

import Show from '../../Show';

import { useAnimatedIconColor } from '@providers';

import { animatedIconPropAdapter } from '@utils';

import { colors, dimensions } from '@foundation';

import type { AnimatedIconPathProps, IconPathProps, Props } from './types';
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
 *          <BookmarkIcon />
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
 *          <BookmarkIcon color="pink" />
 *        ...
 *      </AnimatedIconColorProvider>
 *    );
 * }
 * ```
 *
 * In the above example, the `BookmarkIcon` icon will be `pink` in color irrespective of
 * the value passed to `colorValue` prop of `AnimatedIconColorProvider` component.
 */
const BookmarkIcon = ({
  color,
  size = dimensions[4],
  fillColor,
  strokeWidth = 1.6,
}: Props) => {
  return (
    <View style={{ aspectRatio: 1 / 1, width: size, height: size }}>
      <Svg fill="none" height="100%" viewBox="0 0 24 24" width="100%">
        <G clipPath="url(#a)">
          <Show fallback={<AnimatedIconPath />} when={!!color}>
            <IconPath
              color={color}
              fillColor={fillColor}
              strokeWidth={strokeWidth}
            />
          </Show>
        </G>
        <Defs>
          <ClipPath id="a">
            <Path d="M0 0H24V24H0z" />
          </ClipPath>
        </Defs>
      </Svg>
    </View>
  );
};

const IconPath = ({
  color = colors.typography.vampireBlack,
  fillColor = colors.common.transparent,
  strokeWidth,
}: IconPathProps) => {
  return (
    <Path
      d="M19.457 20.136a.885.885 0 01-1.491.58l-4.867-4.6a1.6 1.6 0 00-2.198 0l-4.866 4.6a.885.885 0 01-1.491-.58 116.48 116.48 0 01-.076-15.2C4.566 3.277 5.958 2 7.622 2h8.757c1.664 0 3.055 1.275 3.154 2.937.3 5.062.285 10.138-.076 15.2z"
      fill={fillColor}
      stroke={color}
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={strokeWidth}
    />
  );
};

const AnimatedIconPath = ({
  fillColor = colors.common.transparent,
  strokeWidth,
}: AnimatedIconPathProps) => {
  const animatedColor = useAnimatedIconColor();
  const animatedProps = useAnimatedProps(
    () => ({ stroke: animatedColor.value }),
    [],
    animatedIconPropAdapter
  );

  return (
    <AnimatedPath
      animatedProps={animatedProps}
      d="M19.457 20.136a.885.885 0 01-1.491.58l-4.867-4.6a1.6 1.6 0 00-2.198 0l-4.866 4.6a.885.885 0 01-1.491-.58 116.48 116.48 0 01-.076-15.2C4.566 3.277 5.958 2 7.622 2h8.757c1.664 0 3.055 1.275 3.154 2.937.3 5.062.285 10.138-.076 15.2z"
      fill={fillColor}
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={strokeWidth}
    />
  );
};

export default React.memo(BookmarkIcon);
