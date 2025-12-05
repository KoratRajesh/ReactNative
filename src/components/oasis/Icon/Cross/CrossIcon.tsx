import { ColorValue, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import Animated, { useAnimatedProps } from 'react-native-reanimated';

import Show from '../../Show';

import { useAnimatedIconColor } from '@providers';

import { animatedIconPropAdapter } from '@utils';

import { colors, dimensions } from '@foundation';

import type { Props } from '../types';
import React from 'react';

const AnimatedPath = Animated.createAnimatedComponent(Path);

const CrossIcon = ({
  color = colors.primary.yaleBlue,
  size = dimensions[4],
  strokeWidth = 1.6,
}: Props) => {
  return (
    <View style={{ aspectRatio: 1 / 1, width: size, height: size }}>
      <Svg fill="none" height="100%" viewBox="0 0 16 16" width="100%">
        <Show fallback={<AnimatedIconPath />} when={!!color}>
          <IconPath color={color} strokeWidth={strokeWidth} />
        </Show>
      </Svg>
    </View>
  );
};

const IconPath = ({
  color,
  strokeWidth,
}: {
  color?: ColorValue;
  strokeWidth?: number;
}) => {
  return (
    <Path
      d="m12 4-8 8M4 4l8 8"
      stroke={color}
      strokeLinecap="round"
      strokeLinejoin="round"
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
      d="m12 4-8 8M4 4l8 8"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={1.6}
    />
  );
};

export default React.memo(CrossIcon);
