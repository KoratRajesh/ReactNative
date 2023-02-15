import { Ref } from 'react';
import { Text, TextProps } from 'react-native';

import { textVariants } from '@foundation';

export interface Props extends TextProps {
  variant?: keyof typeof textVariants;
}

export interface AnimatedStyledTextProps extends Props {
  textRef?: Ref<Text>;
}
