import { colors } from '@foundation';
import React from 'react';
import Svg, { Path, Defs, LinearGradient, Stop } from 'react-native-svg';

const MediaStorage = (props) => {
  return (
    <Svg
      fill="none"
      height={20}
      viewBox="0 0 20 20"
      width={20}
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <Path
        clipRule="evenodd"
        d="M1.5 6.797v8.348c0 1.258 1.087 2.277 2.429 2.277H16.07c1.342 0 2.429-1.02 2.429-2.277V9.073c0-1.2-.99-2.184-2.246-2.27l-.183-.006-5.54.002c-3.03 0-4.03-.002-9.031-.002z"
        fill="url(#paint0_linear_947_18952)"
        fillRule="evenodd"
        stroke={colors.primary.yaleBlue}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.2}
      />
      <Path
        d="M1.5 6.8H11L7.789 3.772a1 1 0 00-.686-.272H3.1a1.6 1.6 0 00-1.6 1.6v1.7z"
        fill="#fff"
        stroke={colors.primary.yaleBlue}
        strokeWidth={1.2}
      />
      <Defs>
        <LinearGradient
          gradientUnits="userSpaceOnUse"
          id="paint0_linear_947_18952"
          x1={10}
          x2={10}
          y1={6.00006}
          y2={17.4219}
        >
          <Stop stopColor="#C9E7FA" />
          <Stop offset={1} stopColor="#fff" />
        </LinearGradient>
      </Defs>
    </Svg>
  );
};

export default React.memo(MediaStorage);
