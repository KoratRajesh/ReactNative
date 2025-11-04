import { colors, dimensions } from '@foundation';
import { View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { Props } from '../types';
import React from 'react';

const MinusIcon = ({
  color = colors.primary.yaleBlue,
  size = dimensions[4],
  strokeWidth = 1,
}: Props) => {
  return (
    <View style={{ aspectRatio: 1 / 1, width: size }}>
      <Svg fill="none" height="100%" viewBox="0 0 10 10" width="100%">
        <Path
          d="M1.25 5.00012L8.75015 5.00012"
          stroke={color}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={strokeWidth}
        />
      </Svg>
    </View>
  );
};

export default React.memo(MinusIcon);
