import { View } from 'react-native';
import Svg, { Path, Defs, LinearGradient, Stop } from 'react-native-svg';

import { colors, dimensions } from '@foundation';

import type { Props } from '../types';
import React from 'react';

const NotificationIcon = ({ size = dimensions[4] }: Props) => {
  return (
    <View style={{ aspectRatio: 1 / 1, width: size }}>
      <Svg fill="none" height="100%" viewBox="0 0 20 20" width="100%">
        <IconPath />
        <Defs>
          <LinearGradient
            gradientUnits="userSpaceOnUse"
            id="paint0_linear_4133_18776"
            x1={3.95194}
            x2={15.0398}
            y1={10.502}
            y2={9.998}
          >
            <Stop stopColor={colors.others.blueL3} />
            <Stop offset={1} stopColor="#fff" />
          </LinearGradient>
        </Defs>
      </Svg>
    </View>
  );
};

const IconPath = () => {
  return (
    <>
      <Path
        d="M9.497 18.68c-2.27 0-2.161-2-2.099-3h4.476c0 1.1-.108 3-2.377 3z"
        fill="#C9E7FA"
        stroke={colors.primary.yaleBlue}
        strokeWidth={1.2}
      />
      <Path
        d="M15.258 15.998H4.036c-.843 0-1.575-.742-1.535-1.701.075-1.813.665-2.559 2.257-3.646.11-4.18 1.148-7.116 4.796-7.116.477 0 .917.055 1.321.165-1.021-.28-1.92-.232-2.824.02C8.42 2.746 8.492 1.5 9.5 1.5s1.062 1.118 1.38 2.202c2.236.61 3.363 2.911 3.553 6.95 1.556.974 2.217 2.063 2.313 3.718.054.929-.671 1.63-1.488 1.63z"
        fill="url(#paint0_linear_4133_18776)"
        stroke={colors.primary.yaleBlue}
        strokeWidth={1.2}
      />
    </>
  );
};

export default React.memo(NotificationIcon);
