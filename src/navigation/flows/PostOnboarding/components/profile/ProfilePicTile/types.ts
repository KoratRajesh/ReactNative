import type { ReactNode } from 'react';

export interface Props {
  children?: ReactNode;
  url: string;
  openUgcSheet: () => void;
  showUGCBadge: boolean;
}
