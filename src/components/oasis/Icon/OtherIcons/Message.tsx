import * as React from 'react';
import Svg, { Path, Rect } from 'react-native-svg';
import { Props } from '../types';
import { colors } from '@foundation';
const MessageIcon = ({
  fillColor = colors.primary.blueShadesBlue_0,
}: Props) => (
  <Svg fill="none" height={16} viewBox="0 0 16 16" width={16}>
    <Path
      d="M1.99619 10.3205C1.99872 10.3265 2.00073 10.3324 2.00233 10.3387C2.22806 11.2246 2.65013 12.8958 1.82301 13.934C1.7145 14.0703 1.77626 14.3059 1.94652 14.3425L1.94999 14.3433C2.84287 14.5352 3.90905 14.7643 5.14855 13.6149C5.20993 13.558 5.30017 13.5421 5.37645 13.5766C6.7108 14.1797 8.15431 14.4139 9.5828 14.062C11.0565 13.699 12.3541 12.8409 13.25 11.6368C14.1459 10.4327 14.5835 8.95869 14.4868 7.47091C14.3902 5.98312 13.7653 4.57558 12.7208 3.49284C11.6763 2.4101 10.2782 1.72059 8.76943 1.54412C7.26064 1.36765 5.73651 1.71536 4.46186 2.52685C3.18721 3.33833 2.24261 4.56231 1.79216 5.9861C1.34172 7.40989 1.41391 8.94352 1.99619 10.3205Z"
      fill={fillColor}
      stroke="#FAFFEB"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={1.2}
    />
    <Rect
      fill="#FAFFEB"
      height={1.2}
      rx={0.6}
      width={6.2}
      x={4.68805}
      y={6.49902}
    />
    <Rect
      fill="#FAFFEB"
      height={1.2}
      rx={0.6}
      width={4}
      x={4.68805}
      y={9.01538}
    />
  </Svg>
);
export default React.memo(MessageIcon);
