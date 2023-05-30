import type { ReactElement } from 'react';
import type {
  BottomSheetModal,
  BottomSheetModalProps,
} from '@gorhom/bottom-sheet';

export interface Props extends Omit<BottomSheetModalProps, 'snapPoints'> {
  backdropOpacity?: number;
  children: ReactElement;
  maxHeight?: number;
  snapPoints?: (number | string)[];
}

export type Ref = BottomSheetModal;
