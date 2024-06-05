import { ColorValue, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { dimensions } from '@foundation';

import type { Props } from '../types';

const RestoreIcon = ({ size = dimensions[4.5], color }: Props) => {
  return (
    <View style={{ aspectRatio: 16 / 16, width: size }}>
      <Svg fill="none" height="100%" viewBox="0 0 18 18" width="100%">
        <IconPath color={color} />
      </Svg>
    </View>
  );
};

const IconPath = ({ color }: { color?: ColorValue }) => {
  return (
    <>
      <Path
        d="M13.05 4.79947C11.9553 3.34247 10.2127 2.40005 8.25 2.40005C4.93629 2.40005 2.25 5.08635 2.25 8.40006C2.25 11.7138 4.93629 14.4001 8.25 14.4001C10.7104 14.4001 12.8249 12.9191 13.7507 10.8001"
        stroke={color}
        strokeLinecap="round"
        strokeWidth={1.6}
      />
      <Path
        d="M12.6501 1.20004L13.0501 4.80004L9.8501 5.20004"
        stroke={color}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.6}
      />
    </>
  );
};

export default RestoreIcon;
