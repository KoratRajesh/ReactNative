import { View } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';

import { colors, dimensions } from '@foundation';

import type { Props } from '../types';
import React from 'react';

const UnpinIcon = ({
  color = colors.primary.yaleBlue,
  size = dimensions[5],
}: Props) => {
  return (
    <View style={{ aspectRatio: 1, width: size }}>
      <Svg fill="none" height="100%" viewBox="0 0 20 20" width="100%">
        <Path
          d="M4.5 2.5L2.26981 3.43368C1.50699 3.75305 1.1194 4.60653 1.38092 5.39107L4.10963 13.577C4.277 14.0791 4.83055 14.3389 5.32371 14.1468V14.1468"
          stroke={color}
          strokeWidth={1.2}
        />
        <Rect
          height={12.8927}
          rx={2.5963}
          stroke={color}
          strokeWidth={1.4}
          width={10.5942}
          x={3.85225}
          y={1.55366}
        />
        <Path
          d="M11.7351 6.8507L11.7387 8.5746L10.0148 8.57815"
          stroke={color}
          strokeLinecap="round"
        />
        <Path
          d="M6.00156 8.07673C5.8852 8.38701 6.04241 8.73285 6.35268 8.84921C6.66295 8.96556 7.0088 8.80836 7.12515 8.49808L6.00156 8.07673ZM6.56335 8.28741L7.12515 8.49808C7.47041 7.57739 8.10577 7.24537 8.76701 7.27079C9.47748 7.29811 10.3251 7.74787 10.9595 8.63611L11.4478 8.28737L11.936 7.93862C11.1339 6.81565 9.97021 6.11617 8.81312 6.07168C7.6068 6.02529 6.51825 6.6989 6.00156 8.07673L6.56335 8.28741Z"
          fill={color}
        />
      </Svg>
    </View>
  );
};

export default React.memo(UnpinIcon);
