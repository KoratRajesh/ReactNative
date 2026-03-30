import { Props } from '../types';
import { colors } from '@foundation';
import Svg, { Path } from 'react-native-svg';
import React from 'react';
import { View } from 'react-native';

const UndoIcon = ({
  color = colors.primary.yaleBlue,
  size = 24,
  strokeWidth = 1.6,
}: Props) => (
  <View style={{ aspectRatio: 1, height: size }}>
    <Svg fill="none" height={'100%'} viewBox="0 0 16 16" width={'100%'}>
      <Path
        d="M5.74676 2L1.95508 5.79166M1.95508 5.79166L5.49677 9.75M1.95508 5.79166H9.74332C15.9833 5.79166 14.8352 14 10.1218 14H3.53843"
        stroke={color}
        strokeLinecap="round"
        strokeWidth={strokeWidth}
      />
    </Svg>
  </View>
);
export default React.memo(UndoIcon);
