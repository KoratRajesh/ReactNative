import Svg, { Path } from 'react-native-svg';

import { colors, dimensions } from '@foundation';

import type { Props } from '../types';
import { ColorValue, View } from 'react-native';
import { Show } from '@components';

const MuteIcon = ({ color, size = dimensions[4], fillColor }: Props) => {
  return (
    <View style={{ aspectRatio: 1 / 1, width: size }}>
      <Svg fill="none" height="100%" viewBox="0 0 24 24" width="100%">
        <Show fallback={<View />} when={!!color}>
          <IconPath color={color} fillColor={fillColor} />
        </Show>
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
        d="M5.417 12.916l3.71 3.71c.63.63 1.707.184 1.707-.707v-4.325L5 6.25l-.416.417H2.5a.833.833 0 00-.833.833v4.583c0 .46.373.833.833.833h2.917z"
        fill={fillColor}
        stroke={color}
        strokeWidth={1.33329}
      />
      <Path
        d="M6.25 4.166L11.5 9.26V3.116c0-1.455-1.733-2.211-2.8-1.222L6.515 3.92l-.265.246z"
        fill={fillColor}
      />
      <Path
        d="M13.887 6.667c1.565 2.576 1.533 4.226 0 6.787"
        stroke={fillColor}
        strokeLinecap="round"
        strokeWidth={1.33329}
      />
      <Path
        d="M16.62 4.574c2.586 3.927 2.525 6.114 0 10.019"
        stroke={fillColor}
        strokeLinecap="round"
        strokeWidth={1.16663}
      />
      <Path
        d="M2 2.5l14.166 14.166"
        stroke={fillColor}
        strokeLinecap="round"
        strokeWidth={1.33331}
      />
    </>
  );
};

export default MuteIcon;
