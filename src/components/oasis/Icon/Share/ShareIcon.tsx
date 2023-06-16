import { ColorValue, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import Animated, { useAnimatedProps } from 'react-native-reanimated';

import Show from '../../Show';

import { useAnimatedIconColor } from '@providers';

import { animatedIconPropAdapter } from '@utils';

import { colors, dimensions } from '@foundation';

import type { Props } from '../types';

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
 *          <ShareIcon />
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
 *          <ShareIcon color="pink" />
 *        ...
 *      </AnimatedIconColorProvider>
 *    );
 * }
 * ```
 *
 * In the above example, the `ShareIcon` icon will be `pink` in color irrespective of
 * the value passed to `colorValue` prop of `AnimatedIconColorProvider` component.
 */
const ShareIcon = ({ color, size = dimensions[4] }: Props) => {
  return (
    <View style={{ aspectRatio: 1 / 1, width: size }}>
      <Svg fill="none" height="100%" viewBox="0 0 24 24" width="100%">
        <Show fallback={<AnimatedIconPaths />} when={!!color}>
          <IconPaths color={color} />
        </Show>
      </Svg>
    </View>
  );
};

const IconPaths = ({ color = colors.vampireBlack }: { color?: ColorValue }) => {
  return (
    <Path
      d="M12.908 8.823c-7.342.864-10.985 2.96-11.761 10.461-.045.432.463.682.787.394 4.146-3.686 6.303-4.926 10.974-4.501v6.261c0 .437.533.65.834.334l8.893-9.318a.484.484 0 00.004-.665l-8.893-9.536a.484.484 0 00-.838.33v6.24z"
      stroke={color}
      strokeWidth={1.419}
    />
  );
};

const AnimatedIconPaths = () => {
  const animatedColor = useAnimatedIconColor();
  const animatedProps = useAnimatedProps(
    () => ({ stroke: animatedColor.value }),
    [],
    animatedIconPropAdapter
  );

  return (
    <AnimatedPath
      animatedProps={animatedProps}
      d="M12.908 8.823c-7.342.864-10.985 2.96-11.761 10.461-.045.432.463.682.787.394 4.146-3.686 6.303-4.926 10.974-4.501v6.261c0 .437.533.65.834.334l8.893-9.318a.484.484 0 00.004-.665l-8.893-9.536a.484.484 0 00-.838.33v6.24z"
      strokeWidth={1.419}
    />
  );
};

export default ShareIcon;
