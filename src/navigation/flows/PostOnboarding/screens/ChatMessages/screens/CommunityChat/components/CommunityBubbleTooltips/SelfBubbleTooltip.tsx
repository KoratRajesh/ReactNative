import { View } from 'react-native';
import { Path, Svg } from 'react-native-svg';

import type { Props } from './types';

const SelfBubbleTooltip = ({ size }: Props) => {
  return (
    <View style={{ aspectRatio: 1, height: size }}>
      <Svg fill="none" height={'100%'} viewBox="0 0 260 245" width={'100%'}>
        <Path
          clipRule="evenodd"
          d="M20.0012 19.998H215.015C238.136 19.998 247.896 49.4715 229.344 63.2704L20.0012 218.982V19.998Z"
          fill="white"
          fillRule="evenodd"
        />
        <Path
          d="M20 20H206.527C231.033 20 241.932 50.7994 222.88 66.213L26 225.5"
          stroke="#BDD5E5"
          strokeWidth={24.5}
        />
        <Path d="M20 243L34.5 231.5L20 218V243Z" fill="#BDD5E5" />
      </Svg>
    </View>
  );
};

export default SelfBubbleTooltip;
