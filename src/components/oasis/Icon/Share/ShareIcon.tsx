import { ColorValue, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import Animated, { useAnimatedProps } from 'react-native-reanimated';

import Show from '../../Show';

import { useAnimatedIconColor } from '@providers';

import { animatedIconPropAdapter } from '@utils';

import { colors, dimensions } from '@foundation';

import type { Props } from './types';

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
const ShareIcon = ({
  color,
  fillColor = colors.white,
  size = dimensions[4],
}: Props) => {
  return (
    <View style={{ aspectRatio: 1 / 1, width: size }}>
      <Svg fill="none" height="100%" viewBox="0 0 16 16" width="100%">
        <Path
          d="M8.605 5.882c-4.894.576-7.323 1.974-7.84 6.974-.03.288.308.455.524.262 2.764-2.457 4.202-3.283 7.316-3v4.174c0 .29.355.433.556.223l5.929-6.213a.323.323 0 0 0 .002-.443L9.164 1.502a.323.323 0 0 0-.559.22v4.16Z"
          fill={fillColor}
        />
        <Show fallback={<AnimatedIconPaths />} when={!!color}>
          <IconPaths color={color} />
        </Show>
      </Svg>
    </View>
  );
};

const IconPaths = ({ color = colors.vampireBlack }: { color?: ColorValue }) => {
  return (
    <>
      <Path
        d="M8.605 5.882c-4.894.576-7.323 1.974-7.84 6.974-.03.288.308.455.524.262 2.764-2.457 4.202-3.283 7.316-3v4.174c0 .29.355.433.556.223l5.929-6.213a.323.323 0 0 0 .002-.443L9.164 1.502a.323.323 0 0 0-.559.22v4.16Z"
        stroke={color}
        strokeWidth={1.419}
      />
      <Path
        d="M8.605 5.882c-4.894.576-7.323 1.974-7.84 6.974-.03.288.308.455.524.262 2.764-2.457 4.202-3.283 7.316-3v4.174c0 .29.355.433.556.223l5.929-6.213a.323.323 0 0 0 .002-.443L9.164 1.502a.323.323 0 0 0-.559.22v4.16Z"
        stroke={color}
        strokeOpacity={0.2}
        strokeWidth={1.419}
      />
    </>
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
    <>
      <AnimatedPath
        animatedProps={animatedProps}
        d="M8.605 5.882c-4.894.576-7.323 1.974-7.84 6.974-.03.288.308.455.524.262 2.764-2.457 4.202-3.283 7.316-3v4.174c0 .29.355.433.556.223l5.929-6.213a.323.323 0 0 0 .002-.443L9.164 1.502a.323.323 0 0 0-.559.22v4.16Z"
        strokeWidth={1.419}
      />
      <AnimatedPath
        animatedProps={animatedProps}
        d="M8.605 5.882c-4.894.576-7.323 1.974-7.84 6.974-.03.288.308.455.524.262 2.764-2.457 4.202-3.283 7.316-3v4.174c0 .29.355.433.556.223l5.929-6.213a.323.323 0 0 0 .002-.443L9.164 1.502a.323.323 0 0 0-.559.22v4.16Z"
        strokeOpacity={0.2}
        strokeWidth={1.419}
      />
    </>
  );
};

export default ShareIcon;
