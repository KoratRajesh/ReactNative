import { ReactNode } from 'react';
import { ViewStyle } from 'react-native';

import { ShadowViewProps } from '@components/ShadowView';

export interface Props extends ShadowViewProps {
  children: ReactNode;
  message?: string;
  wrapperStyle?: ViewStyle;
}
