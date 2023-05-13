import type { ReactNode } from 'react';
import type { ImageSourcePropType } from 'react-native';

export interface Props {
  bgSource?: ImageSourcePropType;
  children?: ReactNode;
  colors?: string[];
  showBgImage?: boolean;
}
