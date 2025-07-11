import { textVariants } from '@foundation';
import { ColorValue, TextStyle } from 'react-native';

export type Props = {
  text: string;
  coloredWords: string[];
  color: ColorValue;
  normalColor?: ColorValue;
  style?: TextStyle;
  variant?: keyof typeof textVariants;
  colorVariant?: keyof typeof textVariants;
  backgroundColor?: ColorValue;
  exactMatch?: boolean;
  numberOfLines?: number;
};
