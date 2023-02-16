import type colorSchemes from './colorSchemes';

export interface Props {
  colorScheme?: keyof typeof colorSchemes;
  label: string;
  size?: 'sm' | 'md' | 'lg';
}
