import type { ReactNode } from 'react';
import type { ViewStyle } from 'react-native';

import type { outerShadows } from '@foundation';

export interface Props {
  borderRadius?: number;
  boxStyle?: Omit<ViewStyle, 'borderRadius'>;
  children?: ReactNode;
  shadowVariant?: keyof typeof outerShadows;
  wrapperStyle?: Omit<ViewStyle, 'borderRadius'>;
  borderWidth?: number;
}
