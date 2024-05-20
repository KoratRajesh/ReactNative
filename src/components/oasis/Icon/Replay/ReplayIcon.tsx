import { View } from 'react-native';
import { ClipPath, Defs, G, Path, Svg } from 'react-native-svg';
import { colors, dimensions } from '@foundation';
import { useAnimatedIconColor } from '@providers';
import Animated, { useAnimatedProps } from 'react-native-reanimated';
import { animatedIconPropAdapter } from '@utils';
import Show from '../../Show';

import type { AnimatedIconPathProps, IconPathProps, Props } from './types';

const AnimatedPath = Animated.createAnimatedComponent(Path);

const BookmarkIcon = ({
  color,
  size = dimensions[4],
  fillColor,
  strokeWidth = 1.6,
}: Props) => {
  return (
    <View style={{ aspectRatio: 1 / 1, width: size }}>
      <Svg fill="none" height="100%" viewBox="0 0 20 20" width="100%">
        <G clipPath="url(#a)">
          <Show fallback={<AnimatedIconPath />} when={!!color}>
            <IconPath
              color={color}
              fillColor={fillColor}
              strokeWidth={strokeWidth}
            />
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
  color = colors._newColors.typography.vampireBlack,
  fillColor = colors._newColors.common.transparent,
  strokeWidth,
}: IconPathProps) => {
  return (
    <>
      <Path
        d="M17.615 10.397a7.729 7.729 0 11-1.684-4.816"
        fill={fillColor}
        stroke={color}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={strokeWidth}
      />
      <Path
        d="M15.941 1.926c.181 1.625.437 3.891.437 3.891l-3.4.426"
        stroke="#fff"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.6}
      />
      <Path
        d="M7.688 12.778c0 .479.523.775.934.528l3.936-2.362a.616.616 0 000-1.056L8.622 7.526a.616.616 0 00-.934.528v4.724z"
        fill="#fff"
      />
    </>
  );
};

const AnimatedIconPath = ({
  fillColor = colors._newColors.common.transparent,
  strokeWidth,
}: AnimatedIconPathProps) => {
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
        d="M17.615 10.397a7.729 7.729 0 11-1.684-4.816"
        fill={fillColor}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={strokeWidth}
      />
      <AnimatedPath
        animatedProps={animatedProps}
        d="M15.941 1.926c.181 1.625.437 3.891.437 3.891l-3.4.426"
        fill={colors._newColors.common.white}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={strokeWidth}
      />
      <AnimatedPath
        animatedProps={animatedProps}
        d="M7.688 12.778c0 .479.523.775.934.528l3.936-2.362a.616.616 0 000-1.056L8.622 7.526a.616.616 0 00-.934.528v4.724z"
        fill={colors._newColors.common.white}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={strokeWidth}
      />
    </>
  );
};

export default BookmarkIcon;
