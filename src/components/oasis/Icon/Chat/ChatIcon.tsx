import Svg, { Path, Rect } from 'react-native-svg';
import { Props } from '../types';
import { colors } from '@foundation';
import React from 'react';

const ChatIcon = ({ color = colors.primary.yaleBlue, size = 20 }: Props) => {
  return (
    <Svg fill="none" height={size} viewBox="0 0 20 20" width={size}>
      <Path
        d="M2.495 12.9l.005.012c.281 1.104.816 3.203-.221 4.506-.136.17-.059.465.154.51l.005.001c1.116.24 2.448.527 3.998-.91a.262.262 0 01.285-.048c1.668.754 3.472 1.046 5.258.607a8.134 8.134 0 004.584-3.032 7.865 7.865 0 001.546-5.207A7.9 7.9 0 0015.9 4.366a8.182 8.182 0 00-4.939-2.436 8.25 8.25 0 00-5.385 1.228A7.99 7.99 0 002.24 7.483a7.832 7.832 0 00.255 5.418z"
        stroke={color}
        strokeWidth={1.6}
      />
      <Rect
        fill={color}
        height={1.50003}
        rx={0.750015}
        width={7.75015}
        x={5.86035}
        y={8.1239}
      />
      <Rect
        fill={color}
        height={1.50003}
        rx={0.750015}
        width={5.0001}
        x={5.86035}
        y={11.269}
      />
    </Svg>
  );
};

export default React.memo(ChatIcon);
