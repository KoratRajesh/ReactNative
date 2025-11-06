import { View } from 'react-native';
import { colors, dimensions } from '@foundation';
import Svg, { Path } from 'react-native-svg';
import { Props } from '../types';
import React from 'react';

const SparkleIcon = ({
  color = colors.background.tidalGreen,
  size = dimensions[4],
}: Props) => {
  return (
    <View style={{ aspectRatio: 1, height: size }}>
      <Svg fill="none" height={'100%'} viewBox="0 0 12 12" width={'100%'}>
        <Path
          d="M5.544.38L5.24 2.14a4.131 4.131 0 01-1.168 2.233 4.303 4.303 0 01-2.27 1.173l-1.423.255a.465.465 0 00-.272.155.445.445 0 000 .579c.07.08.166.136.272.155l1.482.265c.848.152 1.63.55 2.241 1.145a4.135 4.135 0 011.184 2.182l.26 1.348a.45.45 0 00.16.265.47.47 0 00.59 0 .45.45 0 00.16-.265l.26-1.348A4.134 4.134 0 017.899 8.1a4.303 4.303 0 012.24-1.145l1.482-.265a.465.465 0 00.272-.155.445.445 0 000-.579.465.465 0 00-.272-.155L10.2 5.547a4.302 4.302 0 01-2.27-1.173A4.13 4.13 0 016.76 2.142L6.458.38A.45.45 0 006.3.108a.47.47 0 00-.6 0 .45.45 0 00-.157.271z"
          fill={color}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.6}
        />
      </Svg>
    </View>
  );
};

export default React.memo(SparkleIcon);
