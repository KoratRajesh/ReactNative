import { textVariants } from '@foundation';
import { ColorValue } from 'react-native';

export type Props = {
  text: string;
  highLightWords: string[];
  normalColor?: ColorValue;
  highLightColor?: ColorValue;
  variant?: keyof typeof textVariants;
};
