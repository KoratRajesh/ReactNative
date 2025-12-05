import Svg, { Path } from 'react-native-svg';
import { colors, dimensions } from '@foundation';

import { Props } from '../types';
import React from 'react';
import { View } from 'react-native';

const StarIcon = ({
  color = colors.primary.yaleBlue,
  size = dimensions[4],
  fillColor = colors.common.white,
}: Props) => {
  return (
    <View style={{ aspectRatio: 1, height: size }}>
      <Svg fill="none" height={'100%'} viewBox="0 0 16 16" width={'100%'}>
        <Path
          d="M8.476 2.294l1.544 3.104a.53.53 0 00.398.291l3.457.5c.14.019.267.092.352.204a.517.517 0 01-.056.687l-2.504 2.426a.506.506 0 00-.15.464l.603 3.419a.524.524 0 01-.435.594.574.574 0 01-.344-.053l-3.083-1.612a.52.52 0 00-.494 0l-3.101 1.623a.54.54 0 01-.718-.22.529.529 0 01-.054-.332l.603-3.42a.524.524 0 00-.15-.463L1.82 7.08a.524.524 0 010-.743.607.607 0 01.302-.148l3.457-.5a.542.542 0 00.398-.291l1.544-3.104a.532.532 0 01.712-.238.545.545 0 01.242.238z"
          fill={fillColor}
          stroke={color}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.6}
        />
      </Svg>
    </View>
  );
};

export default React.memo(StarIcon);
