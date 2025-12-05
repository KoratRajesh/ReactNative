import Svg, {
  Rect,
  G,
  Path,
  Defs,
  LinearGradient,
  Stop,
  ClipPath,
} from 'react-native-svg';
import { ColorValue } from 'react-native';
import { colors } from '@foundation';
import React from 'react';

const PlusWithBgIcon = ({
  color = colors.common.white,
  size = 16,
  stroke = 1.57,
}: {
  color?: ColorValue;
  size?: number;
  stroke?: number;
}) => {
  return (
    <Svg fill="none" height={size} viewBox="0 0 19 20" width={size}>
      <Rect
        fill="url(#paint0_linear_9059_90607)"
        height={18.8571}
        rx={9.42857}
        width={18.8571}
        x={0.0712891}
        y={0.571533}
      />
      <G clipPath="url(#clip0_9059_90607)">
        <Path
          d="M9.50061 6.11182V13.8904M5.61133 10.0011H13.3899"
          stroke="url(#paint1_linear_9059_90607)"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={stroke}
        />
      </G>
      <Defs>
        <LinearGradient
          gradientUnits="userSpaceOnUse"
          id="paint0_linear_9059_90607"
          x1={9.49986}
          x2={9.49986}
          y1={0.571533}
          y2={19.4287}
        >
          <Stop stopColor="#EDF6FF" />
          <Stop offset={1} stopColor="white" />
        </LinearGradient>
        <LinearGradient
          gradientUnits="userSpaceOnUse"
          id="paint1_linear_9059_90607"
          x1={9.50061}
          x2={9.50061}
          y1={13.8904}
          y2={6.11182}
        >
          <Stop stopColor="#0D3B5C" />
          <Stop offset={1} stopColor="#1576BA" />
        </LinearGradient>
        <ClipPath id="clip0_9059_90607">
          <Rect
            fill={color}
            height={10.3714}
            transform="translate(4.31421 4.81445)"
            width={10.3714}
          />
        </ClipPath>
      </Defs>
    </Svg>
  );
};

export default React.memo(PlusWithBgIcon);
