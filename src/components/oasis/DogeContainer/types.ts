import type { ReactNode } from 'react';
import type { ViewStyle } from 'react-native';

import type { InnerShadowViewProps } from '../ShadowView';

export interface Props extends InnerShadowViewProps {
  children: ReactNode;
  message?: string;
  wrapperStyle?: ViewStyle;
}
