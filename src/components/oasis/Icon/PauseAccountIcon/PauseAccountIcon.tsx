import { colors } from '@foundation';
import React from 'react';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

const PauseAccountIcon = ({ size = 20 }: { size: number }) => {
  return (
    <Svg fill="none" height={size} viewBox="0 0 20 20" width={size}>
      <Rect
        fill="url(#paint0_linear_4696_1388)"
        height={18.8}
        rx={9.4}
        width={18.8}
        x={0.6}
        y={0.6}
      />
      <Rect
        height={18.8}
        rx={9.4}
        stroke={colors.primary.yaleBlue}
        strokeWidth={1.2}
        width={18.8}
        x={0.6}
        y={0.6}
      />
      <Rect
        fill={colors.primary.yaleBlue}
        height={8.75}
        rx={0.681818}
        width={1.4}
        x={7.3999}
        y={5.625}
      />
      <Rect
        fill={colors.primary.yaleBlue}
        height={8.75}
        rx={0.681818}
        width={1.4}
        x={11.1997}
        y={5.625}
      />
      <Defs>
        <LinearGradient
          gradientUnits="userSpaceOnUse"
          id="paint0_linear_4696_1388"
          x1={9.6875}
          x2={10}
          y1={16.25}
          y2={4.03961e-7}
        >
          <Stop stopColor="#DDF2FF" />
          <Stop offset={1} stopColor="#F1F9FE" />
        </LinearGradient>
      </Defs>
    </Svg>
  );
};

export default React.memo(PauseAccountIcon);
