import { Props } from '../types';
import { colors } from '@foundation';
import Svg, { Defs, G, Path } from 'react-native-svg';
import React from 'react';

const PremiumIcon = ({
  color = colors.common.white,
  size = 20,
  strokeWidth = 1.5,
}: Props) => (
  <Svg fill="none" height={size} viewBox="0 0 24 24" width={size}>
    <G filter="url(#filter0_d_473_9174)">
      <Path
        d="M5.56406 8.10439L6.60434 15.2609H17.4377L18.4381 8.10617C18.461 7.94253 18.2749 7.83273 18.1427 7.93192L14.8493 10.4041L12.1843 6.40115C12.1108 6.29075 11.9486 6.29075 11.8751 6.40115L9.21005 10.4041L5.85818 7.92829C5.72545 7.83024 5.54032 7.94108 5.56406 8.10439Z"
        stroke={color}
        strokeWidth={strokeWidth}
      />
      <Path
        d="M7.17188 18.2612H16.829"
        stroke={color}
        strokeLinecap="round"
        strokeWidth={strokeWidth}
      />
    </G>
    <Defs />
  </Svg>
);
export default React.memo(PremiumIcon);
