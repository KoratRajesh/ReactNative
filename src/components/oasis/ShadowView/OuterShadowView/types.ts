import { ReactNode } from 'react';
import { ViewStyle } from 'react-native';

import { outerShadows } from '@foundation';

export interface Props {
  borderRadius?: number;
  boxStyle?: Omit<ViewStyle, 'borderRadius'>;
  children?: ReactNode;
  shadowVariant?: keyof typeof outerShadows;
  wrapperStyle?: Omit<ViewStyle, 'borderRadius'>;
}
