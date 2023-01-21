import { Ref } from 'react';
import { Text, TextProps, TextStyle } from 'react-native';

import { Typeface, textVariants } from '@foundation';

export interface Props extends TextProps {
  variant?: keyof typeof textVariants;
  style?: Omit<TextStyle, keyof Typeface | 'fontWeight' | 'fontVariant'>;
}

export interface AnimatedStyledTextProps extends Props {
  textRef?: Ref<Text>;
}
