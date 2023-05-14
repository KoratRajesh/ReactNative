import type { ReactNode } from 'react';
import type { BottomSheetModal } from '@gorhom/bottom-sheet';

export interface Props {
  children: ReactNode;
  opacity?: number | undefined;
}

export type Ref = BottomSheetModal;
