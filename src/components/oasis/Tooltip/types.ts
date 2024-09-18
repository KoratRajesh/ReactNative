import type { ReactElement } from 'react';
import type { ColorValue } from 'react-native';

import colorSchemes from './colorSchemes';

export interface Props {
  colorScheme?: keyof typeof colorSchemes;
  heading?: string;
  headingIcon?: ReactElement;
  label?: string;
  tipPosition?: 'down' | 'up';
  tipXOffset?: number;
  size?: 'sm' | 'lg';
  textCentered?: boolean;
}

export interface TipProps {
  color: ColorValue;
  size?: number;
}
