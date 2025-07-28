import { ReactNode } from 'react';

export type Props = {
  onClose: () => void;
  children: ReactNode;
  pageY: number;
};
