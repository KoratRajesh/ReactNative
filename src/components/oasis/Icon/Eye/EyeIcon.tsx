import Svg, { ClipPath, Defs, G, Path } from 'react-native-svg';
import { Props } from '../types';
import { dimensions } from '@foundation';
import { View } from 'react-native';
import React from 'react';

const EyeIcon = ({ color, size = dimensions[4] }: Props) => {
  return (
    <View style={{ aspectRatio: 1, width: size }}>
      <Svg fill="none" height={16} viewBox="0 0 16 16" width={16}>
        <G
          clipPath="url(#clip0_4972_28616)"
          stroke={color}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <Path
            d="M.8 7.2S3.418 2.4 8 2.4c4.582 0 7.2 4.8 7.2 4.8S12.582 12 8 12C3.418 12 .8 7.2.8 7.2z"
            stroke={color}
            strokeWidth={1.6}
          />
          <Path d="M8 9.2a2 2 0 100-4 2 2 0 000 4z" strokeWidth={1.2} />
        </G>
        <Defs>
          <ClipPath id="clip0_4972_28616">
            <Path d="M0 0H15.9998V15.9998H0z" fill="#fff" />
          </ClipPath>
        </Defs>
      </Svg>
    </View>
  );
};

export default React.memo(EyeIcon);
