import { ReactNode } from 'react';
import { ViewStyle } from 'react-native';

import { InnerShadowViewProps } from '../ShadowView';

export interface Props extends InnerShadowViewProps {
  children: ReactNode;
  message?: string;
  wrapperStyle?: ViewStyle;
}
