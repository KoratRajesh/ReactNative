import Svg, { Path } from 'react-native-svg';
import { Props } from '../types';
import { View } from 'react-native';
import { colors, dimensions } from '@foundation';
import React from 'react';

const ShareUpsideIcon = ({
  color = colors.typography.tDisabled,
  size = dimensions[4],
  strokeWidth = 1.4,
}: Props) => {
  return (
    <View style={{ aspectRatio: 1, width: size }}>
      <Svg fill="none" height="100%" viewBox="0 0 16 16" width="100%">
        <Path
          d="M2.24976 9.37V10.6825C2.24976 11.0306 2.38804 11.3644 2.63418 11.6106C2.88032 11.8567 3.21416 11.995 3.56226 11.995H11.4373C11.7854 11.995 12.1193 11.8567 12.3654 11.6106C12.6115 11.3644 12.7498 11.0306 12.7498 10.6825V9.37"
          stroke={color}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={strokeWidth}
        />
        <Path
          d="M10.1249 3.46364C9.24005 2.17671 8.66258 1.59147 7.49989 0.838623C6.27883 1.66765 5.72163 2.26028 4.87488 3.46364"
          stroke={color}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={strokeWidth}
        />
        <Path
          d="M7.5 0.838623V8.71367"
          stroke={color}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={strokeWidth}
        />
      </Svg>
    </View>
  );
};
export default React.memo(ShareUpsideIcon);
