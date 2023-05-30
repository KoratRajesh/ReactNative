import { View } from 'react-native';
import Svg, { ClipPath, Defs, G, Path } from 'react-native-svg';
import Animated, { useAnimatedProps } from 'react-native-reanimated';

import Show from '../../Show';

import { useAnimatedIconColor } from '@providers';

import { animatedIconPropAdapter } from '@utils';

import { colors, dimensions } from '@foundation';

import type { AnimatedIconPathProps, IconPathProps, Props } from './types';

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
  fillColor = colors.white,
  size = dimensions[4],
}: Props) => {
  return (
    <View style={{ aspectRatio: 1 / 1, width: size }}>
      <Svg fill="none" height="100%" viewBox="0 0 16 16" width="100%">
        <G clipPath="url(#a)">
          <Show
            fallback={<AnimatedIconPath fillColor={fillColor} />}
            when={!!color}
          >
            <IconPath color={color} fillColor={fillColor} />
          </Show>
        </G>
        <Defs>
          <ClipPath id="a">
            <Path d="M0 0h16v16H0z" fill="#fff" />
          </ClipPath>
        </Defs>
      </Svg>
    </View>
  );
};

const IconPath = ({
  color = colors.vampireBlack,
  fillColor = colors.white,
}: IconPathProps) => {
  return (
    <Path
      d="M12.97 13.424a.59.59 0 0 1-.993.387l-3.244-3.067a1.067 1.067 0 0 0-1.466 0L4.023 13.81a.59.59 0 0 1-.994-.387 77.655 77.655 0 0 1-.05-10.133c.065-1.108.992-1.958 2.102-1.958h5.838c1.11 0 2.037.85 2.103 1.958.2 3.375.19 6.759-.051 10.133Z"
      fill={fillColor}
      stroke={color}
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={1.6}
    />
  );
};

const AnimatedIconPath = ({
  fillColor = colors.white,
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
      d="M12.97 13.424a.59.59 0 0 1-.993.387l-3.244-3.067a1.067 1.067 0 0 0-1.466 0L4.023 13.81a.59.59 0 0 1-.994-.387 77.655 77.655 0 0 1-.05-10.133c.065-1.108.992-1.958 2.102-1.958h5.838c1.11 0 2.037.85 2.103 1.958.2 3.375.19 6.759-.051 10.133Z"
      fill={fillColor}
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={1.6}
    />
  );
};

export default BookmarkIcon;
