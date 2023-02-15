import type { ReactNode } from 'react';

export interface Props {
  children: ReactNode;
  swipeCutoffX: number;
  swipeCutoffY: number;
}

export interface GradientOverlayProps {
  children: ReactNode;
  colors: string[];
  end: number;
  start: number;
}
