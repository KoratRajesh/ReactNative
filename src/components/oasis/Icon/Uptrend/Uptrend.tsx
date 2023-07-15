/**
 *
 */
import { ColorValue, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import Animated, { useAnimatedProps } from 'react-native-reanimated';

import Show from '../../Show';

import { useAnimatedIconColor } from '@providers';

import { animatedIconPropAdapter } from '@utils';

import { colors, dimensions } from '@foundation';

import type { Props } from '../types';

const AnimatedPath = Animated.createAnimatedComponent(Path);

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

const IconPath = ({ color = colors.steelBlue }: { color?: ColorValue }) => {
  return (
    <Path
      d="M2 10.242l1.685-3.676a.206.206 0 01.316-.075l2.023 1.618c.108.087.27.044.32-.086l2.182-5.612m-2.69.978L8.492 1.87a.206.206 0 01.29.095L10 4.695"
      stroke={color}
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={1.2}
    />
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
    <AnimatedPath
      animatedProps={animatedProps}
      d="M2 10.242l1.685-3.676a.206.206 0 01.316-.075l2.023 1.618c.108.087.27.044.32-.086l2.182-5.612m-2.69.978L8.492 1.87a.206.206 0 01.29.095L10 4.695"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={1.2}
    />
  );
};

export default ProfileIcon;
