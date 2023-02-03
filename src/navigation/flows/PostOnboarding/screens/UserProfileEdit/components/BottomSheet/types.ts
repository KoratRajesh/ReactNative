import { ReactElement } from 'react';
import { BottomSheetModalProps } from '@gorhom/bottom-sheet';

export interface Props extends Omit<BottomSheetModalProps, 'snapPoints'> {
  children: ReactElement;
  snapPoints?: (number | string)[];
}
