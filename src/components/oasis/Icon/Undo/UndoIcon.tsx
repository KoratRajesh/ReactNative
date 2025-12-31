import { Props } from '../types';
import { colors } from '@foundation';
import Svg, { Path } from 'react-native-svg';
import React from 'react';

const UndoIcon = ({ color = colors.primary.yaleBlue, size = 12 }: Props) => (
  <Svg fill="none" height={size} viewBox="0 0 25 25" width={size}>
    <Path
      d="M4.57744 21.525C3.90266 21.525 3.35564 22.072 3.35564 22.7468C3.35564 23.4216 3.90266 23.9686 4.57744 23.9686V22.7468V21.525ZM4.57744 22.7468V23.9686H15.7786V22.7468V21.525H4.57744V22.7468ZM15.7786 8.22485V7.00305H2.13574V8.22485V9.44666H15.7786V8.22485ZM23.0396 15.4858H24.2614C24.2614 10.8009 20.4635 7.00305 15.7786 7.00305V8.22485V9.44666C19.1139 9.44666 21.8178 12.1505 21.8178 15.4858H23.0396ZM15.7786 22.7468V23.9686C20.4635 23.9686 24.2614 20.1708 24.2614 15.4858H23.0396H21.8178C21.8178 18.8212 19.1139 21.525 15.7786 21.525V22.7468Z"
      fill={color}
    />
    <Path
      d="M8.45249 1.74561L1.83762 8.19992C1.78642 8.24988 1.78509 8.33179 1.83466 8.38338L8.12689 14.9324"
      stroke={color}
      strokeLinecap="round"
      strokeWidth={2.44361}
    />
  </Svg>
);
export default React.memo(UndoIcon);
