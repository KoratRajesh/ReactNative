import { Path } from 'react-native-svg';
import Svg from 'react-native-svg';
import { colors } from '@foundation';

const LinkIcon = ({
  color = colors.common.white,
  strokeWidth = 1.6,
}: {
  color: string;
  strokeWidth: number;
}) => {
  return (
    <Svg fill="none" height={16} viewBox="0 0 16 16" width={16}>
      <Path
        d="M5 2H2.857A.86.86 0 002 2.857v10.286a.86.86 0 00.857.857h10.286a.86.86 0 00.857-.857V11M9.285 2h4.62c.052 0 .094.043.094.095v4.62M8 8l5.5-5.775"
        stroke={color}
        strokeLinecap="round"
        strokeMiterlimit={10}
        strokeWidth={strokeWidth}
      />
    </Svg>
  );
};

export default LinkIcon;
