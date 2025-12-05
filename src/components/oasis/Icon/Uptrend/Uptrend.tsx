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
import React from 'react';

const AnimatedPath = Animated.createAnimatedComponent(Path);

const ProfileIcon = ({
  color,
  size = dimensions[4],
  strokeWidth = 1.2,
}: Props) => {
  return (
    <View style={{ aspectRatio: 1 / 1, width: size }}>
      <Svg fill="none" height="100%" viewBox="0 0 25 25" width="100%">
        <Show fallback={<AnimatedIconPath />} when={!!color}>
          <IconPath color={color} strokeWidth={strokeWidth} />
        </Show>
      </Svg>
    </View>
  );
};

const IconPath = ({
  color = colors.primary.yaleBlue,
  strokeWidth,
}: {
  color?: ColorValue;
  strokeWidth;
}) => {
  return (
    <Path
      d="M4.40039 20.8847L7.77113 13.5317C7.8826 13.2885 8.1929 13.2149 8.40177 13.382L12.4476 16.6191C12.6643 16.7925 12.9871 16.7058 13.0877 16.4471L17.4533 5.22125M12.0741 7.17855L17.3827 4.14097C17.5939 4.02015 17.8631 4.10806 17.9623 4.33017L20.4004 9.78913"
      stroke={color}
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={strokeWidth}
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
      d="M4.40039 20.8847L7.77113 13.5317C7.8826 13.2885 8.1929 13.2149 8.40177 13.382L12.4476 16.6191C12.6643 16.7925 12.9871 16.7058 13.0877 16.4471L17.4533 5.22125M12.0741 7.17855L17.3827 4.14097C17.5939 4.02015 17.8631 4.10806 17.9623 4.33017L20.4004 9.78913"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={1.2}
    />
  );
};

export default React.memo(ProfileIcon);
