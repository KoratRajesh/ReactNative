import { Props } from '../types';
import { colors, dimensions } from '@foundation';
import Svg, { Path } from 'react-native-svg';
import React from 'react';

const ReplyFillIcon = ({
  color = colors.typography.vampireBlack,
  size = dimensions[4],
}: Props) => (
  <Svg fill="none" height={size} viewBox="0 0 9 8" width={size}>
    <Path
      d="M3.5 2.5625V0.346133C3.5 0.206499 3.32596 0.142615 3.23562 0.249086L0.0836205 3.96395C0.035563 4.02058 0.0361969 4.10387 0.0851106 4.15977L3.23711 7.76206C3.32832 7.86629 3.5 7.80179 3.5 7.66328V5.5125C5.72281 5.5125 7.35271 6.14493 8.56543 7.51523C8.67255 7.63626 8.88152 7.53852 8.83826 7.38278C8.21102 5.12486 6.6821 3.01708 3.5 2.5625Z"
      fill={color}
    />
  </Svg>
);
export default React.memo(ReplyFillIcon);
