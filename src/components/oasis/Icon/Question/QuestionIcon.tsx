import Svg, { G, Path, Ellipse, Defs, ClipPath, Rect } from 'react-native-svg';
import { Props } from '../types';
import { View } from 'react-native';
import { colors, dimensions } from '@foundation';

const QuestionIcon = ({
  color = colors.typography.blueDisabled_2,
  size = dimensions[4],
}: Props) => {
  return (
    <View style={{ aspectRatio: 1, width: size }}>
      <Svg fill="none" height="100%" viewBox="0 0 16 16" width="100%">
        <G clipPath="url(#clip0_1893_45317)">
          <Path
            d="M7.9873 15.0126C11.8603 15.0126 15 11.8729 15 7.99987C15 4.12687 11.8603 0.987182 7.9873 0.987182C4.1143 0.987182 0.97461 4.12687 0.97461 7.99987C0.97461 11.8729 4.1143 15.0126 7.9873 15.0126Z"
            stroke={color}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.6}
          />
          <Path
            d="M5.90479 5.85389C5.90479 3.25308 11.1301 3.25308 10.18 6.72081C9.85442 7.9092 7.80488 7.57218 7.80488 8.44213C7.80488 9.31208 7.80488 9.65327 7.80488 9.65327"
            stroke={color}
            strokeLinecap="round"
            strokeWidth={1.3172}
          />
          <Ellipse
            cx={7.8648}
            cy={12.0228}
            rx={0.768369}
            ry={0.768369}
            stroke={color}
          />
        </G>
        <Defs>
          <ClipPath id="clip0_1893_45317">
            <Rect fill="white" height={16} width={16} />
          </ClipPath>
        </Defs>
      </Svg>
    </View>
  );
};
export default QuestionIcon;
