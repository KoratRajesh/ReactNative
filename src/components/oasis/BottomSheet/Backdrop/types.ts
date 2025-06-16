import type { BottomSheetBackdropProps } from '@gorhom/bottom-sheet';

export interface Props extends BottomSheetBackdropProps {
  opacity?: number;
  pressBehaviour?: 'close' | 'collapse' | 'none';
}
