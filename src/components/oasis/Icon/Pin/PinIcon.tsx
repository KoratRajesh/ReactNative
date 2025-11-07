/*
<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 20 20" fill="none">
  <path d="M13.1258 3.03116L9.37582 6.87503L5.00082 8.75003L3.67673 9.54981L10.4509 16.324L11.2508 15L13.1258 10.625L16.9697 6.87503M7.06382 12.9369L2.70898 17.2917M12.3864 2.29175L17.709 7.61433" stroke="#050505" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
</svg>
*/

import { View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { colors, dimensions } from '@foundation';

import type { Props } from '../types';
import React from 'react';

const PinIcon = ({
  color = colors['vampireBlack'],
  size = dimensions[4],
  fillColor,
}: Props) => {
  return (
    <View style={{ aspectRatio: 20 / 20, width: size }}>
      <Svg fill="none" height="100%" viewBox="0 0 20 20" width="100%">
        <IconPath color={color} fillColor={fillColor} />
      </Svg>
    </View>
  );
};

const IconPath = ({ color, strokeWidth = 1.6, fillColor }: Props) => {
  return (
    <Path
      d="M13.1258 3.03116L9.37582 6.87503L5.00082 8.75003L3.67673 9.54981L10.4509 16.324L11.2508 15L13.1258 10.625L16.9697 6.87503M7.06382 12.9369L2.70898 17.2917M12.3864 2.29175L17.709 7.61433"
      fill={fillColor}
      stroke={color}
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={strokeWidth}
    />
  );
};

export default React.memo(PinIcon);
