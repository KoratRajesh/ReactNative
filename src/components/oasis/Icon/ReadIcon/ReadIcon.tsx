import { colors } from '@foundation';
import React from 'react';
import Svg, { Path } from 'react-native-svg';

const ReadIcon = () => {
  return (
    <Svg fill="none" height={12} viewBox="0 0 16 12" width={16}>
      <Path
        d="M1.6 6.966l2.8 2.8 6.4-7.6M7.6 8.966l.8.8 6.4-7.6"
        stroke={colors.primary.yaleBlue}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.33333}
      />
    </Svg>
  );
};

export default React.memo(ReadIcon);
