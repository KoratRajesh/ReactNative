import { ReactNode } from 'react';

export interface GradientOverlayProps {
  children: ReactNode;
  colors: string[];
  end?: number;
  locations?: number[];
  start?: number;
}
