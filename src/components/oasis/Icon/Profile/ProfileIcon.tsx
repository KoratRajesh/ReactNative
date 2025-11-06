import { ColorValue, View } from 'react-native';
import Svg, { Path, Ellipse } from 'react-native-svg';
import Animated, { useAnimatedProps } from 'react-native-reanimated';

import Show from '../../Show';

import { useAnimatedIconColor } from '@providers';

import { animatedIconPropAdapter } from '@utils';

import { colors, dimensions } from '@foundation';

import type { Props } from '../types';
import React from 'react';

const AnimatedPath = Animated.createAnimatedComponent(Path);
const AnimatedEllipse = Animated.createAnimatedComponent(Ellipse);

const ProfileIcon = ({ color, size = dimensions[4] }: Props) => {
  return (
    <View style={{ aspectRatio: 1 / 1, width: size }}>
      <Svg fill="none" height="100%" viewBox="0 0 16 16" width="100%">
        <Show fallback={<AnimatedIconPath />} when={!!color}>
          <IconPath color={color} />
        </Show>
      </Svg>
    </View>
  );
};

const IconPath = ({
  color = colors.primary.yaleBlue,
}: {
  color?: ColorValue;
}) => {
  return (
    <>
      <Path
        d="M2.4 10.857c0-1.803 1.315-3.835 3.151-3.835h4.55c1.837 0 3.499 2.032 3.499 3.835v.274c0 .323-.112.64-.343.869-2.716 2.685-7.818 2.604-10.527-.174a1.217 1.217 0 01-.33-.857v-.112z"
        stroke={color}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.6}
      />
      <Ellipse
        cx={7.99971}
        cy={3.99991}
        rx={2.8}
        ry={2.7999}
        stroke={color}
        strokeWidth={1.6}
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
        d="M2.4 10.857c0-1.803 1.315-3.835 3.151-3.835h4.55c1.837 0 3.499 2.032 3.499 3.835v.274c0 .323-.112.64-.343.869-2.716 2.685-7.818 2.604-10.527-.174a1.217 1.217 0 01-.33-.857v-.112z"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.6}
      />
      <AnimatedEllipse cx={7.99971} cy={3.99991} rx={2.8} ry={2.7999} />
    </>
  );
};

export default React.memo(ProfileIcon);
