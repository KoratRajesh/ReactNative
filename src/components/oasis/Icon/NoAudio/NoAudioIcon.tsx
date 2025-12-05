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

const MuteIcon = ({ color, size = dimensions[4], fillColor }: Props) => {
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
        d="M10.99 2.839L5.348 8H3a1 1 0 00-1 1v5.5a1 1 0 001 1h3.304l4.66 4.524c.761.738 2.036.2 2.036-.861V3.724c0-1.043-1.24-1.59-2.01-.885z"
        fill={fillColor}
        stroke={color}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="2"
      />
      <Path
        d="M22.4 8.8L17 14.2M17 8.8l5.4 5.4"
        stroke={color}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="2"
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
        d="M10.99 2.839L5.348 8H3a1 1 0 00-1 1v5.5a1 1 0 001 1h3.304l4.66 4.524c.761.738 2.036.2 2.036-.861V3.724c0-1.043-1.24-1.59-2.01-.885z"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.71176"
      />
      <AnimatedPath
        animatedProps={animatedProps}
        d="M22.4 8.8L17 14.2M17 8.8l5.4 5.4"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.71176"
      />
    </>
  );
};

export default React.memo(MuteIcon);
