import { ReactElement } from 'react';
import { BottomSheetModal, BottomSheetModalProps } from '@gorhom/bottom-sheet';

export interface Props extends Omit<BottomSheetModalProps, 'snapPoints'> {
  children: ReactElement;
  snapPoints?: (number | string)[];
}

export type Ref = BottomSheetModal;
