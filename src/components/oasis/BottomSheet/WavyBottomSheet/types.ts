import type { ReactNode } from 'react';
import type { WavyTopContainerProps } from '../../WavyTopContainer';

export interface Props {
  children: ReactNode;
  isVisible?: boolean;
  style?: WavyTopContainerProps['style'];
}
