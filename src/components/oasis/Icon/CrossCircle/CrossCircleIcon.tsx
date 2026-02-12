import { ColorValue, View } from 'react-native';
import Svg, { ClipPath, Defs, G, Path, Rect } from 'react-native-svg';
import Animated, { useAnimatedProps } from 'react-native-reanimated';

import Show from '../../Show';

import { useAnimatedIconColor } from '@providers';

import { animatedIconPropAdapter } from '@utils';

import { colors, dimensions } from '@foundation';

import type { Props } from './types';
import React from 'react';

const AnimatedPath = Animated.createAnimatedComponent(Path);

/**
 * @description - A component that renders the *Back with Shaft* icon.
 *
 * @param props.backgroundColor
 * Optional prop for setting the background color of displayed icon.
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
 *          <CrossCircleIcon />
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
 *          <CrossCircleIcon color="pink" />
 *        ...
 *      </AnimatedIconColorProvider>
 *    );
 * }
 * ```
 *
 * In the above example, the `CrossCircleIcon` icon will be `pink` in color irrespective of
 * the value passed to `colorValue` prop of `AnimatedIconColorProvider` component.
 */
const CrossCircleIcon = ({
  backgroundColor,
  borderColor,
  borderWidth = 1.6,
  color,
  size = dimensions[4],
}: Props) => {
  return (
    <View style={{ aspectRatio: 20 / 20, width: size }}>
      <Svg fill="none" height="100%" viewBox="0 0 20 20" width="100%">
        <G clipPath="url(#clip0_1086_4504)">
          <Show
            when={!!color}
            fallback={
              <AnimatedIconPaths
                backgroundColor={backgroundColor}
                borderColor={borderColor}
                borderWidth={borderWidth}
              />
            }
          >
            <IconPaths
              backgroundColor={backgroundColor}
              borderColor={borderColor}
              borderWidth={borderWidth}
              color={color}
            />
          </Show>
        </G>
        <Defs>
          <ClipPath id="clip0_1086_4504">
            <Rect fill="#fff" height="19.9999" width="19.9999" />
          </ClipPath>
        </Defs>
      </Svg>
    </View>
  );
};

const IconPaths = ({
  backgroundColor = colors.common.transparent,
  borderColor,
  borderWidth = 1.6,
  color = colors.typography.vampireBlack,
}: {
  backgroundColor?: ColorValue;
  borderColor?: ColorValue;
  borderWidth?: number;
  color?: ColorValue;
}) => {
  return (
    <>
      <Path
        d="M9.99981 18.3334C14.6022 18.3334 18.3331 14.6024 18.3331 10.0001C18.3331 5.39769 14.6022 1.66675 9.99981 1.66675C5.39745 1.66675 1.6665 5.39769 1.6665 10.0001C1.6665 14.6024 5.39745 18.3334 9.99981 18.3334Z"
        fill={backgroundColor}
        stroke={borderColor ?? color}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={borderWidth}
      />
      <Path
        d="M12.5 7.5L7.5 12.5"
        stroke={color}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.6"
      />
      <Path
        d="M7.5 7.5L12.5 12.5"
        stroke={color}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.6"
      />
    </>
  );
};

const AnimatedIconPaths = ({
  backgroundColor = colors.common.transparent,
  borderColor = colors.background.white,
  borderWidth = 1.6,
}: {
  backgroundColor?: ColorValue;
  borderColor?: ColorValue;
  borderWidth?: number;
}) => {
  const animatedColor = useAnimatedIconColor();
  const animatedCrossProps = useAnimatedProps(
    () => ({ stroke: animatedColor.value }),
    [],
    animatedIconPropAdapter
  );
  const animatedBorderProps = useAnimatedProps(
    () => ({ stroke: borderColor ?? animatedColor.value }),
    [borderColor],
    animatedIconPropAdapter
  );

  return (
    <>
      <AnimatedPath
        animatedProps={animatedBorderProps}
        d="M9.99981 18.3334C14.6022 18.3334 18.3331 14.6024 18.3331 10.0001C18.3331 5.39769 14.6022 1.66675 9.99981 1.66675C5.39745 1.66675 1.6665 5.39769 1.6665 10.0001C1.6665 14.6024 5.39745 18.3334 9.99981 18.3334Z"
        fill={backgroundColor}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={borderWidth}
      />
      <AnimatedPath
        animatedProps={animatedCrossProps}
        d="M12.5 7.5L7.5 12.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.6"
      />
      <AnimatedPath
        animatedProps={animatedCrossProps}
        d="M7.5 7.5L12.5 12.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.6"
      />
    </>
  );
};

export default React.memo(CrossCircleIcon);
