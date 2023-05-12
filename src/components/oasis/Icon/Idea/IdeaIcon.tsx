import { View } from 'react-native';
import Svg, { ClipPath, Defs, G, Path, PathProps } from 'react-native-svg';
import Animated, { useAnimatedProps } from 'react-native-reanimated';

import Show from '../../Show';

import { useAnimatedIconColor } from '@providers';

import { animatedIconPropAdapter } from '@utils';

import { colors, dimensions } from '@foundation';

import type {
  AnimatedIconGProps,
  GroupProps,
  IconGProps,
  Props,
} from './types';

const AnimatedG = Animated.createAnimatedComponent(G);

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
 *          <IdeaIcon />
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
 *          <IdeaIcon color="pink" />
 *        ...
 *      </AnimatedIconColorProvider>
 *    );
 * }
 * ```
 *
 * In the above example, the `IdeaIcon` icon will be `pink` in color irrespective of
 * the value passed to `colorValue` prop of `AnimatedIconColorProvider` component.
 */
const IdeaIcon = ({
  color,
  fillColor = colors.periwinklePurple,
  size = dimensions[4],
}: Props) => {
  return (
    <View style={{ aspectRatio: 1 / 1, width: size }}>
      <Svg fill="none" height="100%" viewBox="0 0 20 20" width="100%">
        <Group color={color}>
          <Path
            d="m4.476 3.85.46.75M10 1.563v.75M17.526 9.375h-.651M3.026 9.375h-.651M15.524 3.85l-.46.75"
            strokeWidth={1.5}
          />
          <Path
            d="M13.62 7.21c.374.647.57 1.381.564 2.128a4.165 4.165 0 0 1-.633 2.19c-.137.22-.266.412-.384.59-.425.636-.85 2.1-.932 2.882H7.5c-.08-.807-.243-2.272-.705-2.955-.093-.139-.193-.287-.3-.45A4.184 4.184 0 1 1 13.62 7.21Z"
            fill={fillColor}
            strokeWidth={1.333}
          />
          <Path d="M11.5 17.75h-3" strokeWidth={1.5} />
        </Group>
        <Defs>
          <ClipPath id="a">
            <Path d="M1.25 0h17.5v18.75H1.25z" fill="#fff" />
          </ClipPath>
        </Defs>
      </Svg>
    </View>
  );
};

const Group = ({ children, color }: GroupProps) => {
  return (
    <Show fallback={<AnimatedIconG>{children}</AnimatedIconG>} when={!!color}>
      <IconG color={color}>{children}</IconG>
    </Show>
  );
};

const IconG = ({ children, color = colors.trexPurple }: IconGProps) => {
  return (
    <G
      clipPath="url(#a)"
      stroke={color}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {children}
    </G>
  );
};

const AnimatedIconG = ({ children }: AnimatedIconGProps) => {
  const animatedColor = useAnimatedIconColor();
  const animatedProps = useAnimatedProps<PathProps>(
    () => {
      return { stroke: animatedColor.value };
    },
    [],
    animatedIconPropAdapter
  );

  return (
    <AnimatedG
      animatedProps={animatedProps}
      clipPath="url(#a)"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {children}
    </AnimatedG>
  );
};

export default IdeaIcon;
