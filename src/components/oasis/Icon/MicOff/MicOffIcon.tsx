import { Path } from 'react-native-svg';
import Svg from 'react-native-svg';
import { colors } from '@foundation';
import { Props } from '../types';
import { View } from 'react-native';
import React from 'react';

const MicOffIcon = ({
  color = colors.semantics.cinnamonRedRed_1,
  size = 32,
}: Props) => {
  return (
    <View style={{ aspectRatio: 1, width: size }}>
      <Svg fill="none" height="100%" viewBox="0 0 32 32" width="100%">
        <Path
          d="M12 12.473L12 16.0572C12 17.103 12.4214 18.1058 13.1716 18.8453C13.9217 19.5847 14.9391 20.0001 16 20.0001C16.7082 20.0001 17.3971 19.815 18 19.4719M12 6.61843L12 5.54296C12 4.49725 12.4214 3.49436 13.1716 2.75494C13.9217 2.01551 14.9391 1.6001 16 1.6001C17.0609 1.6001 18.0783 2.01551 18.8284 2.75494C19.5786 3.49437 20 4.49725 20 5.54296L20 14.9821"
          stroke={color}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2.4}
        />
        <Path
          d="M6.39961 12.7998L6.39961 15.6443C6.39961 18.2846 7.41104 20.8169 9.21139 22.6839C11.0117 24.5509 13.4535 25.5998 15.9996 25.5998C18.5457 25.5998 20.9875 24.5509 22.7878 22.6839C24.5882 20.8169 25.5996 18.2846 25.5996 15.6443L25.5996 12.7998"
          stroke={color}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2.4}
        />
        <Path
          d="M16 25.6001L16 30.4001"
          stroke={color}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2.4}
        />
        <Path
          d="M19 30.4004L13 30.4004"
          stroke={color}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2.4}
        />
        <Path
          d="M3.69531 3.2002L28.5584 28.0633"
          stroke={color}
          strokeLinecap="round"
          strokeWidth={2.4}
        />
      </Svg>
    </View>
  );
};

export default React.memo(MicOffIcon);
