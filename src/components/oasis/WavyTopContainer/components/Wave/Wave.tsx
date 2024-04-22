import Svg, { Path } from 'react-native-svg';
import { Props } from './types';
const Wave = ({ color }: Props) => (
  <Svg fill="none" height={16} viewBox="0 0 450 16" width={'100%'}>
    <Path
      clipRule="evenodd"
      d="M225 16H0C0 9 0 9 0 0C15.889 0 19.418 11.2941 37.2 11.2941C54.982 11.2941 59.111 0 75 0C90.889 0 94.418 11.2941 112.2 11.2941C129.982 11.2941 134.111 0 150 0C165.889 0 169.418 11.2941 187.2 11.2941C204.982 11.2941 209.111 0 225 0C224.966 9.8796 225 9.8796 225 16Z"
      fill={color}
      fillRule="evenodd"
    />
    <Path
      clipRule="evenodd"
      d="M450 16H225V0C240.889 0 245.018 11.2941 262.8 11.2941C280.582 11.2941 284.111 0 300 0C315.889 0 319.418 11.2941 337.2 11.2941C354.982 11.2941 359.111 0 375 0C390.889 0 394.418 11.2941 412.2 11.2941C429.982 11.2941 434.111 0 450 0C450 8.5 450 8.5 450 16Z"
      fill={color}
      fillRule="evenodd"
    />
  </Svg>
);
export default Wave;
