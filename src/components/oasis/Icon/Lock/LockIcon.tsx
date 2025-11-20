import Svg, { Path } from 'react-native-svg';
import { Props } from '../types';
import { colors } from '@foundation';
import React from 'react';

const LockIcon = ({
  strokeWidth = 1.6,
  size = 20,
  color = colors.background.white,
}: Props) => (
  <Svg fill="none" height={size} viewBox="0 0 20 20" width={size}>
    <Path
      d="M15.185 7.999H4.815c-.819 0-1.482.868-1.482 1.94v6.787c0 1.071.663 1.94 1.481 1.94h10.37c.82 0 1.482-.869 1.482-1.94V9.938c0-1.07-.663-1.939-1.481-1.939z"
      stroke={color}
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={strokeWidth}
    />
    <Path
      d="M6 8V5.037c0-.983.421-1.925 1.172-2.62A4.168 4.168 0 0110 1.334c1.06 0 2.078.39 2.828 1.085.75.694 1.172 1.636 1.172 2.619V8"
      stroke={color}
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={strokeWidth}
    />
  </Svg>
);
export default React.memo(LockIcon);
