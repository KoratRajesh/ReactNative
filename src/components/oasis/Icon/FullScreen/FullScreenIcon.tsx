import { ColorValue, View } from 'react-native';
import Svg, { Path, PathProps } from 'react-native-svg';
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
 *          <FullScreenIcon />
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
 *          <FullScreenIcon color="pink" />
 *        ...
 *      </AnimatedIconColorProvider>
 *    );
 * }
 * ```
 *
 * In the above example, the `FullScreenIcon` icon will be `pink` in color irrespective of
 * the value passed to `colorValue` prop of `AnimatedIconColorProvider` component.
 */
const FullScreenIcon = ({ color, size = dimensions[4] }: Props) => {
  return (
    <View style={{ aspectRatio: 1 / 1, width: size }}>
      <Svg fill="none" height="100%" viewBox="0 0 13 14" width="100%">
        <Show fallback={<AnimatedIconPath />} when={!!color}>
          <IconPath color={color} />
        </Show>
      </Svg>
    </View>
  );
};

const IconPath = ({ color = colors.vampireBlack }: { color?: ColorValue }) => {
  return (
    <Path
      d="M1.617 5.303c-.145-1.082-.165-1.903-.074-3.156 1.262-.105 2.08-.092 3.156.062M2.003 2.593l3.544 3.56M11.18 8.697c.145 1.082.165 1.903.074 3.156-1.262.105-2.081.092-3.156-.062M10.794 11.41L7.25 7.85"
      stroke={color}
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={1.6}
    />
  );
};

const AnimatedIconPath = () => {
  const animatedColor = useAnimatedIconColor();
  const animatedProps = useAnimatedProps<PathProps>(
    () => {
      return { stroke: animatedColor.value };
    },
    [],
    animatedIconPropAdapter
  );

  return (
    <AnimatedPath
      animatedProps={animatedProps}
      d="M1.617 5.303c-.145-1.082-.165-1.903-.074-3.156 1.262-.105 2.08-.092 3.156.062M2.003 2.593l3.544 3.56M11.18 8.697c.145 1.082.165 1.903.074 3.156-1.262.105-2.081.092-3.156-.062M10.794 11.41L7.25 7.85"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={1.6}
    />
  );
};

export default FullScreenIcon;
