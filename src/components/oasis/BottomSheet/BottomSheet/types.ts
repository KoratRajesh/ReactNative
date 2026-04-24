import type { ReactElement } from 'react';
import type { BottomSheetModalProps } from '@gorhom/bottom-sheet';
import type { BottomSheetModalMethods } from '@gorhom/bottom-sheet/lib/typescript/types';

export interface Props extends Omit<BottomSheetModalProps, 'snapPoints'> {
  backdropOpacity?: number;
  children: ReactElement;
  snapPoints?: (number | string)[];
  pressBehaviour?: 'close' | 'collapse' | 'none';
  paddingBottom?: number;
  autoClose?: boolean;
  disableBottomPadding?: boolean;
  elevation?: number;
}

export type Ref = BottomSheetModalMethods;
