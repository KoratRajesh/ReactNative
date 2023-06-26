import type { ReactNode } from 'react';

export interface Props {
  icon?: ReactNode;
  label: string;
  imageUrl: string;
  variant?: 'v1' | 'experimental' | 'pending-match' | 'match-profile';
}
