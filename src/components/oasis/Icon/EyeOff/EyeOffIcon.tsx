import Svg, { Path, Line } from 'react-native-svg';
import { Props } from '../types';
import { dimensions } from '@foundation';
import { View } from 'react-native';
import React from 'react';

const EyeOffIcon = ({ color, size = dimensions[8] }: Props) => {
  return (
    <View style={{ aspectRatio: 1, width: size }}>
      <Svg fill="none" height="100%" viewBox="0 0 24 24" width="100%">
        <Path
          d="M17.94 17.94A10.07 10.07 0 0112 19c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24"
          stroke={color}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
        />
        <Line
          stroke={color}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          x1={1}
          x2={23}
          y1={1}
          y2={23}
        />
      </Svg>
    </View>
  );
};

export default React.memo(EyeOffIcon);
