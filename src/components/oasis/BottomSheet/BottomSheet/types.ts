import type { ReactElement } from 'react';
import type {
  BottomSheetModal,
  BottomSheetModalProps,
} from '@gorhom/bottom-sheet';

export interface Props extends Omit<BottomSheetModalProps, 'snapPoints'> {
  backdropOpacity?: number;
  children: ReactElement;
  snapPoints?: (number | string)[];
  pressBehaviour?: 'close' | 'collapse' | 'none';
  paddingBottom?: number;
  autoClose?: boolean;
  disableBottomPadding?: boolean;
  gradientColors?: string[];
  gradientLocations?: number[];
}

export type Ref = BottomSheetModal;
