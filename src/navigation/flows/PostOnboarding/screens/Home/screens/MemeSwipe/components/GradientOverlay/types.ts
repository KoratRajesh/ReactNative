import { ReactNode } from 'react';

export interface GradientOverlayProps {
  children: ReactNode;
  colors: string[];
  end: number;
  start: number;
}
