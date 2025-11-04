/**
  
 */

import { ColorValue, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import Animated, { useAnimatedProps } from 'react-native-reanimated';

import Show from '../../Show';

import { useAnimatedIconColor } from '@providers';

import { animatedIconPropAdapter } from '@utils';

import { colors, dimensions } from '@foundation';

import type { Props } from '../types';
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
 *          <FlipIcon />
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
 *          <FlipIcon color="pink" />
 *        ...
 *      </AnimatedIconColorProvider>
 *    );
 * }
 * ```
 *
 * In the above example, the `FlipIcon` icon will be `pink` in color irrespective of
 * the value passed to `colorValue` prop of `AnimatedIconColorProvider` component.
 */
const FlipIcon = ({ color, size = dimensions[4] }: Props) => {
  return (
    <View style={{ aspectRatio: 1 / 1, width: size }}>
      <Svg fill="none" height="100%" viewBox="0 0 27 22" width="100%">
        <Show fallback={<AnimatedIconPath />} when={!!color}>
          <IconPath color={color} />
        </Show>
      </Svg>
    </View>
  );
};

const IconPath = ({
  color = colors.typography.vampireBlack,
}: {
  color?: ColorValue;
}) => {
  return (
    <Path
      d="M.229 10.85c-.216.313-.279.588-.19.826.097.238.346.356.747.356h1.461c.149 1.339.532 2.591 1.149 3.758a11.034 11.034 0 002.386 3.067 11.133 11.133 0 003.312 2.063c1.234.498 2.543.747 3.926.747 1.583 0 3.066-.327 4.449-.981a10.99 10.99 0 003.546-2.632c.223-.238.327-.494.312-.77a.857.857 0 00-.323-.668.918.918 0 00-.714-.223c-.252.022-.487.145-.702.368a8.837 8.837 0 01-2.91 2.14 8.535 8.535 0 01-3.659.793 8.593 8.593 0 01-3.189-.591 8.796 8.796 0 01-2.676-1.629 9.134 9.134 0 01-1.93-2.43 8.614 8.614 0 01-.958-3.012h1.572c.394 0 .64-.118.736-.356.097-.238.037-.51-.178-.815L3.942 7.405c-.178-.26-.39-.39-.635-.39-.238 0-.45.13-.636.39L.229 10.85zm4.817-7.248c-.23.238-.342.494-.334.77a.891.891 0 00.334.668.943.943 0 00.703.223c.26-.022.498-.144.713-.367a8.809 8.809 0 012.9-2.12 8.535 8.535 0 013.658-.791c1.13 0 2.193.193 3.189.58.996.386 1.884.93 2.665 1.628a8.633 8.633 0 011.93 2.431c.505.93.828 1.933.97 3.01H20.2c-.387 0-.632.12-.736.358-.104.238-.045.509.178.814l2.443 3.457c.178.252.39.383.635.39.246 0 .457-.13.636-.39l2.453-3.446c.223-.312.283-.587.179-.825-.097-.238-.342-.357-.736-.357H23.78a10.429 10.429 0 00-1.149-3.758 10.86 10.86 0 00-2.375-3.067A11.133 11.133 0 0016.945.747 10.388 10.388 0 0013.02 0C11.443 0 9.963.327 8.58.981a10.888 10.888 0 00-3.535 2.62z"
      fill={color}
    />
  );
};

const AnimatedIconPath = () => {
  const animatedColor = useAnimatedIconColor();
  const animatedProps = useAnimatedProps(
    () => ({ stroke: animatedColor.value }),
    [],
    animatedIconPropAdapter
  );

  return (
    <AnimatedPath
      animatedProps={animatedProps}
      d="M.229 10.85c-.216.313-.279.588-.19.826.097.238.346.356.747.356h1.461c.149 1.339.532 2.591 1.149 3.758a11.034 11.034 0 002.386 3.067 11.133 11.133 0 003.312 2.063c1.234.498 2.543.747 3.926.747 1.583 0 3.066-.327 4.449-.981a10.99 10.99 0 003.546-2.632c.223-.238.327-.494.312-.77a.857.857 0 00-.323-.668.918.918 0 00-.714-.223c-.252.022-.487.145-.702.368a8.837 8.837 0 01-2.91 2.14 8.535 8.535 0 01-3.659.793 8.593 8.593 0 01-3.189-.591 8.796 8.796 0 01-2.676-1.629 9.134 9.134 0 01-1.93-2.43 8.614 8.614 0 01-.958-3.012h1.572c.394 0 .64-.118.736-.356.097-.238.037-.51-.178-.815L3.942 7.405c-.178-.26-.39-.39-.635-.39-.238 0-.45.13-.636.39L.229 10.85zm4.817-7.248c-.23.238-.342.494-.334.77a.891.891 0 00.334.668.943.943 0 00.703.223c.26-.022.498-.144.713-.367a8.809 8.809 0 012.9-2.12 8.535 8.535 0 013.658-.791c1.13 0 2.193.193 3.189.58.996.386 1.884.93 2.665 1.628a8.633 8.633 0 011.93 2.431c.505.93.828 1.933.97 3.01H20.2c-.387 0-.632.12-.736.358-.104.238-.045.509.178.814l2.443 3.457c.178.252.39.383.635.39.246 0 .457-.13.636-.39l2.453-3.446c.223-.312.283-.587.179-.825-.097-.238-.342-.357-.736-.357H23.78a10.429 10.429 0 00-1.149-3.758 10.86 10.86 0 00-2.375-3.067A11.133 11.133 0 0016.945.747 10.388 10.388 0 0013.02 0C11.443 0 9.963.327 8.58.981a10.888 10.888 0 00-3.535 2.62z"
    />
  );
};

export default React.memo(FlipIcon);
