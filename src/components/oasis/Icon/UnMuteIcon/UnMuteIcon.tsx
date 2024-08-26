import { ColorValue, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { colors, dimensions } from '@foundation';

import type { Props } from '../types';

const UnMuteIcon = ({ color, size = dimensions[4], fillColor }: Props) => {
  return (
    <View style={{ aspectRatio: 1 / 1, width: size }}>
      <Svg fill="none" height="100%" viewBox="0 0 24 24" width="100%">
        <IconPath color={color} fillColor={fillColor} />
      </Svg>
    </View>
  );
};

const IconPath = ({
  color = colors.typography.vampireBlack,
  fillColor,
}: {
  color?: ColorValue;
  fillColor?: ColorValue;
}) => {
  return (
    <>
      <Path
        d="M6.284 13.826l3.71 3.71c.63.63 1.707.183 1.707-.708v-4.325L5.867 7.159l-.416.417H3.367a.833.833 0 00-.833.833v4.583c0 .46.373.834.833.834h2.917z"
        fill={fillColor}
        stroke={color}
        strokeWidth={1.33329}
      />
      <Path
        d="M7.117 5.076l5.25 5.094V4.025c0-1.455-1.733-2.211-2.8-1.222L7.382 4.83l-.265.246z"
        fill={fillColor}
      />
      <Path
        d="M14.754 7.576c1.565 2.576 1.533 4.226 0 6.787"
        stroke={color}
        strokeLinecap="round"
        strokeWidth={1.33329}
      />
      <Path
        d="M17.486 5.483c2.587 3.927 2.526 6.114 0 10.019"
        stroke={color}
        strokeLinecap="round"
        strokeWidth={1.16663}
      />
      <Path
        d="M2.868 3.41l14.166 14.166"
        stroke={color}
        strokeLinecap="round"
        strokeWidth={1.33331}
      />
    </>
  );
};

export default UnMuteIcon;
