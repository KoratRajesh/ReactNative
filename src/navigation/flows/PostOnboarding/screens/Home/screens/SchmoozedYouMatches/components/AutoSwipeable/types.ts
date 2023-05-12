import type { ReactNode } from 'react';

export interface Props {
  children: ReactNode;
}

export interface Ref {
  swipe: (direction: 'left' | 'right') => void;
}
