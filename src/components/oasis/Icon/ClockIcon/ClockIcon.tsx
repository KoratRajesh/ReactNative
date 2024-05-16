import { colors } from '@foundation';
import Svg, { Path, Defs, LinearGradient, Stop } from 'react-native-svg';

const ClockIcon = () => {
  return (
    <Svg fill="none" height={20} viewBox="0 0 21 20" width={21}>
      <Path
        d="M10.5 18.334a8.333 8.333 0 100-16.667 8.333 8.333 0 000 16.667z"
        fill="url(#paint0_linear_5836_12386)"
        stroke={colors._newColors.primary.yaleBlue}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.6}
      />
      <Path
        d="M10.5 5.5v5l3.333 1.667"
        stroke={colors._newColors.primary.yaleBlue}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.6}
      />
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
    </Svg>
  );
};

export default ClockIcon;
