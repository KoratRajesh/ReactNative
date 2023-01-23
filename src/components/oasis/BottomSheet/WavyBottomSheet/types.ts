import { ReactNode } from 'react';
import { WavyTopContainerProps } from '../../WavyTopContainer';

export interface Props {
  children: ReactNode;
  isVisible?: boolean;
  style?: WavyTopContainerProps['style'];
}
