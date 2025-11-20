import { View } from 'react-native';
import Svg, { Defs, LinearGradient, Path, Stop } from 'react-native-svg';
import { dimensions } from '@foundation';
import type { Props } from '../types';
import React from 'react';

const ComplimentIcon = ({ size = dimensions[4] }: Props) => {
  return (
    <View style={{ aspectRatio: 1 / 1, width: size }}>
      <Svg fill="none" height="100%" viewBox="0 0 20 20" width="100%">
        <Path
          d="M1.80764 6.00022C1.88864 4.44058 2.18562 2.40666 2.94159 0.911816C2.99835 0.799736 3.08196 0.703443 3.18497 0.631524C3.28799 0.559604 3.40719 0.514294 3.53197 0.499631C4.32985 0.411696 5.13217 0.370227 5.93486 0.375436C6.72593 0.375436 7.4234 0.433934 7.96338 0.505031C8.50785 0.577028 8.79314 1.14401 8.57535 1.64799L7.71859 3.63691C8.46915 3.66391 9.05503 3.72421 9.5995 3.8349C9.71416 3.85533 9.82216 3.90327 9.91422 3.9746C10.0063 4.04594 10.0797 4.13854 10.1281 4.24447C10.1765 4.3504 10.1985 4.46649 10.1921 4.58279C10.1858 4.69908 10.1514 4.8121 10.0918 4.91216C9.13783 6.5591 6.88792 9.2716 3.63366 11.625C3.63366 9.86557 3.94235 8.65512 4.48412 6.90019H2.6842C2.56659 6.90201 2.44986 6.87979 2.34114 6.8349C2.23242 6.79002 2.13401 6.7234 2.05194 6.63914C1.96987 6.55488 1.90587 6.45475 1.86387 6.34489C1.82186 6.23502 1.80272 6.11774 1.80764 6.00022Z"
          fill="url(#paint0_linear_5823_2049)"
        />
        <Defs>
          <LinearGradient
            gradientUnits="userSpaceOnUse"
            id="paint0_linear_5823_2049"
            x1={6.00004}
            x2={4.65015}
            y1={0.508929}
            y2={11.4586}
          >
            <Stop stopColor="#0C6267" />
            <Stop offset={1} stopColor="#05252C" />
          </LinearGradient>
        </Defs>
      </Svg>
    </View>
  );
};

export default React.memo(ComplimentIcon);
