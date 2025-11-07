import Svg, { Path } from 'react-native-svg';

import { ColorValue } from 'react-native';
import { colors } from '@foundation';
import React from 'react';

const ReloadIcon = ({
  color = colors.common.white,
  size = 16,
}: {
  color?: ColorValue;
  size?: number;
}) => {
  return (
    <Svg fill="none" height={size} viewBox="0 0 12 12" width={size}>
      <Path
        d="M9.7875 3.59985C8.96649 2.5071 7.65954 1.80029 6.1875 1.80029C3.70222 1.80029 1.6875 3.81501 1.6875 6.30029C1.6875 8.78557 3.70222 10.8003 6.1875 10.8003C8.03279 10.8003 9.61866 9.68961 10.3131 8.10029"
        stroke={color}
        strokeLinecap="round"
        strokeWidth={1.2}
      />
      <Path
        d="M9.4877 0.900391L9.7877 3.60039L7.3877 3.90039"
        stroke={color}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.2}
      />
    </Svg>
  );
};

export default React.memo(ReloadIcon);
