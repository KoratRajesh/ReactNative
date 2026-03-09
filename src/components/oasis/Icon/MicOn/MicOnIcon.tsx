import { Path } from 'react-native-svg';
import Svg from 'react-native-svg';
import { colors } from '@foundation';
import { Props } from '../types';
import { View } from 'react-native';
import React from 'react';

const MicOffIcon = ({ color = colors.common.white, size = 32 }: Props) => {
  return (
    <View style={{ aspectRatio: 1, width: size }}>
      <Svg fill="none" height="100%" viewBox="0 0 32 32" width="100%">
        <Path
          d="M15.9997 1.59961C14.9389 1.59961 13.9216 2.01502 13.1715 2.75445C12.4214 3.49387 12 4.49676 12 5.54247V16.0568C12 17.1025 12.4214 18.1053 13.1715 18.8448C13.9216 19.5842 14.9389 19.9996 15.9997 19.9996C17.0605 19.9996 18.0779 19.5842 18.828 18.8448C19.5781 18.1053 19.9995 17.1025 19.9995 16.0568V5.54247C19.9995 4.49676 19.5781 3.49387 18.828 2.75445C18.0779 2.01502 17.0605 1.59961 15.9997 1.59961V1.59961Z"
          stroke={color}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
        />
        <Path
          d="M25.6043 12.8003V15.6447C25.6043 18.2851 24.5929 20.8174 22.7925 22.6844C20.9922 24.5514 18.5504 25.6003 16.0043 25.6003C13.4582 25.6003 11.0164 24.5514 9.21607 22.6844C7.41572 20.8174 6.4043 18.2851 6.4043 15.6447V12.8003"
          stroke={color}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
        />
        <Path
          d="M16 25.6006V30.4006"
          stroke={color}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
        />
        <Path
          d="M13 30.4009H19"
          stroke={color}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
        />
      </Svg>
    </View>
  );
};

export default React.memo(MicOffIcon);
