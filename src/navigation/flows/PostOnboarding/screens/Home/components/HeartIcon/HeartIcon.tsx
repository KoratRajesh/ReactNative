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
          [colors.oliveGreen, colors.periwinklePurple]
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
          d="M21.34 4.612a5.5 5.5 0 0 0-7.78 0l-1.06 1.06-1.06-1.06a5.501 5.501 0 1 0-7.78 7.78l1.06 1.06 6.3 6.924a2 2 0 0 0 2.96 0l6.3-6.924 1.06-1.06a5.5 5.5 0 0 0 0-7.78Z"
          stroke="#000"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.2}
        />
      </Svg>
    </View>
  );
};

export default HeartIcon;
