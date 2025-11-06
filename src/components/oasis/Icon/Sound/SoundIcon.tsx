import { View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import Animated, { useAnimatedProps } from 'react-native-reanimated';

import Show from '../../Show';

import { useAnimatedIconColor } from '@providers';

import { animatedIconPropAdapter } from '@utils';

import { colors, dimensions } from '@foundation';

import type { Props, AnimatedIconPathProps, IconPathProps } from './types';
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
 *          <SoundIcon />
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
 *          <SoundIcon color="pink" />
 *        ...
 *      </AnimatedIconColorProvider>
 *    );
 * }
 * ```
 *
 * In the above example, the `SoundIcon` icon will be `pink` in color irrespective of
 * the value passed to `colorValue` prop of `AnimatedIconColorProvider` component.
 */
const SoundIcon = ({ color, isMuted = false, size = dimensions[4] }: Props) => {
  return (
    <View style={{ aspectRatio: 1 / 1, width: size }}>
      <Svg fill="none" height="100%" viewBox="0 0 24 24" width="100%">
        <Show fallback={<AnimatedIconPath isMuted={isMuted} />} when={!!color}>
          <IconPath color={color} isMuted={isMuted} />
        </Show>
      </Svg>
    </View>
  );
};

const IconPath = ({
  color = colors.typography.vampireBlack,
  isMuted = false,
}: IconPathProps) => {
  return (
    <Show
      when={!isMuted}
      fallback={
        <Path
          d="M3.23 1.846a.923.923 0 0 0-.46 1.587l18.46 18.461a.923.923 0 1 0 1.299-1.298l-6.837-6.836V3.057c0-1.168-1.02-1.46-1.817-.663L9.057 7.125 4.068 2.134a.923.923 0 0 0-.75-.288.923.923 0 0 0-.087 0Zm1.385 6.52a.924.924 0 0 0-.923.923v5.538c0 .508.415.923.923.923H7.79l6.057 5.913c.923.923 1.846.45 1.846-.808v-2.366L5.567 8.366h-.952Z"
          fill={color}
        />
      }
    >
      <>
        <Path
          d="M12.037 2.616 5.5 8H3a1 1 0 0 0-1 1v5.5a1 1 0 0 0 1 1h3.5l5.514 4.779c.777.673 1.986.121 1.986-.907V3.542c0-1.013-1.18-1.57-1.963-.926Z"
          stroke={color}
          strokeWidth={1.6}
        />
        <Path
          d="M16.244 7.338c2.447 3.715 2.39 5.785 0 9.48"
          stroke={color}
          strokeLinecap="round"
          strokeWidth={1.2}
        />
        <Path
          d="M19.943 5.489c3.104 4.712 3.032 7.336 0 12.023"
          stroke={color}
          strokeLinecap="round"
          strokeWidth={1.3}
        />
      </>
    </Show>
  );
};

const AnimatedIconPath = ({ isMuted = false }: AnimatedIconPathProps) => {
  const animatedColor = useAnimatedIconColor();
  const animatedUnmuteProps = useAnimatedProps(
    () => ({ stroke: animatedColor.value }),
    [],
    animatedIconPropAdapter
  );
  const animatedMuteProps = useAnimatedProps(
    () => ({ fill: animatedColor.value }),
    [],
    animatedIconPropAdapter
  );

  return (
    <Show
      when={!isMuted}
      fallback={
        <AnimatedPath
          animatedProps={animatedMuteProps}
          d="M3.23 1.846a.923.923 0 0 0-.46 1.587l18.46 18.461a.923.923 0 1 0 1.299-1.298l-6.837-6.836V3.057c0-1.168-1.02-1.46-1.817-.663L9.057 7.125 4.068 2.134a.923.923 0 0 0-.75-.288.923.923 0 0 0-.087 0Zm1.385 6.52a.924.924 0 0 0-.923.923v5.538c0 .508.415.923.923.923H7.79l6.057 5.913c.923.923 1.846.45 1.846-.808v-2.366L5.567 8.366h-.952Z"
        />
      }
    >
      <>
        <AnimatedPath
          animatedProps={animatedUnmuteProps}
          d="M12.037 2.616 5.5 8H3a1 1 0 0 0-1 1v5.5a1 1 0 0 0 1 1h3.5l5.514 4.779c.777.673 1.986.121 1.986-.907V3.542c0-1.013-1.18-1.57-1.963-.926Z"
          strokeWidth={1.6}
        />
        <AnimatedPath
          animatedProps={animatedUnmuteProps}
          d="M16.244 7.338c2.447 3.715 2.39 5.785 0 9.48"
          strokeLinecap="round"
          strokeWidth={1.2}
        />
        <AnimatedPath
          animatedProps={animatedUnmuteProps}
          d="M19.943 5.489c3.104 4.712 3.032 7.336 0 12.023"
          strokeLinecap="round"
          strokeWidth={1.3}
        />
      </>
    </Show>
  );
};

export default React.memo(SoundIcon);
