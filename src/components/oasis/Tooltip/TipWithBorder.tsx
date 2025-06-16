import { colors, dimensions } from '@foundation';
import Svg, { Line, Polygon } from 'react-native-svg';
import { TipWithBorderProps } from './types';

const TipWithBorder = ({
  color = colors.background.tidalGreen,
  borderColor,
  borderWidth,
  size = dimensions[3],
  tipPosition = 'up',
}: TipWithBorderProps) => {
  const points =
    tipPosition === 'down'
      ? `${size / 2},${size} 0,0 ${size},0`
      : `${size / 2},0 0,${size} ${size},${size}`;

  return (
    <Svg height={size} width={size}>
      <Polygon fill={color} points={points} />
      <Line
        stroke={borderColor}
        strokeWidth={borderWidth}
        x1={size / 2}
        x2={0}
        y1={tipPosition === 'down' ? size : 0}
        y2={tipPosition === 'down' ? 0 : size}
      />
      <Line
        stroke={borderColor}
        strokeWidth={borderWidth}
        x1={size / 2}
        x2={size}
        y1={tipPosition === 'down' ? size : 0}
        y2={tipPosition === 'down' ? 0 : size}
      />
    </Svg>
  );
};

export default TipWithBorder;
