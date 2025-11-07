import { Props } from '../types';
import { colors } from '@foundation';
import Svg, { Path } from 'react-native-svg';
import React from 'react';

const RightIcon = ({ color = colors.primary.blueShadesBlue_4 }: Props) => (
  <Svg fill="none" height={16} viewBox="0 0 16 16" width={16}>
    <Path
      d="M13.6847 2.90344C10.9999 6.5 9.49988 8.5 6.66737 12.2245C4.99988 11 3.9949 10.2239 2.43053 9.03478"
      stroke={color}
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={1.71176}
    />
  </Svg>
);
export default React.memo(RightIcon);
