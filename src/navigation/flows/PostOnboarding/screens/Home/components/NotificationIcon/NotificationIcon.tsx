import { View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import Animated, {
  interpolate,
  interpolateColor,
  useAnimatedProps,
  useAnimatedStyle,
} from 'react-native-reanimated';
import { colors, dimensions } from '@schmoozedating/oasis/foundation';
import { animatedIconPropAdapter } from '@schmoozedating/oasis/utils';

import { useTabBarIconAnimation } from '../../hooks';

import { TabBarIconProps } from '../types';

const AnimatedPath = Animated.createAnimatedComponent(Path);

const NotificationIcon = ({ isActive }: TabBarIconProps) => {
  const activeAnimation = useTabBarIconAnimation({ isActive });
  const colorProps = useAnimatedProps(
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

  const rotationStyle = useAnimatedStyle(() => {
    const angle = interpolate(activeAnimation.value, [0, 1], [0, 6.74]);

    return {
      transform: [{ rotate: `${angle}deg` }],
    };
  });

  return (
    <View style={{ aspectRatio: 24 / 25, width: dimensions[6] }}>
      <Animated.View style={rotationStyle}>
        <Svg fill="none" height="100%" viewBox="0 0 24 25" width="100%">
          <AnimatedPath
            animatedProps={colorProps}
            d="M11.329 23.578c-3.026 0-2.882-2.667-2.799-4H14.5c0 1.466-.145 4-3.17 4Z"
            stroke="#000"
          />
          <AnimatedPath
            animatedProps={colorProps}
            d="M19.012 20H4.05a2.07 2.07 0 0 1-2.047-2.177c.1-2.318.887-3.273 3.01-4.664.147-5.348 1.53-9.104 6.394-9.104.639 0 1.227.071 1.767.212-1.364-.358-2.564-.298-3.771.026C9.897 3.044 10.063 2 11.407 2c1.344 0 1.344.88 1.767 2.267 2.983.782 4.485 3.725 4.739 8.892 2.074 1.246 2.956 2.639 3.084 4.757.071 1.188-.895 2.084-1.985 2.084Z"
            stroke="#000"
            strokeWidth={1.2}
          />
        </Svg>
      </Animated.View>
    </View>
  );
};

export default NotificationIcon;
