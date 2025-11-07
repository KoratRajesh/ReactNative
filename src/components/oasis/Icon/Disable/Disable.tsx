import { Props } from '../types';
import { colors } from '@foundation';
import React from 'react';
import Svg, { Circle, Line } from 'react-native-svg';

const Disable = ({ color = colors.primary.blueShadesBlue_4 }: Props) => (
  <Svg fill="none" height={16} viewBox="0 0 16 16" width={16}>
    <Circle cx={8} cy={8} r={6.7} stroke={color} strokeWidth={1.6} />
    <Line
      stroke={color}
      strokeLinecap="round"
      strokeWidth={1.4}
      transform="matrix(0.707107 -0.707107 -0.707107 -0.707107 3 12)"
      x1={0.7}
      x2={12.0279}
      y1={-0.7}
      y2={-0.7}
    />
  </Svg>
);
export default React.memo(Disable);
