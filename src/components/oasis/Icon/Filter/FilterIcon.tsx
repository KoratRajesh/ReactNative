import Svg, { Path } from 'react-native-svg';
import { Props } from '../types';
import { View } from 'react-native';
import { colors, dimensions } from '@foundation';

const FilterIcon = ({
  color = colors.primary.yaleBlue,
  size = dimensions[5],
  strokeWidth = 1.6,
}: Props) => {
  return (
    <View style={{ aspectRatio: 1, width: size }}>
      <Svg fill="none" height="100%" viewBox="0 0 20 20" width="100%">
        <Path
          d="M18.1817 2.5H1.81822L8.3636 10.3832V15.8332L11.6363 17.4998V10.3832L18.1817 2.5Z"
          stroke={color}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={strokeWidth}
        />
      </Svg>
    </View>
  );
};
export default FilterIcon;

export const FilterWhiteIcon = ({
  color = colors.common.white,
  size = dimensions[5],
}: Props) => {
  return (
    <View style={{ aspectRatio: 1, width: size }}>
      <Svg fill="none" height="100%" viewBox="0 0 23 24" width="100%">
        <Path
          d="M1.24842 3.63585C1.01279 3.3794 1.1947 2.96521 1.54297 2.96521H21.2723C21.6115 2.96521 21.7967 3.36081 21.5795 3.62133L14.2642 12.3972V20.4209C14.2642 20.5714 14.1798 20.7091 14.0457 20.7774L9.88026 22.8987C9.61414 23.0342 9.29874 22.8409 9.29874 22.5422V12.3972L1.24842 3.63585Z"
          fill={color}
        />
        <Path
          d="M20.8838 0.14813L21.6586 0.922946C21.7846 1.04894 21.6954 1.26437 21.5172 1.26437H1.38762C1.2189 1.26437 1.12599 1.06831 1.23283 0.93772L1.84829 0.185489C1.94435 0.0680872 2.08803 0 2.23972 0H20.5262C20.6603 0 20.789 0.0532839 20.8838 0.14813Z"
          fill={color}
        />
      </Svg>
    </View>
  );
};
