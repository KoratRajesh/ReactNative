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
 *          <MuteIcon />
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
 *          <MuteIcon color="pink" />
 *        ...
 *      </AnimatedIconColorProvider>
 *    );
 * }
 * ```
 *
 * In the above example, the `MuteIcon` icon will be `pink` in color irrespective of
 * the value passed to `colorValue` prop of `AnimatedIconColorProvider` component.
 */
const MuteIcon = ({ color, size = dimensions[4], fillColor }: Props) => {
  return (
    <View style={{ aspectRatio: 1 / 1, width: size }}>
      <Svg fill="none" height="100%" viewBox="0 0 24 24" width="100%">
        <Show fallback={<AnimatedIconPath />} when={!!color}>
          <IconPath color={color} fillColor={fillColor} />
        </Show>
      </Svg>
    </View>
  );
};

const IconPath = ({
  color = colors.vampireBlack,
  fillColor,
}: {
  color?: ColorValue;
  fillColor?: ColorValue;
}) => {
  return (
    <>
      <Path
        d="M10.981 2.884L5.5 8H3a1 1 0 00-1 1v5.5a1 1 0 001 1h3.5l4.451 4.451c.756.756 2.049.221 2.049-.848V3.76c0-1.049-1.252-1.593-2.019-.877z"
        fill={fillColor}
        stroke={color}
        strokeWidth={2}
      />
      <Path
        d="M16.663 8c1.879 3.092 1.84 5.072 0 8.145"
        stroke={color}
        strokeLinecap="round"
        strokeWidth={1.6}
      />
      <Path
        d="M19.943 5.489c3.104 4.712 3.031 7.336 0 12.023"
        stroke="#fff"
        strokeLinecap="round"
        strokeWidth={1.7}
      />
    </>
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
    <>
      <AnimatedPath
        animatedProps={animatedProps}
        d="M10.981 2.884L5.5 8H3a1 1 0 00-1 1v5.5a1 1 0 001 1h3.5l4.451 4.451c.756.756 2.049.221 2.049-.848V3.76c0-1.049-1.252-1.593-2.019-.877z"
        strokeWidth={1.6}
      />
      <AnimatedPath
        animatedProps={animatedProps}
        d="M16.663 8c1.879 3.092 1.84 5.072 0 8.145"
        strokeLinecap="round"
        strokeWidth={1.2}
      />
      <AnimatedPath
        animatedProps={animatedProps}
        d="M19.943 5.489c3.104 4.712 3.031 7.336 0 12.023"
        strokeLinecap="round"
        strokeWidth={1.3}
      />
    </>
  );
};

export default MuteIcon;
