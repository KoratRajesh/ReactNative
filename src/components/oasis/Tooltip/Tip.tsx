import { colors, dimensions } from '@foundation';

import type { TipProps } from './types';
import { Triangle } from '../../shapes';

const Tip = ({
  color = colors.background.tidalGreen,
  size = dimensions[3],
  tipPosition = 'up',
}: TipProps) => {
  return <Triangle color={color} position={tipPosition} size={size} />;
};

export default Tip;
