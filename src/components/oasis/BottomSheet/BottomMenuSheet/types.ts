import type { ReactNode } from 'react';
import type { BottomSheetModal } from '@gorhom/bottom-sheet';

export interface Props {
  backdropOpacity?: number;
  children: ReactNode;
  autoClose?: boolean;
}

export type Ref = BottomSheetModal;
