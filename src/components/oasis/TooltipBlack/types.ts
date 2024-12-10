import type { ReactElement } from 'react';
import type { ColorValue } from 'react-native';
import { textVariants } from '@foundation';
import colorSchemes from './colorSchemes';

export interface Props {
  colorScheme?: keyof typeof colorSchemes;
  heading?: string;
  trailingIcon?: ReactElement;
  label?: string;
  tipPosition?: 'down' | 'up';
  tipXOffset?: number;
  size?: 'sm' | 'lg';
  textCentered?: boolean;
  textVariant?: keyof typeof textVariants;
  tipSize?: number;
}

export interface TipProps {
  color: ColorValue;
  size?: number;
  tipPosition?: 'down' | 'up';
}
