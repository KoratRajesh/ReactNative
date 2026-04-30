import type { TextProps } from 'react-native';
import type { textVariants } from '@foundation';

export interface Props extends TextProps {
  variant?: keyof typeof textVariants;
  gradientColors: string[];
  height?: number;
  isHorizontal?: boolean;
}
