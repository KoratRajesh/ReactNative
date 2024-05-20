import { ColorValue, View } from 'react-native';
import Svg, { ClipPath, Defs, G, Path } from 'react-native-svg';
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
 *          <RestoreIcon />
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
 *          <RestoreIcon color="pink" />
 *        ...
 *      </AnimatedIconColorProvider>
 *    );
 * }
 * ```
 *
 * In the above example, the `RestoreIcon` icon will be `pink` in color irrespective of
 * the value passed to `colorValue` prop of `AnimatedIconColorProvider` component.
 */
const RestoreIcon = ({ color, size = dimensions[4.5] }: Props) => {
  return (
    <View style={{ aspectRatio: 16 / 16, width: size }}>
      <Svg fill="none" height="100%" viewBox="0 0 18 18" width="100%">
        <G clipPath="url(#a)">
          <Show fallback={<AnimatedIconPath />} when={!!color}>
            <IconPath color={color} />
          </Show>
        </G>
        <Defs>
          <ClipPath id="a">
            <Path d="M.5.5h17v17H.5z" fill="#fff" />
          </ClipPath>
        </Defs>
      </Svg>
    </View>
  );
};

const IconPath = ({
  color = colors._newColors.typography.vampireBlack,
}: {
  color?: ColorValue;
}) => {
  return (
    <Path
      d="M17.503 9.095a7.611 7.611 0 0 1-13.676 4.602.687.687 0 0 1 1.092-.831 6.243 6.243 0 1 0-1.044-5.412l.096-.096a.69.69 0 1 1 .962.989L3.429 9.782a.687.687 0 0 1-.955 0L.97 8.347a.69.69 0 0 1 .961-.99l.46.454a7.61 7.61 0 0 1 15.112 1.284Z"
      fill={color}
    />
  );
};

const AnimatedIconPath = () => {
  const animatedColor = useAnimatedIconColor();
  const animatedProps = useAnimatedProps(
    () => ({ fill: animatedColor.value }),
    [],
    animatedIconPropAdapter
  );

  return (
    <AnimatedPath
      animatedProps={animatedProps}
      d="M17.503 9.095a7.611 7.611 0 0 1-13.676 4.602.687.687 0 0 1 1.092-.831 6.243 6.243 0 1 0-1.044-5.412l.096-.096a.69.69 0 1 1 .962.989L3.429 9.782a.687.687 0 0 1-.955 0L.97 8.347a.69.69 0 0 1 .961-.99l.46.454a7.61 7.61 0 0 1 15.112 1.284Z"
    />
  );
};

export default RestoreIcon;
