import { Path } from 'react-native-svg';
import Svg from 'react-native-svg';
import { colors } from '@foundation';
import { Props } from '../types';
import React from 'react';

const InstaShareIcon = ({
  color = colors.typography.blueDisabled_2,
  strokeWidth = 1.6,
  size = 16,
}: Props) => {
  return (
    <Svg fill="none" height={size} viewBox="0 0 16 16" width={size}>
      <Path
        d="M6.20107 7.88679L1.70301 3.85404C1.45311 3.63 1.6085 3.21575 1.9441 3.21134L14.3393 3.04824C14.6278 3.04445 14.8085 3.35876 14.66 3.60619L8.29882 14.2082C8.1265 14.4954 7.69138 14.4223 7.62238 14.0945L6.38113 8.19859C6.35577 8.07816 6.2927 7.96894 6.20107 7.88679Z"
        stroke={color}
        strokeWidth={strokeWidth}
      />
      <Path
        d="M14.8424 4.10363C15.2266 3.88536 15.3611 3.39701 15.1428 3.01286C14.9245 2.6287 14.4362 2.49422 14.052 2.71248L14.8424 4.10363ZM6.7371 8.70878L14.8424 4.10363L14.052 2.71248L5.9467 7.31764L6.7371 8.70878Z"
        fill={color}
      />
    </Svg>
  );
};

export default React.memo(InstaShareIcon);
