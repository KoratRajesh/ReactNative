import type { ReactElement } from 'react';
import type {
  BottomSheetModal,
  BottomSheetModalProps,
} from '@gorhom/bottom-sheet';

export interface Props extends Omit<BottomSheetModalProps, 'snapPoints'> {
  children: ReactElement;
  snapPoints?: (number | string)[];
  maxHeight?: number | undefined;
}

export type Ref = BottomSheetModal;
