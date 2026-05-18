import React from 'react';
import { View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { colors } from '@foundation';
import { Props } from '../types';

const SpeakerIcon = ({ color = colors.common.white, size = 24 }: Props) => (
  <View style={{ aspectRatio: 1, width: size }}>
    <Svg fill="none" height="100%" viewBox="0 0 24 24" width="100%">
      <Path
        d="M12.4089 2.97392L6.66667 8.33333H4.04762C3.46904 8.33333 3 8.80237 3 9.38095V15.1429C3 15.7214 3.46904 16.1905 4.04762 16.1905H7.71429L12.3777 20.8539C13.1697 21.6459 14.5238 21.085 14.5238 19.965V3.89296C14.5238 2.79374 13.2125 2.2239 12.4089 2.97392Z"
        stroke={color as string}
        strokeWidth={2}
      />
      <Path
        d="M19.5239 8C21.4919 11.2393 21.4515 13.3136 19.5239 16.5327"
        stroke={color as string}
        strokeLinecap="round"
        strokeWidth={2}
      />
    </Svg>
  </View>
);

export default React.memo(SpeakerIcon);
