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

const ProfileIcon = ({
  color,
  size = dimensions[4],
  fillColor = colors.common.white,
}: Props) => {
  return (
    <View style={{ aspectRatio: 1 / 1, width: size }}>
      <Svg fill="none" height="100%" viewBox="0 0 9 11" width="100%">
        <Show fallback={<AnimatedIconPath />} when={!!color}>
          <IconPath color={color} fillColor={fillColor} />
        </Show>
      </Svg>
    </View>
  );
};

const IconPath = ({
  color = colors.primary.yaleBlue,
  fillColor,
}: {
  color?: ColorValue;
  fillColor: ColorValue;
}) => {
  return (
    <>
      <Path
        d="M4.48514 4.05005C5.60352 4.05005 6.51014 3.14342 6.51014 2.02503C6.51014 0.906635 5.60352 0 4.48514 0C3.36677 0 2.46014 0.906635 2.46014 2.02503C2.46014 3.14342 3.36677 4.05005 4.48514 4.05005Z"
        fill={fillColor}
        stroke={color}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.2}
      />
      <Path
        d="M8.50245 7.01377C9.47264 7.82326 8.91784 10.4451 7.75121 10.4451H1.32652C0.159869 10.4451 -0.502316 7.82326 0.467864 7.01377C1.61744 6.05451 2.99902 5.49528 4.48514 5.49528C5.97127 5.49528 7.35284 6.05451 8.50245 7.01377Z"
        fill={fillColor}
        stroke={color}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.2}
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
        d="M4.48514 4.05005C5.60352 4.05005 6.51014 3.14342 6.51014 2.02503C6.51014 0.906635 5.60352 0 4.48514 0C3.36677 0 2.46014 0.906635 2.46014 2.02503C2.46014 3.14342 3.36677 4.05005 4.48514 4.05005Z"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.2}
      />
      <AnimatedPath
        animatedProps={animatedProps}
        d="M8.50245 7.01377C9.47264 7.82326 8.91784 10.4451 7.75121 10.4451H1.32652C0.159869 10.4451 -0.502316 7.82326 0.467864 7.01377C1.61744 6.05451 2.99902 5.49528 4.48514 5.49528C5.97127 5.49528 7.35284 6.05451 8.50245 7.01377Z"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.2}
      />
    </>
  );
};

export default React.memo(ProfileIcon);
