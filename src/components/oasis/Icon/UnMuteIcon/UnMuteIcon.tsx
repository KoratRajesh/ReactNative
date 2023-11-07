// d=""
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
 *          <TickIcon />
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
 *          <TickIcon color="pink" />
 *        ...
 *      </AnimatedIconColorProvider>
 *    );
 * }
 * ```
 *
 * In the above example, the `TickIcon` icon will be `pink` in color irrespective of
 * the value passed to `colorValue` prop of `AnimatedIconColorProvider` component.
 */
const TickIcon = ({ color, size = dimensions[4], fillColor }: Props) => {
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
        d="M10.99 2.839L5.348 8H3a1 1 0 00-1 1v5.5a1 1 0 001 1h3.304l4.66 4.524c.761.738 2.036.2 2.036-.861V3.724c0-1.043-1.24-1.59-2.01-.885z"
        fill={fillColor}
        stroke={color}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="2"
      />
      <Path
        d="M22.4 8.8L17 14.2M17 8.8l5.4 5.4"
        stroke={color}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="2"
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
        d="M10.99 2.839L5.348 8H3a1 1 0 00-1 1v5.5a1 1 0 001 1h3.304l4.66 4.524c.761.738 2.036.2 2.036-.861V3.724c0-1.043-1.24-1.59-2.01-.885z"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.71176"
      />
      <AnimatedPath
        animatedProps={animatedProps}
        d="M22.4 8.8L17 14.2M17 8.8l5.4 5.4"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.71176"
      />
    </>
  );
};

export default TickIcon;
