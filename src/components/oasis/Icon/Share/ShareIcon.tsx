import { ColorValue, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import Animated, { useAnimatedProps } from 'react-native-reanimated';

import Show from '../../Show';

import { useAnimatedIconColor } from '@providers';

import { animatedIconPropAdapter } from '@utils';

import { colors, dimensions } from '@foundation';

import type { Props } from './types';
import React from 'react';

const AnimatedPath = Animated.createAnimatedComponent(Path);
const ShareIcon = ({ color, size = dimensions[4], strokeWidth }: Props) => {
  return (
    <View style={{ aspectRatio: 1 / 1, width: size }}>
      <Svg fill="none" height="100%" viewBox="0 0 24 24" width="100%">
        <Show fallback={<AnimatedIconPaths />} when={!!color}>
          <IconPaths color={color} strokeWidth={strokeWidth} />
        </Show>
      </Svg>
    </View>
  );
};

const IconPaths = ({
  color = colors.typography.vampireBlack,
  strokeWidth = 1.6,
}: {
  color?: ColorValue;
  strokeWidth?: number;
}) => {
  return (
    <Path
      d="M12.908 8.823c-7.342.864-10.985 2.96-11.761 10.461-.045.432.463.682.787.394 4.146-3.686 6.303-4.926 10.974-4.501v6.261c0 .437.533.65.834.334l8.893-9.318a.484.484 0 00.004-.665l-8.893-9.536a.484.484 0 00-.838.33v6.24z"
      stroke={color}
      strokeWidth={strokeWidth}
    />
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
    <AnimatedPath
      animatedProps={animatedProps}
      d="M12.908 8.823c-7.342.864-10.985 2.96-11.761 10.461-.045.432.463.682.787.394 4.146-3.686 6.303-4.926 10.974-4.501v6.261c0 .437.533.65.834.334l8.893-9.318a.484.484 0 00.004-.665l-8.893-9.536a.484.484 0 00-.838.33v6.24z"
      strokeWidth={1.6}
    />
  );
};

export default React.memo(ShareIcon);
