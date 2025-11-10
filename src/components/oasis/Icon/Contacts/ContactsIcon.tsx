import { colors } from '@foundation';
import { Props } from '../types';
import Svg, { Path, G, Defs, ClipPath, Rect } from 'react-native-svg';
import React from 'react';

const ContactsIcon = ({ color = colors.primary.yaleBlue }: Props) => (
  <Svg fill="none" height={21} viewBox="0 0 20 21" width={20}>
    <Path
      d="M15.2608 1.64282H4.73698C3.54036 1.64282 2.57031 2.61287 2.57031 3.80949V10.5V14.5V17.1904C2.57031 18.3871 3.54036 19.3571 4.73698 19.3571H15.2608C16.4574 19.3571 17.4275 18.3871 17.4275 17.1904V3.80949C17.4275 2.61287 16.4574 1.64282 15.2608 1.64282Z"
      stroke={color}
      strokeWidth={1.2}
    />
    <G clipPath="url(#clip0_2130_19014)">
      <Path
        d="M9.8658 7.44401C9.13411 7.44401 8.54095 6.85085 8.54095 6.11915C8.54095 5.12659 9.20338 4.6793 9.8658 4.67931C10.5282 4.67931 11.1907 5.1266 11.1907 6.11915C11.1907 6.85085 10.5975 7.44401 9.8658 7.44401ZM9.8658 7.44401C8.40241 7.44401 6.75092 8.47149 6.75092 9.87867L6.75092 10.262C6.75092 10.5059 6.94864 10.7036 7.19254 10.7036L12.492 10.7036C12.7359 10.7036 12.9336 10.5059 12.9336 10.262L12.9336 9.87867C12.9336 8.47149 11.3292 7.44401 9.8658 7.44401Z"
        stroke={color}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.2}
      />
    </G>
    <Path
      d="M6 13.6429H13.9524"
      stroke={color}
      strokeLinecap="round"
      strokeWidth={1.2}
    />
    <Path
      d="M6 16.1191L12.1429 16.1192"
      stroke={color}
      strokeLinecap="round"
      strokeWidth={1.2}
    />
    <Defs>
      <ClipPath id="clip0_2130_19014">
        <Rect
          fill="white"
          height={7.61905}
          transform="matrix(-1 -8.74228e-08 -8.74228e-08 1 13.7852 3.73816)"
          width={7.61905}
        />
      </ClipPath>
    </Defs>
  </Svg>
);
export default React.memo(ContactsIcon);
