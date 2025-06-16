import type { ColorValue } from 'react-native';

import type { Props as BaseProps } from '../types';

export interface Props extends BaseProps {
  fillColor?: ColorValue;
}

export interface IconPathsProps {
  color?: ColorValue;
  fillColor?: ColorValue;
  strokeWidth?: number;
}

export type AnimatedIconPathsProps = Omit<IconPathsProps, 'color'>;
