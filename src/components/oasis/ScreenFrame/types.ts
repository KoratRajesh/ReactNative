import { ReactNode } from 'react';
import { ImageSourcePropType } from 'react-native';

export interface Props {
  bgSource?: ImageSourcePropType;
  children?: ReactNode;
  colors?: string[];
}
