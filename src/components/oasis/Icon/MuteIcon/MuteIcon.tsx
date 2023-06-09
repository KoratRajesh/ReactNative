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
const MuteIcon = ({ color, size = dimensions[4] }: Props) => {
  return (
    <View style={{ aspectRatio: 1 / 1, width: size }}>
      <Svg fill="none" height="100%" viewBox="0 0 20 20" width="100%">
        <Show fallback={<AnimatedIconPath />} when={!!color}>
          <IconPath color={color} />
        </Show>
      </Svg>
    </View>
  );
};

const IconPath = ({ color = colors.vampireBlack }: { color?: ColorValue }) => {
  return (
    <>
      <Path
        d="M10.9812 2.88419L5.5 8H3C2.44772 8 2 8.44772 2 9V14.5C2 15.0523 2.44772 15.5 3 15.5H6.5L10.9515 19.9515C11.7074 20.7074 13 20.172 13 19.1029V3.76146C13 2.71221 11.7483 2.16827 10.9812 2.88419Z"
        stroke={color}
        strokeWidth={1.6}
      />
      <Path
        d="M16.6633 8C18.5418 11.092 18.5032 13.072 16.6633 16.1449"
        stroke={color}
        strokeLinecap="round"
        strokeWidth={1.2}
      />
      <Path
        d="M19.9431 5.48877C23.047 10.2009 22.9744 12.8253 19.9431 17.5115"
        stroke={color}
        strokeLinecap="round"
        strokeWidth={1.3}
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
        d="M12.037 2.616L5.5 8H3a1 1 0 00-1 1v5.5a1 1 0 001 1h3.5l5.514 4.779c.777.673 1.986.121 1.986-.907V3.542c0-1.013-1.18-1.57-1.963-.926z"
        strokeWidth={1.6}
      />
      <AnimatedPath
        animatedProps={animatedProps}
        d="M16.244 7.338c2.447 3.715 2.39 5.785 0 9.48"
        strokeLinecap="round"
        strokeWidth={1.2}
      />
      <AnimatedPath
        animatedProps={animatedProps}
        d="M19.943 5.489c3.104 4.712 3.032 7.336 0 12.023"
        strokeLinecap="round"
        strokeWidth={1.3}
      />
    </>
  );
};

export default MuteIcon;
