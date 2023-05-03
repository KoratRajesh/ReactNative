import { View } from 'react-native';
import Svg, { ClipPath, Defs, G, Path } from 'react-native-svg';
import Animated, { useAnimatedProps } from 'react-native-reanimated';

import Show from '../../Show';

import { useAnimatedIconColor } from '@providers';

import { animatedIconPropAdapter } from '@utils';

import { colors, dimensions, stroke } from '@foundation';

import type { AnimatedIconPathsProps, IconPathsProps, Props } from './types';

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
 *          <DeleteIcon />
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
 *          <DeleteIcon color="pink" />
 *        ...
 *      </AnimatedIconColorProvider>
 *    );
 * }
 * ```
 *
 * In the above example, the `DeleteIcon` icon will be `pink` in color irrespective of
 * the value passed to `colorValue` prop of `AnimatedIconColorProvider` component.
 */
const DeleteIcon = ({
  color,
  size = dimensions[4],
  fillColor = colors.white,
}: Props) => {
  return (
    <View style={{ aspectRatio: 20 / 20, width: size }}>
      <Svg fill="none" height="100%" viewBox="0 0 20 20" width="100%">
        <G clipPath="url(#a)">
          {/* <Path d="M2.188 5.932h15.625H2.188Z" fill="#FC8272" /> */}
          <Show
            fallback={<AnimatedIconPaths fillColor={fillColor} />}
            when={!!color}
          >
            <IconPaths color={color} fillColor={fillColor} />
          </Show>
        </G>
        <Defs>
          <ClipPath id="a">
            <Path
              d="M0 0h17.5v17.5H0z"
              fill={colors.white}
              transform="translate(1.25 1.25)"
            />
          </ClipPath>
        </Defs>
      </Svg>
    </View>
  );
};

const IconPaths = ({
  color = colors.vampireBlack,
  fillColor = colors.white,
}: IconPathsProps) => {
  return (
    <>
      <Path
        d="M2.188 5.932h15.625"
        stroke={color}
        strokeLinecap="round"
        strokeWidth={stroke['md']}
      />
      <Path
        d="M15.613 5.932H4.383l-.08 1.453a40.948 40.948 0 0 0 .39 8.335 2.457 2.457 0 0 0 2.43 2.093h5.752c1.216 0 2.25-.89 2.43-2.092.413-2.758.544-5.55.39-8.336l-.08-1.453h-.002Z"
        fill={fillColor}
        stroke={color}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={stroke['md']}
      />
      <Path
        d="M6.878 5.931v-.623a3.12 3.12 0 0 1 6.24 0v.625M8.125 9.273v5.173M11.869 9.273v5.173"
        stroke={color}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={stroke['md']}
      />
    </>
  );
};

const AnimatedIconPaths = ({
  fillColor = colors.white,
}: AnimatedIconPathsProps) => {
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
        d="M2.188 5.932h15.625"
        strokeLinecap="round"
        strokeWidth={stroke['md']}
      />
      <AnimatedPath
        animatedProps={animatedProps}
        d="M15.613 5.932H4.383l-.08 1.453a40.948 40.948 0 0 0 .39 8.335 2.457 2.457 0 0 0 2.43 2.093h5.752c1.216 0 2.25-.89 2.43-2.092.413-2.758.544-5.55.39-8.336l-.08-1.453h-.002Z"
        fill={fillColor}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={stroke['md']}
      />
      <AnimatedPath
        animatedProps={animatedProps}
        d="M6.878 5.931v-.623a3.12 3.12 0 0 1 6.24 0v.625M8.125 9.273v5.173M11.869 9.273v5.173"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={stroke['md']}
      />
    </>
  );
};

export default DeleteIcon;
