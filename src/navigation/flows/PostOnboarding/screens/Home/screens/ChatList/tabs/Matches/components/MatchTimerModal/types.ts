import { ReactNode } from 'react';

export type Props = {
  onClose: () => void;
  children: ReactNode;
  listCoordinates: {
    pageX: number;
    pageY: number;
  };
};
