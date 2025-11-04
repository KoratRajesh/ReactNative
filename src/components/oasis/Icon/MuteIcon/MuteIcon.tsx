// d=""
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

const UnMuteIcon = ({ color, size = dimensions[4], fillColor }: Props) => {
  return (
    <View style={{ aspectRatio: 1 / 1, width: size }}>
      <Svg fill="none" height="100%" viewBox="0 0 24 24" width="100%">
        <Show fallback={<AnimatedIconPath />} when={!!color}>
          <IconPath color={color} fillColor={fillColor} />
        </Show>
      </Svg>
    </View>
  );
};

const IconPath = ({
  color = colors.typography.vampireBlack,
  fillColor,
}: {
  color?: ColorValue;
  fillColor?: ColorValue;
}) => {
  return (
    <>
      <Path
        d="M10.981 2.884L5.5 8H3a1 1 0 00-1 1v5.5a1 1 0 001 1h3.5l4.451 4.451c.756.756 2.049.221 2.049-.848V3.76c0-1.049-1.252-1.593-2.019-.877z"
        fill={fillColor}
        stroke={color}
        strokeWidth={1.6}
      />
      <Path
        d="M16.664 8c1.879 3.092 1.84 5.072 0 8.145"
        stroke={color}
        strokeLinecap="round"
        strokeWidth={1.59998}
      />
      <Path
        d="M19.943 5.489c3.104 4.712 3.032 7.336 0 12.023"
        stroke="#fff"
        strokeLinecap="round"
        strokeWidth={1.39998}
      />
    </>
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
    <>
      <AnimatedPath
        animatedProps={animatedProps}
        d="M10.981 2.884L5.5 8H3a1 1 0 00-1 1v5.5a1 1 0 001 1h3.5l4.451 4.451c.756.756 2.049.221 2.049-.848V3.76c0-1.049-1.252-1.593-2.019-.877z"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.71176"
      />
      <AnimatedPath
        animatedProps={animatedProps}
        d="M16.664 8c1.879 3.092 1.84 5.072 0 8.145"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.71176"
      />
      <AnimatedPath
        animatedProps={animatedProps}
        d="M19.943 5.489c3.104 4.712 3.032 7.336 0 12.023"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.71176"
      />
    </>
  );
};

export default React.memo(UnMuteIcon);
