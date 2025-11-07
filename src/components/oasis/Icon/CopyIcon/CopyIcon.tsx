import { colors } from '@foundation';
import React from 'react';
import Svg, { Path } from 'react-native-svg';

const CopyIcon = ({
  color = colors.typography.vampireBlack,
  strokeWidth = 1.6,
  size = 20,
}) => {
  return (
    <Svg fill="none" height={size} viewBox="0 0 20 20" width={size}>
      <Path
        d="M16.667 7.5h-7.5c-.92 0-1.667.746-1.667 1.667v7.5c0 .92.746 1.666 1.667 1.666h7.5c.92 0 1.666-.746 1.666-1.666v-7.5c0-.92-.746-1.667-1.666-1.667z"
        stroke={color}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={strokeWidth}
      />
      <Path
        d="M5.012 13.5h-.833a1.667 1.667 0 01-1.667-1.666v-7.5a1.667 1.667 0 011.667-1.667h6.877a1.667 1.667 0 011.667 1.667v.833"
        stroke={color}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={strokeWidth}
      />
    </Svg>
  );
};

export default React.memo(CopyIcon);
