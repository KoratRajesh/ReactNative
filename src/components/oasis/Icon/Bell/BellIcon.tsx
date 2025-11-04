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
 *          <BellIcon />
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
 *          <BellIcon color="pink" />
 *        ...
 *      </AnimatedIconColorProvider>
 *    );
 * }
 * ```
 *
 * In the above example, the `BellIcon` icon will be `pink` in color irrespective of
 * the value passed to `colorValue` prop of `AnimatedIconColorProvider` component.
 */
const BellIcon = ({
  color,
  size = dimensions[4],
  strokeWidth = 1.6,
}: Props) => {
  return (
    <View style={{ aspectRatio: 1 / 1, width: size }}>
      <Svg fill="none" height="100%" viewBox="0 0 17 17" width="100%">
        <Show fallback={<AnimatedIconPath />} when={!!color}>
          <IconPath color={color} strokeWidth={strokeWidth} />
        </Show>
      </Svg>
    </View>
  );
};

const IconPath = ({
  color = colors.typography.vampireBlack,
  strokeWidth = stroke['md'],
}: {
  color?: ColorValue;
  strokeWidth?: number;
}) => {
  return (
    <Path
      d="M8.052 15.425c-2.017 0-1.92-1.777-1.865-2.666h3.978c0 .977-.095 2.666-2.113 2.666ZM3.2 12.574h9.975c.726 0 1.37-.598 1.323-1.39-.085-1.412-.674-2.34-2.056-3.171-.2-4.068-1.56-6.069-4.338-6.069-3.242 0-4.164 2.504-4.262 6.069-1.415.927-1.94 1.564-2.007 3.11a1.38 1.38 0 0 0 1.365 1.45ZM6.768 2.102c.33-.832.44-1.186 1.336-1.186.896 0 .896.245 1.179 1.17a4.705 4.705 0 0 0-2.515.016Z"
      stroke={color}
      strokeWidth={strokeWidth}
    />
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
    <AnimatedPath
      animatedProps={animatedProps}
      d="M8.052 15.425c-2.017 0-1.92-1.777-1.865-2.666h3.978c0 .977-.095 2.666-2.113 2.666ZM3.2 12.574h9.975c.726 0 1.37-.598 1.323-1.39-.085-1.412-.674-2.34-2.056-3.171-.2-4.068-1.56-6.069-4.338-6.069-3.242 0-4.164 2.504-4.262 6.069-1.415.927-1.94 1.564-2.007 3.11a1.38 1.38 0 0 0 1.365 1.45ZM6.768 2.102c.33-.832.44-1.186 1.336-1.186.896 0 .896.245 1.179 1.17a4.705 4.705 0 0 0-2.515.016Z"
      strokeWidth={stroke['md']}
    />
  );
};

export default React.memo(BellIcon);
