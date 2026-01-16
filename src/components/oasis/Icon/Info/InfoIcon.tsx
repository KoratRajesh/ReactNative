import { ColorValue, View } from 'react-native';
import Svg, {
  Circle,
  ClipPath,
  Defs,
  G,
  Path,
  PathProps,
} from 'react-native-svg';
import Animated, { useAnimatedProps } from 'react-native-reanimated';

import Show from '../../Show';

import { useAnimatedIconColor } from '@providers';

import { animatedIconPropAdapter } from '@utils';

import { colors, dimensions } from '@foundation';

import type { Props } from '../types';
import React from 'react';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);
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
 *          <InfoIcon />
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
 *          <InfoIcon color="pink" />
 *        ...
 *      </AnimatedIconColorProvider>
 *    );
 * }
 * ```
 *
 * In the above example, the `InfoIcon` icon will be `pink` in color irrespective of
 * the value passed to `colorValue` prop of `AnimatedIconColorProvider` component.
 */
const InfoIcon = ({
  color,
  size = dimensions[4],
  strokeWidth = 1.6,
}: Props) => {
  return (
    <View style={{ aspectRatio: 1 / 1, width: size }}>
      <Svg fill="none" height="100%" viewBox="0 0 16 16" width="100%">
        <G clipPath="url(#a)">
          <Show fallback={<AnimatedIconShape />} when={!!color}>
            <IconShape color={color} strokeWidth={strokeWidth} />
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

const IconShape = ({
  color = colors.typography.vampireBlack,
  strokeWidth = 1.6,
}: {
  color?: ColorValue;
  strokeWidth?: number;
}) => {
  const radius = (strokeWidth / 1.6) * 1;
  return (
    <>
      <Path
        d="M7.987 14.667a6.667 6.667 0 1 0 0-13.334 6.667 6.667 0 0 0 0 13.334Z"
        stroke={color}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={strokeWidth}
      />
      <Path
        d="M8 8.6v-4"
        stroke={color}
        strokeLinecap="round"
        strokeWidth={strokeWidth}
      />
      <Circle cx={8} cy={11.2} fill={color} r={radius} />
    </>
  );
};

const AnimatedIconShape = () => {
  const animatedColor = useAnimatedIconColor();
  const animatedPathProps = useAnimatedProps<PathProps>(
    () => {
      return { stroke: animatedColor.value };
    },
    [],
    animatedIconPropAdapter
  );
  const animatedCircleProps = useAnimatedProps<PathProps>(
    () => {
      return { fill: animatedColor.value };
    },
    [],
    animatedIconPropAdapter
  );

  return (
    <>
      <AnimatedPath
        animatedProps={animatedPathProps}
        d="M7.987 14.667a6.667 6.667 0 1 0 0-13.334 6.667 6.667 0 0 0 0 13.334Z"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.6}
      />
      <AnimatedPath
        animatedProps={animatedPathProps}
        d="M8 8.6v-4"
        strokeLinecap="round"
        strokeWidth={1.6}
      />
      <AnimatedCircle
        animatedProps={animatedCircleProps}
        cx={8}
        cy={11.2}
        r={1}
      />
    </>
  );
};

export default React.memo(InfoIcon);
