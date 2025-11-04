import { ColorValue, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import Animated, { useAnimatedProps } from 'react-native-reanimated';

import Show from '../../../Show';

import { useAnimatedIconColor } from '@providers';

import { animatedIconPropAdapter } from '@utils';

import { dimensions } from '@foundation';

import type { Props } from '../types';
import React from 'react';

const AnimatedPath = Animated.createAnimatedComponent(Path);

const ActiveCompliment = ({ color, size = dimensions[4] }: Props) => {
  return (
    <View style={{ aspectRatio: 16 / 16, width: size }}>
      <Svg fill="none" height="100%" viewBox="0 0 24 24" width="100%">
        <Show fallback={<AnimatedIconPath />} when={!!color}>
          <IconPath fill={color} />
        </Show>
      </Svg>
    </View>
  );
};

const IconPath = ({ fill }: { fill?: ColorValue }) => {
  return (
    <Path
      clipRule="evenodd"
      d="M5.838 11.819a.701.701 0 01.162-.02h5a.7.7 0 110 1.4H6a.7.7 0 01-.174-.021l-3.203 6.85c-.545 1.167.672 2.374 1.834 1.818l17.646-8.439c.772-.37.781-1.465.016-1.848L4.43 2.716c-1.152-.577-2.39.61-1.865 1.786l3.272 7.317z"
      fill={fill}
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
      d="M3.838 9.82A.702.702 0 014 9.8h5a.7.7 0 010 1.4H4a.7.7 0 01-.175-.021l-3.202 6.85c-.546 1.167.672 2.374 1.834 1.818l17.646-8.439c.772-.37.781-1.465.016-1.848L2.43.717C1.28.14.04 1.327.566 2.503L3.838 9.82z"
      fill="url(#paint0_linear_2150_3576)"
      fillRule="evenodd"
    />
  );
};

export default React.memo(ActiveCompliment);
