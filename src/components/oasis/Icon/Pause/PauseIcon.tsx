import Svg, { Path } from 'react-native-svg';

import { colors } from '@foundation';
import React from 'react';
import { Props } from '../types';

const PauseIcon = ({ color = colors.common.white, size = 16 }: Props) => {
  return (
    <Svg fill="none" height={size} viewBox="0 0 20 20" width={size}>
      <Path
        d="M6.623 1h-1.12c-.623 0-1.128.505-1.128 1.128v15.745c0 .623.505 1.127 1.127 1.127h1.12c.623 0 1.128-.504 1.128-1.127V2.128C7.75 1.505 7.245 1 6.623 1zM14.498 1h-1.12c-.623 0-1.128.505-1.128 1.128v15.745c0 .623.505 1.127 1.127 1.127h1.12c.623 0 1.128-.504 1.128-1.127V2.128c0-.623-.505-1.128-1.127-1.128z"
        fill={color}
      />
    </Svg>
  );
};

export default React.memo(PauseIcon);
