import { View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import Animated, {
  interpolateColor,
  useAnimatedProps,
} from 'react-native-reanimated';

import { useTabBarIconAnimation } from '../../hooks';

import { animatedIconPropAdapter } from '@utils';

import { colors, dimensions } from '@foundation';

import type { TabBarIconProps } from '../types';

const AnimatedPath = Animated.createAnimatedComponent(Path);

const HeartIcon = ({ isActive }: TabBarIconProps) => {
  const activeAnimation = useTabBarIconAnimation({ isActive });

  const shapeProps = useAnimatedProps(
    () => {
      return {
        fill: interpolateColor(
          activeAnimation.value,
          [0, 1],
          [colors.pastelGreen, colors.babyBlue]
        ),
        stroke: interpolateColor(
          activeAnimation.value,
          [0, 1],
          [colors.mossGreen, colors.dodgerBlue]
        ),
      };
    },
    [],
    animatedIconPropAdapter
  );

  return (
    <View style={{ aspectRatio: 24 / 25, width: dimensions[6] }}>
      <Svg fill="none" height="100%" viewBox="0 0 25 25" width="100%">
        <AnimatedPath
          animatedProps={shapeProps}
          d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.501 5.501 0 10-7.78 7.78l1.06 1.06 6.3 6.924a2 2 0 002.96 0l6.3-6.924 1.06-1.06a5.5 5.5 0 000-7.78z"
          fill="#B6DDF7"
          stroke="#1576B8"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.2}
        />
      </Svg>
    </View>
  );
};

export default HeartIcon;
