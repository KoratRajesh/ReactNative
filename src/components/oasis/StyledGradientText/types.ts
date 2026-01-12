import type { StyleProp, TextStyle } from 'react-native';
import { textVariants } from '@foundation';

export interface Props {
  children: string;
  colors: string[];
  start?: { x: number; y: number };
  end?: { x: number; y: number };
  variant?: keyof typeof textVariants;
  style?: StyleProp<TextStyle>;
  numberOfLines?: number;
}
