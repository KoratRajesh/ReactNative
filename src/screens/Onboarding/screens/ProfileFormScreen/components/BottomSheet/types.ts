import { WavyTopContainerProps } from '@components';
import { ReactNode } from 'react';

export interface Props {
  children: ReactNode;
  isVisible?: boolean;
  style?: WavyTopContainerProps['style'];
}
