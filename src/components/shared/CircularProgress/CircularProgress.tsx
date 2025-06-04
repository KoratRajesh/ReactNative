import { colors } from '@foundation';
import { ensurePositiveFontSize } from '@utils';
import { View } from 'react-native';
import { Svg, Circle, Text } from 'react-native-svg';

const PROGRESS_COLOR = '#042337';

const CircularProgress = ({
  size = 100,
  percentage = 0,
  progressColor = PROGRESS_COLOR,
  emptyColor = '#92CCF3',
  strokeWidth = 10,
  availableItems = '0',
  fontSize = 16,
  fill = 'transparent',
}) => {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const progressValue = (circumference * percentage) / 100;

  return (
    <View>
      <Svg height={size} width={size}>
        <Circle
          cx={size / 2}
          cy={size / 2}
          fill={fill}
          r={radius}
          stroke={emptyColor}
          strokeWidth={strokeWidth}
        />
        <Circle
          cx={size / 2}
          cy={size / 2}
          fill="transparent"
          r={radius}
          stroke={progressColor}
          strokeDasharray={[progressValue, circumference]}
          strokeLinecap={'round'}
          strokeWidth={strokeWidth}
          transform={`rotate(${-90} ${size / 2} ${size / 2})`}
        />
        <Text
          alignmentBaseline="middle"
          fill={colors.primary.yaleBlue}
          fontFamily="GT-Maru-Medium"
          fontSize={ensurePositiveFontSize(fontSize, 16)}
          textAnchor="middle"
          x={size / 2}
          y={size / 2 + 1}
        >
          {availableItems}
        </Text>
      </Svg>
    </View>
  );
};

export default CircularProgress;
