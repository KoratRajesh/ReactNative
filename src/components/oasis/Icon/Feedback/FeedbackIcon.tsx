import Svg, { Path } from 'react-native-svg';
import { Props } from '../types';
import { View } from 'react-native';
import { colors } from '@foundation';
import React from 'react';

const FeedbackIcon = ({ color = colors.common.white, size = 17 }: Props) => {
  return (
    <View style={{ aspectRatio: 1, width: size }}>
      <Svg fill="none" height="100%" viewBox="0 0 17 17" width="100%">
        <Path
          d="M3.56706 13.5332H9.30696C9.34516 13.5332 9.38152 13.5496 9.40683 13.5782L11.5273 15.9753C11.8493 16.3393 12.4506 16.1181 12.46 15.6321L12.4979 13.664C12.4992 13.5913 12.5585 13.5332 12.6312 13.5332H13.4337C14.9065 13.5332 16.1004 12.3393 16.1004 10.8665V4.19987C16.1004 2.72711 14.9065 1.5332 13.4337 1.5332H3.56706C2.0943 1.5332 0.900391 2.72711 0.900391 4.19987V10.8665C0.900391 12.3393 2.0943 13.5332 3.56706 13.5332Z"
          stroke={color}
          strokeWidth={1.6}
        />
        <Path
          d="M12.1646 5.22912C12.2372 5.15648 12.3235 5.09886 12.4184 5.05955C12.5133 5.02023 12.615 5 12.7177 5C12.8205 5 12.9222 5.02023 13.0171 5.05955C13.112 5.09886 13.1982 5.15648 13.2709 5.22912C13.3435 5.30176 13.4011 5.388 13.4405 5.48291C13.4798 5.57782 13.5 5.67954 13.5 5.78227C13.5 5.885 13.4798 5.98672 13.4405 6.08163C13.4011 6.17654 13.3435 6.26277 13.2709 6.33541L10.0212 9.58514L8.5 10L8.91486 8.47885L12.1646 5.22912Z"
          stroke={color}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <Path
          d="M3.5 10.4668H6.89996"
          stroke={color}
          strokeLinecap="round"
          strokeWidth={1.2}
        />
      </Svg>
    </View>
  );
};
export default React.memo(FeedbackIcon);
