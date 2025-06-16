import type colorSchemes from './colorSchemes';
import type { textVariants } from '@foundation';

export interface Props {
  colorScheme?: keyof typeof colorSchemes;
  label: string;
  size?: 'sm' | 'md' | 'lg';
  fontVariant?: keyof typeof textVariants;
}
