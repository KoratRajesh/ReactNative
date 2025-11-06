/**
 
 */

import Svg, { Defs, LinearGradient, Path, Stop } from 'react-native-svg';
import { Props } from '../types';
import { dimensions } from '@foundation';
import { View } from 'react-native';
import React from 'react';

const FlashIcon = ({ size = dimensions[4] }: Props) => {
  return (
    <View style={{ aspectRatio: 1, width: size }}>
      <Svg fill="none" height={16} viewBox="0 0 16 16" width={16}>
        <Path
          d="M3.859 8.01c.094-1.803.437-4.153 1.31-5.88a.88.88 0 01.682-.477c.922-.101 1.85-.15 2.777-.143.914 0 1.72.067 2.344.15.63.083.959.738.707 1.32l-.99 2.299c.868.03 1.545.1 2.174.229a.832.832 0 01.569 1.244c-1.103 1.903-3.703 5.038-7.463 7.757 0-2.033.357-3.431.983-5.46h-2.08a.998.998 0 01-1.013-1.04z"
          fill="url(#paint0_linear_1949_19522)"
        />
        <Path
          d="M3.859 8.01c.094-1.803.437-4.153 1.31-5.88a.88.88 0 01.682-.477c.922-.101 1.85-.15 2.777-.143.914 0 1.72.067 2.344.15.63.083.959.738.707 1.32l-.99 2.299c.868.03 1.545.1 2.174.229a.832.832 0 01.569 1.244c-1.103 1.903-3.703 5.038-7.463 7.757 0-2.033.357-3.431.983-5.46h-2.08a.998.998 0 01-1.013-1.04z"
          fill="url(#paint1_linear_1949_19522)"
        />
        <Path
          d="M3.859 8.01c.094-1.803.437-4.153 1.31-5.88a.88.88 0 01.682-.477c.922-.101 1.85-.15 2.777-.143.914 0 1.72.067 2.344.15.63.083.959.738.707 1.32l-.99 2.299c.868.03 1.545.1 2.174.229a.832.832 0 01.569 1.244c-1.103 1.903-3.703 5.038-7.463 7.757 0-2.033.357-3.431.983-5.46h-2.08a.998.998 0 01-1.013-1.04z"
          stroke="#1576BA"
          strokeWidth={1.2}
        />
        <Defs>
          <LinearGradient
            gradientUnits="userSpaceOnUse"
            id="paint0_linear_1949_19522"
            x1={3.79746}
            x2={15.6453}
            y1={4.75939}
            y2={11.4373}
          >
            <Stop stopColor="#B2AEAE" />
            <Stop offset={1} stopColor="#858981" />
          </LinearGradient>
          <LinearGradient
            gradientUnits="userSpaceOnUse"
            id="paint1_linear_1949_19522"
            x1={8.97794}
            x2={3.13831}
            y1={1.52126}
            y2={11.8174}
          >
            <Stop stopColor="#BAEAFD" />
            <Stop offset={0.415238} stopColor="#E6F7FE" />
            <Stop offset={1} stopColor="#fff" />
          </LinearGradient>
        </Defs>
      </Svg>
    </View>
  );
};

export default React.memo(FlashIcon);
