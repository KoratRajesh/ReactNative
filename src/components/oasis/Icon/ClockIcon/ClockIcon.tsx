import Svg, { Defs, LinearGradient, Path, Stop } from 'react-native-svg';

import React from 'react';
import Show from '@components/oasis/Show';
import { colors } from '@foundation';

const ClockIcon = ({
  color = colors.primary.yaleBlue,
  isWithGradient = true,
  size = 20,
  strokeWidth = 1.6,
}: {
  isWithGradient?: boolean;
  color?: string;
  size?: number;
  strokeWidth?: number;
}) => {
  return (
    <Svg fill="none" height={size} viewBox="0 0 21 20" width={size}>
      <Path
        d="M10.5 18.334a8.333 8.333 0 100-16.667 8.333 8.333 0 000 16.667z"
        fill={isWithGradient ? 'url(#paint0_linear_5836_12386)' : 'none'}
        stroke={color}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={strokeWidth}
      />
      <Path
        d="M10.5 5.5v5l3.333 1.667"
        stroke={color}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={strokeWidth}
      />
      <Show when={isWithGradient}>
        <Defs>
          <LinearGradient
            gradientUnits="userSpaceOnUse"
            id="paint0_linear_5836_12386"
            x1={10.5}
            x2={10.5}
            y1={1.66699}
            y2={18.3337}
          >
            <Stop stopColor="#C9E7FA" />
            <Stop offset={1} stopColor="#FAFDFF" />
          </LinearGradient>
        </Defs>
      </Show>
    </Svg>
  );
};

export default React.memo(ClockIcon);
