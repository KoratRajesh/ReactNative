import Svg, { ClipPath, Defs, G, Path, Rect } from 'react-native-svg';
import { Props } from '../types';
import { colors } from '@foundation';
import React from 'react';

const MatchMakerIcon = ({
  strokeWidth = 1.6,
  size = 20,
  color = colors.primary.yaleBlue,
  fillColor = colors.background.arcticBlue,
}: Props) => (
  <Svg fill="none" height={size} viewBox="0 0 20 20" width={size}>
    <G clipPath="url(#clip0_8094_7513)">
      <Path
        d="M10.2455 3.8694L4.95838 2.07812L2.64706 7.2208C1.49143 12.0457 7.67418 13.2013 8.94539 9.15653L10.2455 3.8694Z"
        fill={fillColor}
        stroke={color}
        strokeWidth={strokeWidth}
      />
      <Path
        d="M4.35545 11.3457L2.26367 17.4308"
        stroke={color}
        strokeWidth={strokeWidth}
      />
      <Path
        d="M0.746094 16.8975L3.78863 17.9671"
        stroke={color}
        strokeLinecap="round"
        strokeWidth={strokeWidth}
      />
      <Path
        d="M15.4254 2.13258L10.1879 4.06411L11.6242 9.51629C13.7593 13.9947 19.2936 11.0057 17.7388 7.06125L15.4254 2.13258Z"
        fill={fillColor}
        stroke={color}
        strokeWidth={strokeWidth}
      />
      <Path
        d="M15.5465 11.6486L17.7461 17.6955"
        stroke={color}
        strokeWidth={strokeWidth}
      />
      <Path
        d="M16.2266 18.2373L19.265 17.156"
        stroke={color}
        strokeLinecap="round"
        strokeWidth={strokeWidth}
      />
    </G>
    <Defs>
      <ClipPath id="clip0_8094_7513">
        <Rect fill="white" height={20} width={20} />
      </ClipPath>
    </Defs>
  </Svg>
);
export default React.memo(MatchMakerIcon);
