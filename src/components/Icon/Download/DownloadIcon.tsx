import { View } from 'react-native';
import Svg, { G, Path, Defs, ClipPath } from 'react-native-svg';

import { colors, dimensions } from '@foundation';

import { Props } from '../types';

const DownloadIcon = ({
  color = colors.vampireBlack,
  size = dimensions[4],
}: Props) => {
  return (
    <View style={{ aspectRatio: 1 / 1, width: size }}>
      <Svg fill="none" height="100%" viewBox="0 0 16 16" width="100%">
        <G
          clipPath="url(#a)"
          stroke={color}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.6}
        >
          <Path d="M13.185 14.667H2.815M4.297 7.26C5.547 8.885 6.343 9.7 8 10.962c1.627-1.266 2.424-2.09 3.704-3.704M8 10.963v-9.63" />
        </G>
        <Defs>
          <ClipPath id="a">
            <Path d="M0 0h16v16H0z" fill="#fff" />
          </ClipPath>
        </Defs>
      </Svg>
    </View>
  );
};

export { DownloadIcon };
