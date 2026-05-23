import { View } from 'react-native';
import { Path, Svg } from 'react-native-svg';

import type { Props } from './types';

const OtherUserBubbleTooltip = ({ size }: Props) => {
  return (
    <View style={{ aspectRatio: 1, height: size }}>
      <Svg fill="none" height={'100%'} viewBox="0 0 260 245" width={'100%'}>
        <Path
          clipRule="evenodd"
          d="M239.999 19.998H44.9847C21.8638 19.998 12.1043 49.4715 30.6559 63.2704L239.999 218.982V19.998Z"
          fill="#EBFFAF"
          fillRule="evenodd"
        />
        <Path
          d="M240 20H53.4731C28.9674 20 18.0684 50.7994 37.1197 66.213L234 225.5"
          stroke="#C7DC84"
          strokeWidth={24.5}
        />
        <Path d="M240 243L225.5 231.5L240 218V243Z" fill="#A1B565" />
      </Svg>
    </View>
  );
};

export default OtherUserBubbleTooltip;
