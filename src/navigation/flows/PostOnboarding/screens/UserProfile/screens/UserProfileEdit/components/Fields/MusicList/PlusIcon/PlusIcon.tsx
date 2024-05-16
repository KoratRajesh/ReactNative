import { View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { colors, dimensions } from '@foundation';

import type { Props } from './types';

const PlusIcon = ({
  color = colors._newColors.primary.yaleBlue,
  size = dimensions[4.5],
}: Props) => {
  return (
    <View style={{ aspectRatio: 1 / 1, width: size }}>
      <Svg fill="none" viewBox="0 0 18 18">
        <Path
          d="M9 1v16M1 9h16"
          stroke={color}
          strokeLinecap="round"
          strokeWidth={1.2}
        />
      </Svg>
    </View>
  );
};

export default PlusIcon;
