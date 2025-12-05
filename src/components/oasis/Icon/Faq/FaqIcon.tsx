import Svg, { Path, Ellipse } from 'react-native-svg';
import { Props } from '../types';
import { View } from 'react-native';
import { colors, dimensions } from '@foundation';
import React from 'react';

const FaqIcon = ({
  color = colors.common.white,
  size = dimensions[4],
}: Props) => {
  return (
    <View style={{ aspectRatio: 1, width: size }}>
      <Svg fill="none" height="100%" viewBox="0 0 16 16" width="100%">
        <Path
          d="M4.60364 4.34786C4.60364 0.206029 12.925 0.206032 11.412 5.72844C10.8935 7.62098 7.62958 7.08427 7.62958 8.46968C7.62958 9.85509 7.62958 10.3984 7.62958 10.3984"
          stroke={color}
          strokeLinecap="round"
          strokeWidth={2.09767}
        />
        <Ellipse
          cx={7.72486}
          cy={14.1719}
          fill={color}
          rx={1.22364}
          ry={1.22364}
        />
      </Svg>
    </View>
  );
};
export default React.memo(FaqIcon);
