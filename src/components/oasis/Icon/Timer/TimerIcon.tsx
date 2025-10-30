import { Props } from '../types';
import { colors } from '@foundation';
import Svg, { Path } from 'react-native-svg';
import React from 'react';

const TimerIcon = ({
  color = colors.typography.vampireBlack,
  size = 12,
}: Props) => (
  <Svg fill="none" height={size} viewBox="0 0 12 12" width={size}>
    <Path
      d="M5.99356 11.2377C8.44402 11.2377 10.4305 9.25114 10.4305 6.8007C10.4305 4.35025 8.44402 2.36377 5.99356 2.36377C3.54312 2.36377 1.55664 4.35025 1.55664 6.8007C1.55664 9.25114 3.54312 11.2377 5.99356 11.2377Z"
      stroke={color}
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={0.900003}
    />
    <Path
      d="M0.75 2.36343C1.31653 1.70535 2.0004 1.15826 2.76678 0.75"
      stroke={color}
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={0.900003}
    />
    <Path
      d="M11.2377 2.36343C10.6711 1.70535 9.98729 1.15826 9.22083 0.75"
      stroke={color}
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={0.900003}
    />
    <Path
      d="M5.99316 4.37988V6.80002H8.00995"
      stroke={color}
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={0.900003}
    />
  </Svg>
);
export default React.memo(TimerIcon);
