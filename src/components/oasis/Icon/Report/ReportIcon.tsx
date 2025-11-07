import { View } from 'react-native';
import Svg, { ClipPath, Defs, Ellipse, G, Path } from 'react-native-svg';
import Animated, { useAnimatedProps } from 'react-native-reanimated';

import Show from '../../Show';

import { useAnimatedIconColor } from '@providers';

import { animatedIconPropAdapter } from '@utils';

import { colors, dimensions } from '@foundation';

import type { IconPathProps, Props } from './types';
import React from 'react';

const AnimatedPath = Animated.createAnimatedComponent(Path);

const ReportIcon = ({ color, size = dimensions[4], fillColor }: Props) => {
  return (
    <View style={{ aspectRatio: 1 / 1, width: size }}>
      <Svg fill="none" height="100%" viewBox="0 0 16 16" width="100%">
        <G clipPath="url(#a)">
          <Show fallback={<AnimatedIconPath />} when={!!color}>
            <IconPath color={color} fillColor={fillColor} />
          </Show>
        </G>
        <Defs>
          <ClipPath id="a">
            <Path d="M0 0H24V24H0z" />
          </ClipPath>
        </Defs>
      </Svg>
    </View>
  );
};

const IconPath = ({
  color = colors.typography.vampireBlack,
}: IconPathProps) => {
  return (
    <>
      <Path
        d="M7.283 2.08c-2.53 4.015-4.091 6.87-6.14 11.055a.95.95 0 00.855 1.365h12.165a.95.95 0 00.848-1.382C12.837 8.86 11.282 6.032 8.888 2.093a.943.943 0 00-1.605-.014z"
        stroke={color}
        strokeWidth={1.6}
      />
      <Path
        d="M8.18 9.3V6.1"
        stroke={color}
        strokeLinecap="round"
        strokeWidth={1.4}
      />
      <Ellipse cx={8.18027} cy={11.5997} fill={color} rx={0.9} ry={0.9} />
    </>
  );
};

const AnimatedIconPath = ({ fillColor = colors.common.transparent }) => {
  const animatedColor = useAnimatedIconColor();
  const animatedProps = useAnimatedProps(
    () => ({ stroke: animatedColor.value }),
    [],
    animatedIconPropAdapter
  );

  return (
    <AnimatedPath
      animatedProps={animatedProps}
      d="M19.457 20.136a.885.885 0 01-1.491.58l-4.867-4.6a1.6 1.6 0 00-2.198 0l-4.866 4.6a.885.885 0 01-1.491-.58 116.48 116.48 0 01-.076-15.2C4.566 3.277 5.958 2 7.622 2h8.757c1.664 0 3.055 1.275 3.154 2.937.3 5.062.285 10.138-.076 15.2z"
      fill={fillColor}
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={1.6}
    />
  );
};

export default React.memo(ReportIcon);
