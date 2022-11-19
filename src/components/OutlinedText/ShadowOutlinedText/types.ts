import { OutlinedTextProps } from '../OutlinedText';

import { typographyShadows } from '@foundation';

export interface Props extends OutlinedTextProps {
  shadowVariant?: keyof typeof typographyShadows;
}
