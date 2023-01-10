import { ReactNode } from 'react';

export interface Props {
  children: ReactNode;
  color: string;
  onPress?: () => void;
}
