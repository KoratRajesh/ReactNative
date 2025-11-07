import Animated, { useAnimatedProps } from 'react-native-reanimated';
import type { AnimatedPathProps, PathProps, Props } from './types';
import Svg, { Defs, LinearGradient, Path, Stop } from 'react-native-svg';
import { colors, dimensions } from '@foundation';

import Show from '../../Show';
import { View } from 'react-native';
import { animatedIconPropAdapter } from '@utils';
import { useAnimatedIconColor } from '@providers';
import React from 'react';

const AnimatedPath = Animated.createAnimatedComponent(Path);

const HeartIcon = ({
  color,
  isFilled,
  size = dimensions[4],
  fillColor,
  gradientColors,
  strokeWidth,
}: Props) => {
  const fColor = fillColor
    ? fillColor
    : isFilled
    ? colors.semantics.cinnamonRed
    : colors.common.white;

  return (
    <View style={{ aspectRatio: 20 / 20, width: size }}>
      <Svg fill="none" height="100%" viewBox="0 0 20 20" width="100%">
        <Defs>
          {gradientColors ? (
            <LinearGradient id="heartGradient" x1="0" x2="1" y1="0" y2="1">
              {gradientColors.map((stopColor, index) => (
                <Stop
                  key={stopColor}
                  offset={index / (gradientColors.length - 1)}
                  stopColor={stopColor}
                />
              ))}
            </LinearGradient>
          ) : null}
        </Defs>
        <Show fallback={<AnimatedIconPath fillColor={fColor} />} when={!!color}>
          <IconPath
            color={color}
            fillColor={gradientColors ? 'url(#heartGradient)' : fColor}
            strokeWidth={strokeWidth}
          />
        </Show>
      </Svg>
    </View>
  );
};

const IconPath = ({
  color = colors.typography.vampireBlack,
  fillColor,
  strokeWidth = 1.2,
}: PathProps) => {
  return (
    <Path
      d="M17.367 3.842a4.583 4.583 0 0 0-6.484 0L10 4.726l-.883-.884a4.584 4.584 0 0 0-6.484 6.484l.884.883 5.599 5.6a1.25 1.25 0 0 0 1.768 0l5.6-5.6.883-.883a4.584 4.584 0 0 0 0-6.484Z"
      fill={fillColor}
      stroke={color}
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={strokeWidth}
    />
  );
};

const AnimatedIconPath = ({ fillColor }: AnimatedPathProps) => {
  const animatedColor = useAnimatedIconColor();
  const animatedProps = useAnimatedProps(
    () => ({ stroke: animatedColor.value }),
    [],
    animatedIconPropAdapter
  );

  return (
    <AnimatedPath
      animatedProps={animatedProps}
      d="M17.367 3.842a4.583 4.583 0 0 0-6.484 0L10 4.726l-.883-.884a4.584 4.584 0 0 0-6.484 6.484l.884.883 5.599 5.6a1.25 1.25 0 0 0 1.768 0l5.6-5.6.883-.883a4.584 4.584 0 0 0 0-6.484Z"
      fill={fillColor}
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={1.2}
    />
  );
};

export default React.memo(HeartIcon);
