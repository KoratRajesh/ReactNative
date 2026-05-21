import React from 'react';
import Svg, { Defs, LinearGradient, Path, Rect, Stop } from 'react-native-svg';

type Props = {
  size?: number;
};

const GreenTickIcon = ({ size = 44 }: Props) => (
  <Svg fill="none" height={size} viewBox="0 0 44 44" width={size}>
    <Defs>
      <LinearGradient gradientUnits="userSpaceOnUse" id="g0" x1="28.4167" x2="15.5833" y1="1.65" y2="42.1667">
        <Stop stopColor="#5AE180" />
        <Stop offset="0.460525" stopColor="#9AE596" />
        <Stop offset="1" stopColor="#CBF77A" />
      </LinearGradient>
      <LinearGradient gradientUnits="userSpaceOnUse" id="g1" x1="22" x2="22" y1="0" y2="44">
        <Stop stopColor="#B5F448" />
        <Stop offset="1" stopColor="#37DE66" />
      </LinearGradient>
    </Defs>
    <Rect fill="url(#g0)" height="43.2667" rx="21.6333" stroke="url(#g1)" strokeWidth="0.733333" width="43.2667" x="0.366667" y="0.366667" />
    <Path d="M29.8166 14.9922C26.125 19.9375 24.0625 22.6875 20.1678 27.8086C17.875 26.125 16.4931 25.0578 14.3421 23.4228" stroke="#0B5D17" strokeLinecap="round" strokeLinejoin="round" strokeWidth="3.66667" />
  </Svg>
);

export default React.memo(GreenTickIcon);
