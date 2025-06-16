import type { ReactNode } from 'react';

export interface Props {
  icon?: ReactNode;
  label: string;
  imageUrl: string;
  variant?: 'experimental' | 'pending-match';
  background: 'white' | 'blue';
}
