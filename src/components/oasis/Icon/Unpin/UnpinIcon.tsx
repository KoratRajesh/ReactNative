/*
 <Path
        d="M10.5 2.425L7.6 5.2m2.9 3.3l3.076-3M5.65 10.35l-3.484 3.484m7.742-12l4.258 4.258m-9.077.441L4 7l-1.059.64 5.42 5.42L9 12l.298-.797"
        stroke="#1576B8"
        strokeWidth={1.2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M14.4 13.2L3.6 1.6"
        stroke="#1576B8"
        strokeWidth={1.2}
        strokeLinecap="round"
      />
*/

import { View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { colors, dimensions } from '@foundation';

import type { Props } from '../types';

const UnpinIcon = ({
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
    <>
      <Path
        d="M14.4 13.2L3.6 1.6"
        fill={fillColor}
        stroke={color}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={strokeWidth}
      />
      <Path
        d="M10.5 2.425L7.6 5.2m2.9 3.3l3.076-3M5.65 10.35l-3.484 3.484m7.742-12l4.258 4.258m-9.077.441L4 7l-1.059.64 5.42 5.42L9 12l.298-.797"
        fill={fillColor}
        stroke={color}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={strokeWidth}
      />
    </>
  );
};

export default UnpinIcon;
