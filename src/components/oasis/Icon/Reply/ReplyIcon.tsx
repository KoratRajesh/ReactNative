import Animated, { useAnimatedProps } from 'react-native-reanimated';
import { ColorValue, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { colors, dimensions, stroke } from '@foundation';

import type { Props } from '../types';
import Show from '../../Show';
import { animatedIconPropAdapter } from '@utils';
import { useAnimatedIconColor } from '@providers';
import React from 'react';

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
 *          <ReplyIcon />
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
 *          <ReplyIcon color="pink" />
 *        ...
 *      </AnimatedIconColorProvider>
 *    );
 * }
 * ```
 *
 * In the above example, the `ReplyIcon` icon will be `pink` in color irrespective of
 * the value passed to `colorValue` prop of `AnimatedIconColorProvider` component.
 */
const ReplyIcon = ({
  color,
  size = dimensions[4],
  strokeWidth = stroke['md'],
}: Props) => {
  return (
    <View style={{ aspectRatio: 20 / 20, width: size }}>
      <Svg fill="none" height="100%" viewBox="0 0 20 20" width="100%">
        <Path
          d="M9.244 7.352c6.118.72 9.154 2.467 9.8 8.718.038.36-.385.568-.655.328-3.455-3.071-5.252-4.105-9.145-3.75v5.217a.403.403 0 0 1-.695.278l-7.411-7.765a.403.403 0 0 1-.003-.554l7.41-7.947a.403.403 0 0 1 .699.275v5.2Z"
          fill={colors.common.white}
        />
        <Show fallback={<AnimatedIconPaths />} when={!!color}>
          <IconPaths color={color} strokeWidth={strokeWidth} />
        </Show>
      </Svg>
    </View>
  );
};

const IconPaths = ({
  color = colors.typography.vampireBlack,
  strokeWidth,
}: {
  color?: ColorValue;
  strokeWidth?: number;
}) => {
  return (
    <>
      <Path
        d="M9.244 7.352c6.118.72 9.154 2.467 9.8 8.718.038.36-.385.568-.655.328-3.455-3.071-5.252-4.105-9.145-3.75v5.217a.403.403 0 0 1-.695.278l-7.411-7.765a.403.403 0 0 1-.003-.554l7.41-7.947a.403.403 0 0 1 .699.275v5.2Z"
        stroke={color}
        strokeWidth={strokeWidth}
      />
      <Path
        d="M9.244 7.352c6.118.72 9.154 2.467 9.8 8.718.038.36-.385.568-.655.328-3.455-3.071-5.252-4.105-9.145-3.75v5.217a.403.403 0 0 1-.695.278l-7.411-7.765a.403.403 0 0 1-.003-.554l7.41-7.947a.403.403 0 0 1 .699.275v5.2Z"
        stroke={color}
        strokeOpacity={0.2}
        strokeWidth={strokeWidth}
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
        d="M9.244 7.352c6.118.72 9.154 2.467 9.8 8.718.038.36-.385.568-.655.328-3.455-3.071-5.252-4.105-9.145-3.75v5.217a.403.403 0 0 1-.695.278l-7.411-7.765a.403.403 0 0 1-.003-.554l7.41-7.947a.403.403 0 0 1 .699.275v5.2Z"
        strokeWidth={stroke['md']}
      />
      <AnimatedPath
        animatedProps={animatedProps}
        d="M9.244 7.352c6.118.72 9.154 2.467 9.8 8.718.038.36-.385.568-.655.328-3.455-3.071-5.252-4.105-9.145-3.75v5.217a.403.403 0 0 1-.695.278l-7.411-7.765a.403.403 0 0 1-.003-.554l7.41-7.947a.403.403 0 0 1 .699.275v5.2Z"
        strokeOpacity={0.2}
        strokeWidth={stroke['md']}
      />
    </>
  );
};

export default React.memo(ReplyIcon);
