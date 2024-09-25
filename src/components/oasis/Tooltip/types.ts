import type { ReactElement } from 'react';
import type { ColorValue } from 'react-native';

import colorSchemes from './colorSchemes';
import { textVariants } from '@foundation';

export interface Props {
  colorScheme?: keyof typeof colorSchemes;
  heading?: string;
  headingIcon?: ReactElement;
  label?: string;
  tipPosition?: 'down' | 'up';
  tipXOffset?: number;
  size?: 'sm' | 'lg';
  textCentered?: boolean;
  textVariant?: keyof typeof textVariants;
}

export interface TipProps {
  color: ColorValue;
  size?: number;
}
