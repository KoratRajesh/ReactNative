import Svg, { Path } from 'react-native-svg';
import { Props } from '../types';
import { colors, dimensions } from '@foundation';
import { View } from 'react-native';
import React from 'react';

const ArrowDownIcon = ({
  color = colors.semantics.cinnamonRedRed_1,
  size = dimensions[3],
}: Props) => (
  <View style={{ aspectRatio: 1, width: size }}>
    <Svg
      fill="none"
      height="100%"
      style={{ transform: [{ rotate: '-90deg' }] }}
      viewBox="0 0 24 24"
      width="100%"
    >
      <Path
        d="M19 12H5M5 12L11 6M5 12L11 18"
        stroke={color}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="2"
      />
    </Svg>
  </View>
);
export default React.memo(ArrowDownIcon);
