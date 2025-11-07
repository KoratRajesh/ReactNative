import Svg, { Circle } from 'react-native-svg';

import { ColorValue } from 'react-native';
import { colors } from '@foundation';
import React from 'react';

const RearrangeIcon = ({
  color = colors.common.white,
  size = 16,
}: {
  color?: ColorValue;
  size?: number;
}) => {
  return (
    <Svg fill="none" height={size} viewBox="0 0 16 17" width={size}>
      <Circle cx={5.85002} cy={2.79991} fill={color} r={1.40001} />
      <Circle cx={5.85002} cy={8.0001} fill={color} r={1.40001} />
      <Circle cx={5.85002} cy={13.1998} fill={color} r={1.40001} />
      <Circle cx={11.65} cy={2.79991} fill={color} r={1.40001} />
      <Circle cx={11.65} cy={8.0001} fill={color} r={1.40001} />
      <Circle cx={11.65} cy={13.1998} fill={color} r={1.40001} />
    </Svg>
  );
};

export default React.memo(RearrangeIcon);
