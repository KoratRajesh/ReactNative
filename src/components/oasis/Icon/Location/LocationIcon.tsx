import { View } from 'react-native';
import Svg, { Path, PathProps } from 'react-native-svg';
import Animated, { useAnimatedProps } from 'react-native-reanimated';

import Show from '../../Show';

import { useAnimatedIconColor } from '@providers';

import { animatedIconPropAdapter } from '@utils';

import { colors, dimensions } from '@foundation';

import type { AnimatedIconPathsProps, IconPathsProps, Props } from './types';

const AnimatedPath = Animated.createAnimatedComponent(Path);

const LocationIcon = ({
  color,
  fillColor = colors._newColors.others.blueL3,
  size = dimensions[4],
}: Props) => {
  return (
    <View style={{ aspectRatio: 1 / 1, width: size }}>
      <Svg fill="none" height="100%" viewBox="0 0 20 20" width="100%">
        <Show
          fallback={<AnimatedIconPaths fillColor={fillColor} />}
          when={!!color}
        >
          <IconPaths color={color} fillColor={fillColor} />
        </Show>
      </Svg>
    </View>
  );
};

const IconPaths = ({
  color = colors._newColors.common.transparent,
  fillColor = colors._newColors.common.transparent,
}: IconPathsProps) => {
  return (
    <>
      <Path
        d="M14 6.667c0 4.666-6 8.666-6 8.666s-6-4-6-8.667a6 6 0 0 1 12 0Z"
        fill={fillColor}
        stroke={color}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.2}
      />
      <Path
        d="M8 8.967a2.3 2.3 0 1 0 0-4.6 2.3 2.3 0 0 0 0 4.6Z"
        fill={colors._newColors.common.white}
        stroke={color}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.104}
      />
    </>
  );
};

const AnimatedIconPaths = ({
  fillColor = colors._newColors.common.transparent,
}: AnimatedIconPathsProps) => {
  const animatedColor = useAnimatedIconColor();
  const animatedPathProps = useAnimatedProps<PathProps>(
    () => {
      return { stroke: animatedColor.value };
    },
    [],
    animatedIconPropAdapter
  );

  return (
    <>
      <AnimatedPath
        animatedProps={animatedPathProps}
        d="M14 6.667c0 4.666-6 8.666-6 8.666s-6-4-6-8.667a6 6 0 0 1 12 0Z"
        fill={fillColor}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.2}
      />
      <AnimatedPath
        animatedProps={animatedPathProps}
        d="M8 8.967a2.3 2.3 0 1 0 0-4.6 2.3 2.3 0 0 0 0 4.6Z"
        fill={colors._newColors.common.white}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.104}
      />
    </>
  );
};

export default LocationIcon;
