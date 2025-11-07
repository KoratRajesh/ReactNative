import Svg, { Circle, Path } from 'react-native-svg';
import { Props } from '../types';
import { colors } from '@foundation';
import React from 'react';

const ListIcon = ({ color = colors.primary.yaleBlue }: Props) => (
  <Svg fill="none" height={20} viewBox="0 0 20 20" width={20}>
    <Circle
      cx={1}
      cy={1}
      fill={color}
      r={1}
      transform="matrix(1 0 0 -1 3.125 6)"
    />
    <Path
      d="M7.125 5H16.875"
      stroke={color}
      strokeLinecap="round"
      strokeWidth={1.6}
    />
    <Circle
      cx={1}
      cy={1}
      fill={color}
      r={1}
      transform="matrix(1 0 0 -1 3.125 11)"
    />
    <Path
      d="M7.125 10H16.875"
      stroke={color}
      strokeLinecap="round"
      strokeWidth={1.6}
    />
    <Circle
      cx={1}
      cy={1}
      fill={color}
      r={1}
      transform="matrix(1 0 0 -1 3.125 16)"
    />
    <Path
      d="M7.125 15H13.375"
      stroke={color}
      strokeLinecap="round"
      strokeWidth={1.6}
    />
  </Svg>
);
export default React.memo(ListIcon);
