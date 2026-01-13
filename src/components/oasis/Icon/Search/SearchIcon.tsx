import { ColorValue, View } from 'react-native';
import Animated, { useAnimatedProps } from 'react-native-reanimated';
import Svg, { ClipPath, Defs, G, Path, Rect } from 'react-native-svg';

import Show from '../../Show';

import { useAnimatedIconColor } from '@providers';

import { animatedIconPropAdapter } from '@utils';

import { colors, dimensions } from '@foundation';

import React from 'react';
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
 *          <SearchIcon />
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
 *          <SearchIcon color="pink" />
 *        ...
 *      </AnimatedIconColorProvider>
 *    );
 * }
 * ```
 *
 * In the above example, the `SearchIcon` icon will be `pink` in color irrespective of
 * the value passed to `colorValue` prop of `AnimatedIconColorProvider` component.
 */
const SearchIcon = ({ color, size = dimensions[4] }: Props) => {
  return (
    <View style={{ aspectRatio: 16 / 16, width: size }}>
      <Svg fill="none" height="100%" viewBox="0 0 16 16" width="100%">
        <Show fallback={<AnimatedIconPath />} when={!!color}>
          <IconPath color={color} />
        </Show>
      </Svg>
    </View>
  );
};

const IconPath = ({
  color = colors.typography.vampireBlack,
}: {
  color?: ColorValue;
}) => {
  return (
    <Path
      clipRule="evenodd"
      d="M7.00001 0.533325C3.79678 0.533325 1.20001 3.13006 1.20001 6.33333C1.20001 9.53659 3.79678 12.1333 7.00001 12.1333C8.31318 12.1333 9.52441 11.6969 10.4966 10.9612L14.101 14.5656C14.4134 14.8781 14.9199 14.8781 15.2324 14.5656C15.5448 14.2532 15.5448 13.7467 15.2324 13.4343L11.628 9.82987C12.3636 8.85769 12.8 7.64647 12.8 6.33333C12.8 3.13007 10.2033 0.533325 7.00001 0.533325ZM2.80001 6.33333C2.80001 4.01372 4.68043 2.13333 7.00001 2.13333C9.31961 2.13333 11.2 4.01372 11.2 6.33333C11.2 8.65293 9.31961 10.5333 7.00001 10.5333C4.68043 10.5333 2.80001 8.65293 2.80001 6.33333Z"
      fill={color}
      fillRule="evenodd"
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
      clipRule="evenodd"
      d="M7.00001 0.533325C3.79678 0.533325 1.20001 3.13006 1.20001 6.33333C1.20001 9.53659 3.79678 12.1333 7.00001 12.1333C8.31318 12.1333 9.52441 11.6969 10.4966 10.9612L14.101 14.5656C14.4134 14.8781 14.9199 14.8781 15.2324 14.5656C15.5448 14.2532 15.5448 13.7467 15.2324 13.4343L11.628 9.82987C12.3636 8.85769 12.8 7.64647 12.8 6.33333C12.8 3.13007 10.2033 0.533325 7.00001 0.533325ZM2.80001 6.33333C2.80001 4.01372 4.68043 2.13333 7.00001 2.13333C9.31961 2.13333 11.2 4.01372 11.2 6.33333C11.2 8.65293 9.31961 10.5333 7.00001 10.5333C4.68043 10.5333 2.80001 8.65293 2.80001 6.33333Z"
      fillRule="evenodd"
    />
  );
};

export default React.memo(SearchIcon);

export const SearchWithSparkleIcon = ({ size }: { size: number }) => {
  return (
    <Svg fill="none" height={size} viewBox="0 0 12 12" width={size}>
      <G clipPath="url(#clip0_7728_12503)">
        <Path
          d="M3.06348 1.58691C3.31091 1.46474 3.61099 1.56613 3.7334 1.81348C3.85577 2.06099 3.75337 2.36099 3.50586 2.4834C3.42128 2.52525 3.33909 2.57096 3.25977 2.61914C1.93748 3.42267 1.34166 5.08379 1.92285 6.5752C2.57467 8.24759 4.45945 9.07466 6.13184 8.42285C7.72932 7.80002 8.55555 6.05206 8.05762 4.43945C7.97646 4.17574 8.12497 3.89588 8.38867 3.81445C8.65227 3.73334 8.93212 3.88104 9.01367 4.14453C9.43671 5.51474 9.12799 6.95807 8.28809 8.02539L11.0547 10.792C11.2499 10.9873 11.2499 11.3038 11.0547 11.499C10.8594 11.6942 10.5429 11.6942 10.3477 11.499L7.58105 8.73242C7.25929 8.98574 6.89644 9.19802 6.49512 9.35449C4.30819 10.2068 1.84362 9.12538 0.991211 6.93848C0.230703 4.98706 1.01041 2.81586 2.74023 1.76465C2.84438 1.70139 2.95269 1.6417 3.06348 1.58691Z"
          fill="#0F5E92"
        />
        <Path
          d="M6.49971 0.108723L6.40007 0.686891C6.35236 0.963695 6.21849 1.21945 6.01664 1.41941C5.8148 1.61937 5.55477 1.75384 5.27188 1.80453L4.80509 1.88815C4.77015 1.89442 4.73857 1.91244 4.71584 1.93908C4.69311 1.96571 4.68066 1.99928 4.68066 2.03395C4.68066 2.06861 4.69311 2.10218 4.71584 2.12882C4.73857 2.15546 4.77015 2.17348 4.80509 2.17975L5.29118 2.26677C5.56961 2.31655 5.82606 2.4475 6.02673 2.64236C6.22739 2.83722 6.36285 3.08684 6.41526 3.35832L6.50047 3.80085C6.50698 3.83485 6.52547 3.86557 6.55274 3.88767C6.58001 3.90978 6.61435 3.92188 6.64979 3.92188C6.68524 3.92188 6.71957 3.90978 6.74685 3.88767C6.77412 3.86557 6.79261 3.83485 6.79911 3.80085L6.88433 3.35832C6.93663 3.08691 7.07196 2.83733 7.27248 2.64248C7.47301 2.44762 7.72933 2.31663 8.00765 2.26677L8.49374 2.17975C8.52868 2.17348 8.56025 2.15546 8.58299 2.12882C8.60572 2.10218 8.61816 2.06861 8.61816 2.03395C8.61816 1.99928 8.60572 1.96571 8.58299 1.93908C8.56025 1.91244 8.52868 1.89442 8.49374 1.88815L8.0274 1.80453C7.74452 1.75389 7.48448 1.61946 7.28263 1.41952C7.08078 1.21958 6.94691 0.963834 6.89922 0.687039L6.79957 0.108871C6.79379 0.0741379 6.77555 0.0425424 6.74809 0.0197343C6.72064 -0.00307376 6.68576 -0.0156072 6.64971 -0.015625C6.61365 -0.0156428 6.57877 -0.00314388 6.55129 0.019637C6.52381 0.0424179 6.50553 0.0739955 6.49971 0.108723Z"
          fill="#7DAECE"
        />
      </G>
      <Defs>
        <ClipPath id="clip0_7728_12503">
          <Rect fill="white" height="12" width="12" />
        </ClipPath>
      </Defs>
    </Svg>
  );
};
