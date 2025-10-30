import { View } from 'react-native';
import Svg, { Ellipse, Path } from 'react-native-svg';
import Animated from 'react-native-reanimated';

import Show from '../../Show';

import { colors, dimensions } from '@foundation';

import type { Props } from '../types';
import React from 'react';

const AnimatedPath = Animated.createAnimatedComponent(Path);

const SearchIcon = ({
  color = colors.primary.yaleBlue,
  size = dimensions[4],
}: Props) => {
  return (
    <View style={{ aspectRatio: 16 / 16, width: size }}>
      <Svg fill="none" height="100%" viewBox="0 0 16 16" width="100%">
        <Show fallback={<AnimatedIconPath />} when={!!color}>
          <IconPath color={color} />
        </Show>
        <Ellipse
          cx={8.03145}
          cy={8.03047}
          rx={2.45625}
          ry={2.45625}
          stroke={color}
          strokeWidth={1.4}
        />
      </Svg>
    </View>
  );
};

const IconPath = ({ color, strokeWidth = 1.6 }: Props) => {
  return (
    <Path
      d="M6.094 1.476l-.498 1.27a.938.938 0 01-1.047.578l-1.19-.226a.75.75 0 00-.784.353L1.274 5.635a.75.75 0 00.07.867l.854 1.011c.285.339.295.83.023 1.18l-.759.976a.75.75 0 00-.061.828L2.583 12.6a.75.75 0 00.785.37l1.263-.223a.937.937 0 01.997.495l.725 1.414a.75.75 0 00.668.408h2.308a.75.75 0 00.7-.481l.473-1.23a.938.938 0 011.045-.586l1.104.203a.75.75 0 00.774-.345l1.297-2.11a.75.75 0 00-.056-.864l-.786-.971a.938.938 0 01-.005-1.174l.802-1.006a.75.75 0 00.057-.85l-1.307-2.195a.75.75 0 00-.79-.352l-1.129.223a.938.938 0 01-1.034-.53l-.618-1.356A.75.75 0 009.174 1H6.793a.75.75 0 00-.699.476z"
      stroke={color}
      strokeWidth={strokeWidth}
    />
  );
};

const AnimatedIconPath = () => {
  return (
    <AnimatedPath
      d="M6.094 1.476l-.498 1.27a.938.938 0 01-1.047.578l-1.19-.226a.75.75 0 00-.784.353L1.274 5.635a.75.75 0 00.07.867l.854 1.011c.285.339.295.83.023 1.18l-.759.976a.75.75 0 00-.061.828L2.583 12.6a.75.75 0 00.785.37l1.263-.223a.937.937 0 01.997.495l.725 1.414a.75.75 0 00.668.408h2.308a.75.75 0 00.7-.481l.473-1.23a.938.938 0 011.045-.586l1.104.203a.75.75 0 00.774-.345l1.297-2.11a.75.75 0 00-.056-.864l-.786-.971a.938.938 0 01-.005-1.174l.802-1.006a.75.75 0 00.057-.85l-1.307-2.195a.75.75 0 00-.79-.352l-1.129.223a.938.938 0 01-1.034-.53l-.618-1.356A.75.75 0 009.174 1H6.793a.75.75 0 00-.699.476z"
      stroke={colors.primary.yaleBlue}
      strokeWidth={1.6}
    />
  );
};

export default React.memo(SearchIcon);
