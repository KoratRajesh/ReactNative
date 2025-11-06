/**
<svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
<path d="M12 2H6C3.79086 2 2 3.79086 2 6V14C2 16.2091 3.79086 18 6 18H14C16.2091 18 18 16.2091 18 14V9" stroke="#050505" stroke-width="1.6" stroke-linecap="round"/>
<path d="M7 8.5L10.5 11.5L17.5 2.5" stroke="#050505" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
</svg>
 */

import { View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { colors, dimensions } from '@foundation';

import type { Props } from '../types';
import React from 'react';

const SelectIcon = ({
  color = colors['vampireBlack'],
  size = dimensions[4],
}: Props) => {
  return (
    <View style={{ aspectRatio: 20 / 20, width: size }}>
      <Svg fill="none" height="100%" viewBox="0 0 20 20" width="100%">
        <IconPath color={color} />
      </Svg>
    </View>
  );
};

const IconPath = ({ color, strokeWidth = 1.6 }: Props) => {
  return (
    <>
      <Path
        d="M12 2H6C3.79086 2 2 3.79086 2 6V14C2 16.2091 3.79086 18 6 18H14C16.2091 18 18 16.2091 18 14V9"
        stroke={color}
        strokeLinecap="round"
        strokeWidth={strokeWidth}
      />
      <Path
        d="M7 8.5L10.5 11.5L17.5 2.5"
        stroke={color}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={strokeWidth}
      />
    </>
  );
};

export default React.memo(SelectIcon);
