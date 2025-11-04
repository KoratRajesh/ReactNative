import { ColorValue, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import Animated, { useAnimatedProps } from 'react-native-reanimated';

import Show from '../../../Show';

import { useAnimatedIconColor } from '@providers';

import { animatedIconPropAdapter } from '@utils';

import { colors, dimensions } from '@foundation';

import type { Props } from '../types';
import React from 'react';

const AnimatedPath = Animated.createAnimatedComponent(Path);

const ActiveCompliment = ({ color, size = dimensions[4] }: Props) => {
  return (
    <View style={{ aspectRatio: 16 / 16, width: size }}>
      <Svg fill="none" height="100%" viewBox="0 0 21 20" width="100%">
        <Show fallback={<AnimatedIconPath />} when={!!color}>
          <IconPath color={color} />
        </Show>
      </Svg>
    </View>
  );
};

const IconPath = ({
  color = colors.typography.vampireBlack,
}: {
  color?: ColorValue;
}) => {
  return (
    <Path
      clipRule="evenodd"
      d="M3.83791 9.81956C3.88984 9.80727 3.94401 9.80077 3.9997 9.80077H8.99969C9.3863 9.80077 9.6997 10.1142 9.6997 10.5008C9.6997 10.8874 9.3863 11.2008 8.99969 11.2008H3.9997C3.93956 11.2008 3.88119 11.1932 3.82549 11.1789L0.622705 18.0293C0.0773102 19.1959 1.29506 20.403 2.45677 19.8474L20.1025 11.4081C20.8746 11.0388 20.8842 9.94303 20.1187 9.56025L2.43119 0.716513C1.27895 0.140396 0.0400127 1.32703 0.565925 2.50303L3.83791 9.81956Z"
      fill={color}
      fillRule="evenodd"
    />
  );
};

const AnimatedIconPath = () => {
  const animatedColor = useAnimatedIconColor();
  const animatedProps = useAnimatedProps(
    () => ({ fill: animatedColor.value }),
    [],
    animatedIconPropAdapter
  );

  return (
    <AnimatedPath
      animatedProps={animatedProps}
      clipRule="evenodd"
      d="M3.83791 9.81956C3.88984 9.80727 3.94401 9.80077 3.9997 9.80077H8.99969C9.3863 9.80077 9.6997 10.1142 9.6997 10.5008C9.6997 10.8874 9.3863 11.2008 8.99969 11.2008H3.9997C3.93956 11.2008 3.88119 11.1932 3.82549 11.1789L0.622705 18.0293C0.0773102 19.1959 1.29506 20.403 2.45677 19.8474L20.1025 11.4081C20.8746 11.0388 20.8842 9.94303 20.1187 9.56025L2.43119 0.716513C1.27895 0.140396 0.0400127 1.32703 0.565925 2.50303L3.83791 9.81956Z"
      fill={colors.typography.tDisabled}
      fillRule="evenodd"
    />
  );
};

export default React.memo(ActiveCompliment);
/**
 * <Path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M3.838 9.82A.702.702 0 014 9.8h5a.7.7 0 010 1.4H4a.7.7 0 01-.175-.021l-3.202 6.85c-.546 1.167.672 2.374 1.834 1.818l17.646-8.439c.772-.37.781-1.465.016-1.848L2.43.717C1.28.14.04 1.327.566 2.503L3.838 9.82z"
        fill={colors.typography.tDisabled}
      />
 */
