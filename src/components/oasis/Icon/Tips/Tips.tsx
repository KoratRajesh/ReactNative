import Svg, {
  G,
  Path,
  Defs,
  LinearGradient,
  Stop,
  ClipPath,
  Rect,
} from 'react-native-svg';
import { Props } from './types';
import { colors, dimensions } from '@foundation';
import { View } from 'react-native';
import React from 'react';

const TipsIcon = ({
  color = colors.primary.blueShadesBlue_4,
  gradientColors = ['#BEECFE', '#F5FDFF'],
  size = dimensions[5],
}: Props) => {
  return (
    <View style={{ aspectRatio: 1 / 1, width: size }}>
      <Svg fill="none" height="100%" viewBox="0 0 20 20" width="100%">
        <G clipPath="url(#clip0_1939_25476)">
          <Path
            d="M4.47656 3.85071L4.93691 4.60071"
            stroke={color}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.6}
          />
          <Path
            d="M10 1.5625V2.3125"
            stroke={color}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.6}
          />
          <Path
            d="M17.526 9.375H16.875"
            stroke={color}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.6}
          />
          <Path
            d="M3.02605 9.375H2.375"
            stroke={color}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.6}
          />
          <Path
            d="M15.5229 3.85071L15.0625 4.60071"
            stroke={color}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.6}
          />
          <Path
            d="M13.6202 7.21041C13.9948 7.85653 14.1897 8.59116 14.1845 9.33801C14.1813 10.1128 13.962 10.8713 13.5514 11.5283C13.4143 11.7477 13.2858 11.94 13.1677 12.1169C12.742 12.7543 12.3168 14.2188 12.2352 15H7.50052C7.42044 14.1933 7.25748 12.7276 6.79587 12.0444C6.70248 11.9062 6.60232 11.758 6.49581 11.5947C6.08783 10.9691 5.85474 10.2457 5.82074 9.49957C5.78674 8.75348 5.95308 8.01188 6.30247 7.35177C6.65186 6.69167 7.17156 6.13711 7.80763 5.74568C8.44372 5.35424 9.17297 5.14021 9.91971 5.12578C10.6664 5.11136 11.4034 5.29707 12.0541 5.66364C12.7049 6.03022 13.2456 6.5643 13.6202 7.21041Z"
            fill="url(#paint0_linear_1939_25476)"
            stroke={color}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.6}
          />
          <Path
            d="M11.5 17.75H8.5"
            stroke={color}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.6}
          />
        </G>
        <Defs>
          <LinearGradient
            gradientUnits="userSpaceOnUse"
            id="paint0_linear_1939_25476"
            x1={10.0005}
            x2={10.0005}
            y1={7}
            y2={17.125}
          >
            <Stop stopColor={gradientColors[0]} />
            <Stop offset={1} stopColor={gradientColors[1]} />
          </LinearGradient>
          <ClipPath id="clip0_1939_25476">
            <Rect
              fill="white"
              height={18.75}
              transform="translate(1.25)"
              width={17.5}
            />
          </ClipPath>
        </Defs>
      </Svg>
    </View>
  );
};
export default React.memo(TipsIcon);
