import Svg, { Path } from 'react-native-svg';
import { Props } from '../types';
import { View } from 'react-native';
import { colors, dimensions } from '@foundation';

const FaqIcon = ({
  color = colors.primary.yaleBlue,
  size = dimensions[4],
}: Props) => {
  return (
    <View style={{ aspectRatio: 1, width: size }}>
      <Svg fill="none" height="100%" viewBox="0 0 13 15" width="100%">
        <Path
          d="M4.87547 13.4272H2.0249C1.64689 13.4272 1.28436 13.277 1.01707 13.0097C0.749773 12.7424 0.599609 12.3799 0.599609 12.0019V2.0249C0.599609 1.64689 0.749773 1.28436 1.01707 1.01707C1.28436 0.749773 1.64689 0.599609 2.0249 0.599609H4.87547"
          stroke={color}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.2}
        />
        <Path
          d="M8.63672 10.5776L12.1999 7.01439L8.63672 3.45117"
          stroke={color}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.2}
        />
        <Path
          d="M12.1988 7.01367H4.44727"
          stroke={color}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.2}
        />
      </Svg>
    </View>
  );
};
export default FaqIcon;
