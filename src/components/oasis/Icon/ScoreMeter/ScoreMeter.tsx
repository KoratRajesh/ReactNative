import { colors, dimensions } from '@foundation';
import { View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { Props } from '../types';
import React from 'react';

const ScoreMeter = ({
  color = colors.common.white,
  size = dimensions[4],
}: Props) => {
  return (
    <View style={{ aspectRatio: 1 / 1, width: size }}>
      <Svg fill="none" height="100%" viewBox="0 0 16 16" width="100%">
        <Path
          d="M15.6998 11.4795C15.6998 9.56998 14.9412 7.73863 13.591 6.38837C12.2407 5.03811 10.4094 4.27954 8.49981 4.27954C6.59025 4.27954 4.7589 5.03811 3.40864 6.38837C2.05837 7.73863 1.2998 9.56998 1.2998 11.4795"
          stroke={color}
          strokeWidth={1.4}
        />
        <Path
          d="M1.46191 10.8999H3.75691"
          stroke={color}
          strokeLinecap="round"
          strokeWidth={1.2}
        />
        <Path
          d="M13.0996 10.8999H15.3946"
          stroke={color}
          strokeLinecap="round"
          strokeWidth={1.2}
        />
        <Path
          d="M8.5 5.77954V4.35529"
          stroke={color}
          strokeLinecap="round"
          strokeWidth={1.2}
        />
        <Path
          d="M12.5498 7.53662L13.4549 6.63152"
          stroke={color}
          strokeLinecap="round"
          strokeWidth={1.2}
        />
        <Path
          d="M4.55664 7.53662L3.65154 6.63152"
          stroke={color}
          strokeLinecap="round"
          strokeWidth={1.2}
        />
        <Path
          d="M8.56543 11.0693C9.13994 11.0693 9.60546 11.5349 9.60547 12.1094C9.60547 12.6839 9.13994 13.1494 8.56543 13.1494C7.99092 13.1494 7.52539 12.6839 7.52539 12.1094C7.5254 11.5349 7.99093 11.0693 8.56543 11.0693Z"
          fill={color}
          stroke={color}
          strokeWidth={0.15}
        />
        <Path
          d="M10.0533 7.49996C10.1013 7.51569 10.142 7.54871 10.1668 7.59267C10.1915 7.63654 10.1985 7.68802 10.1873 7.7371L9.09703 12.5059L7.85917 12.0999L9.80496 7.61171C9.82496 7.56545 9.86196 7.52847 9.90791 7.50776C9.9538 7.48718 10.0055 7.48432 10.0533 7.49996Z"
          fill={color}
          stroke={color}
          strokeWidth={0.15}
        />
      </Svg>
    </View>
  );
};

export default React.memo(ScoreMeter);
