import { View } from 'react-native';
import { Path, Svg } from 'react-native-svg';

import { colors, dimensions } from '@foundation';

import type { TipProps } from './types';

const Tip = ({
  color = colors._newColors.background.tidalGreen,
  size = dimensions[3],
}: TipProps) => {
  return (
    <View style={{ aspectRatio: 22 / 17, height: size }}>
      <Svg fill="none" viewBox="0 0 22 17">
        <Path
          d="M11.955 6.174c-1.68 2.057-2.933 4.363-3.781 7.084L1.683 1.002l15.978.02c-2.247 1.58-4.151 3.25-5.706 5.152Z"
          fill={color}
          stroke={color}
          strokeWidth={2}
        />
        <Path
          d="M14.703 2.019 17.5 0H2c-.013.03.51.528 1.354 2.005l11.349.014Z"
          fill={color}
        />
      </Svg>
    </View>
  );
};

export default Tip;
