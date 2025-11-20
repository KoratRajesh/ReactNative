import Svg, { Path } from 'react-native-svg';

import { ColorValue } from 'react-native';
import { colors } from '@foundation';
import React from 'react';

const RefreshIcon = ({
  color = colors.common.white,
  size = 16,
}: {
  color?: ColorValue;
  size?: number;
}) => {
  return (
    <Svg fill="none" height={size} viewBox="0 0 16 17" width={size}>
      <Path
        d="M4.952 2.68C3.114 3.73 1.904 5.747 1.904 8.015A6.095 6.095 0 008 14.11m3.047-.761c1.742-1.073 3.048-3.138 3.048-5.334A6.095 6.095 0 008 1.92"
        stroke={color}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.6}
      />
      <Path
        d="M4.952 5.728V2.681H1.904M11.047 10.3v3.047h3.047"
        stroke={color}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.6}
      />
    </Svg>
  );
};

export default React.memo(RefreshIcon);
