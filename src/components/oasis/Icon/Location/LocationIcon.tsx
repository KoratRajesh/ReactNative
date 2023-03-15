import { View } from 'react-native';
import Svg, { Path, PathProps } from 'react-native-svg';
import Animated, { useAnimatedProps } from 'react-native-reanimated';

import Show from '../../Show';

import { useAnimatedIconColor } from '@providers';

import { animatedIconPropAdapter } from '@utils';

import { colors, dimensions } from '@foundation';

import type { AnimatedIconPathsProps, IconPathsProps, Props } from './types';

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
 *          <LocationIcon />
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
 *          <LocationIcon color="pink" />
 *        ...
 *      </AnimatedIconColorProvider>
 *    );
 * }
 * ```
 *
 * In the above example, the `LocationIcon` icon will be `pink` in color irrespective of
 * the value passed to `colorValue` prop of `AnimatedIconColorProvider` component.
 */
const LocationIcon = ({
  color,
  fillColor = colors.periwinklePurple,
  size = dimensions[4],
}: Props) => {
  return (
    <View style={{ aspectRatio: 1 / 1, width: size }}>
      <Svg fill="none" height="100%" viewBox="0 0 16 16" width="100%">
        <Show
          fallback={<AnimatedIconPaths fillColor={fillColor} />}
          when={!!color}
        >
          <IconPaths color={color} fillColor={fillColor} />
        </Show>
      </Svg>
    </View>
  );
};

const IconPaths = ({
  color = colors.trexPurple,
  fillColor = colors.periwinklePurple,
}: IconPathsProps) => {
  return (
    <>
      <Path
        d="M14 6.667c0 4.666-6 8.666-6 8.666s-6-4-6-8.667a6 6 0 0 1 12 0Z"
        fill={fillColor}
        stroke={color}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.2}
      />
      <Path
        d="M8 8.967a2.3 2.3 0 1 0 0-4.6 2.3 2.3 0 0 0 0 4.6Z"
        fill={colors.white}
        stroke={color}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.104}
      />
    </>
  );
};

const AnimatedIconPaths = ({
  fillColor = colors.periwinklePurple,
}: AnimatedIconPathsProps) => {
  const animatedColor = useAnimatedIconColor();
  const animatedPathProps = useAnimatedProps<PathProps>(
    () => {
      return { stroke: animatedColor.value };
    },
    [],
    animatedIconPropAdapter
  );

  return (
    <>
      <AnimatedPath
        animatedProps={animatedPathProps}
        d="M14 6.667c0 4.666-6 8.666-6 8.666s-6-4-6-8.667a6 6 0 0 1 12 0Z"
        fill={fillColor}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.2}
      />
      <AnimatedPath
        animatedProps={animatedPathProps}
        d="M8 8.967a2.3 2.3 0 1 0 0-4.6 2.3 2.3 0 0 0 0 4.6Z"
        fill={colors.white}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.104}
      />
    </>
  );
};

export default LocationIcon;
