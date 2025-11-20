import { View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { colors, dimensions } from '@foundation';

import type { Props } from '../types';
import React from 'react';

const UnMuteIcon = ({
  color,
  size = dimensions[4],
  fillColor,
  strokeWidth = 1.6,
}: Props) => {
  return (
    <View style={{ aspectRatio: 1 / 1, width: size }}>
      <Svg fill="none" height="100%" viewBox="0 0 24 24" width="100%">
        <IconPath
          color={color}
          fillColor={fillColor}
          strokeWidth={strokeWidth}
        />
      </Svg>
    </View>
  );
};

const IconPath = ({
  color = colors.typography.vampireBlack,
  fillColor,
  strokeWidth = 1.6,
}: Props) => {
  return (
    <Path
      clipRule="evenodd"
      d="M7.5 5l6.3 6.113V3.739c0-1.745-2.08-2.653-3.36-1.466L7.818 4.705 7.5 5zm-1.59 9.91l4.855 4.855c.825.825 2.235.24 2.235-.925V14.73l5.835 5.835a.8.8 0 001.131-1.131l-2.73-2.73a.8.8 0 00.114-.149c.953-1.59 1.503-3 1.508-4.473.006-1.475-.535-2.892-1.51-4.498a.8.8 0 00-1.368.83c.903 1.486 1.282 2.606 1.279 3.662-.004 1.015-.363 2.084-1.174 3.476L2.966 2.435a.8.8 0 10-1.131 1.13l3.072 3.073-.089.09H2.091A1.09 1.09 0 001 7.817v6c0 .603.488 1.091 1.09 1.091h3.82zM19.557 4.903a.7.7 0 01.97.2c1.578 2.395 2.426 4.371 2.416 6.41-.01 2.035-.876 4.002-2.413 6.378a.7.7 0 01-1.175-.76c1.494-2.31 2.18-3.999 2.188-5.625.008-1.624-.659-3.316-2.185-5.633a.7.7 0 01.2-.97z"
      fill={fillColor}
      fillRule="evenodd"
      stroke={color}
      strokeWidth={strokeWidth}
    />
  );
};

export default React.memo(UnMuteIcon);
