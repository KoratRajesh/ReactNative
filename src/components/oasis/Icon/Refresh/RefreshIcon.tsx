import { colors } from '@foundation';
import { ColorValue } from 'react-native';
import Svg, { Path } from 'react-native-svg';

const RefreshIcon = ({
  color = colors._newColors.common.white,
}: {
  color?: ColorValue;
}) => {
  return (
    <Svg fill="none" height={17} viewBox="0 0 16 17" width={16}>
      <Path
        d="M4.952 2.68C3.114 3.73 1.904 5.747 1.904 8.015A6.095 6.095 0 008 14.11m3.047-.761c1.742-1.073 3.048-3.138 3.048-5.334A6.095 6.095 0 008 1.92"
        stroke={color}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.6}
      />
      <Path
        d="M4.952 5.728V2.681H1.904M11.047 10.3v3.047h3.047"
        stroke={color}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.6}
      />
    </Svg>
  );
};

export default RefreshIcon;
