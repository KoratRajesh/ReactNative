import { View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import Animated, { useAnimatedProps } from 'react-native-reanimated';

import Show from '../../Show';

import { useAnimatedIconColor } from '@providers';

import { animatedIconPropAdapter } from '@utils';

import { colors, dimensions, stroke } from '@foundation';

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
 *          <ThunderBoltIcon />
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
 *          <ThunderBoltIcon color="pink" />
 *        ...
 *      </AnimatedIconColorProvider>
 *    );
 * }
 * ```
 *
 * In the above example, the `ThunderBoltIcon` icon will be `pink` in color irrespective of
 * the value passed to `colorValue` prop of `AnimatedIconColorProvider` component.
 */
const ThunderBoltIcon = ({
  color,
  fillColor = colors._newColors.common.white,
  size = dimensions[4],
}: Props) => {
  return (
    <View style={{ aspectRatio: 14 / 11, height: size }}>
      <Svg fill="none" height="100%" viewBox="0 0 11 14" width="100%">
        <Show
          fallback={<AnimatedIconPath fillColor={fillColor} />}
          when={!!color}
        >
          <IconPath color={color} fillColor={fillColor} />
        </Show>
      </Svg>
    </View>
  );
};

const IconPath = ({
  color = colors._newColors.typography.vampireBlack,
  fillColor = colors._newColors.common.white,
}: IconPathProps) => {
  return (
    <Path
      d="M1.135 7c.087-1.686.408-3.884 1.225-5.5a.823.823 0 0 1 .638-.445A22.38 22.38 0 0 1 5.595.921c.855 0 1.609.063 2.192.14.589.078.897.69.662 1.235l-.926 2.15c.811.03 1.444.094 2.033.214a.778.778 0 0 1 .532 1.164c-1.031 1.78-3.463 4.712-6.98 7.255 0-1.901.334-3.21.92-5.106H2.081A.934.934 0 0 1 1.135 7Z"
      fill={fillColor}
      stroke={color}
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={stroke['md']}
    />
  );
};

const AnimatedIconPath = ({
  fillColor = colors._newColors.common.white,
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
      d="M1.135 7c.087-1.686.408-3.884 1.225-5.5a.823.823 0 0 1 .638-.445A22.38 22.38 0 0 1 5.595.921c.855 0 1.609.063 2.192.14.589.078.897.69.662 1.235l-.926 2.15c.811.03 1.444.094 2.033.214a.778.778 0 0 1 .532 1.164c-1.031 1.78-3.463 4.712-6.98 7.255 0-1.901.334-3.21.92-5.106H2.081A.934.934 0 0 1 1.135 7Z"
      fill={fillColor}
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={stroke['md']}
    />
  );
};

export default ThunderBoltIcon;
