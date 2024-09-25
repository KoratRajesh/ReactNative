import { View } from 'react-native';
import { Mask, Path, Svg } from 'react-native-svg';

import type { Props } from './types';

const OtherUserBubbleTooltip = ({ size }: Props) => {
  return (
    <View style={{ aspectRatio: 1, height: size }}>
      <Svg fill="none" height={'100%'} viewBox="0 0 101 101" width={'100%'}>
        <Mask
          fill="#000"
          height={101}
          id="a"
          maskUnits="userSpaceOnUse"
          width={93}
          x={0.695312}
          y={-0.30957}
        >
          <Path
            d="M0.695312 -0.30957H93.695312V100.69043H0.695312z"
            fill="#fff"
          />
          <Path
            clipRule="evenodd"
            d="M85.618 7.69h-67.67C9.27 7.69 5.384 18.576 12.1 24.071l73.518 60.151V7.69z"
            fillRule="evenodd"
          />
        </Mask>
        <Path
          clipRule="evenodd"
          d="M85.618 7.69h-67.67C9.27 7.69 5.384 18.576 12.1 24.071l73.518 60.151V7.69z"
          fill="#EBFFAF"
          fillRule="evenodd"
        />
        <Path
          d="M85.618 7.69h7.692V-.002h-7.692V7.69zM12.1 24.071l4.871-5.953-4.87 5.953zm73.518 60.151l-4.871 5.954 12.563 10.279V84.222h-7.692zm0-84.224h-67.67v15.385h67.67V-.002zm-67.67 0C2.04-.002-5.082 19.952 7.229 30.025l9.742-11.907c-.383-.314-.496-.581-.545-.776a1.652 1.652 0 01.07-.936 1.65 1.65 0 01.539-.768c.16-.12.417-.255.913-.255V-.002zM7.229 30.025l73.518 60.15 9.742-11.906-73.518-60.151L7.23 30.025zM93.31 84.222V7.69H77.926v76.532H93.31z"
          fill="#A1B565"
          mask="url(#a)"
        />
        <Path
          d="M85.613 7.691h15.385v87.814l-15.385-11.38V7.69z"
          fill="#EBFFAF"
        />
      </Svg>
    </View>
  );
};

export default OtherUserBubbleTooltip;
