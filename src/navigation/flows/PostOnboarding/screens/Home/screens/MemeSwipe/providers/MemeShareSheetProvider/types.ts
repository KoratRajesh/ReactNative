import type {
  ForwardRefExoticComponent,
  ReactNode,
  RefAttributes,
} from 'react';

import { BottomSheetModalMethods } from '@gorhom/bottom-sheet/lib/typescript/types';

export type ShareableItem = {
  id: number;
  type: 'image' | 'video';
  shareUrl: string;
};
export interface Props {
  children: ReactNode;
  SheetComponent: ForwardRefExoticComponent<
    {
      data?: ShareableItem | null;
      onDismiss: () => void;
      onPreAddToMyProfile?: () => void;
      onPressInfo?: () => void;
    } & RefAttributes<BottomSheetModalMethods>
  >;
  onPreAddToMyProfile?: () => void;
  onPressInfo?: () => void;
}
