import type {
  ForwardRefExoticComponent,
  ReactNode,
  RefAttributes,
} from 'react';

import type { Bookmark, MemeSwipeableItem } from '@types';
import { BottomSheetModalMethods } from '@gorhom/bottom-sheet/lib/typescript/types';

export interface Props {
  children: ReactNode;
  SheetComponent: ForwardRefExoticComponent<
    {
      data?: MemeSwipeableItem | Bookmark | null;
      onDismiss: () => void;
    } & RefAttributes<BottomSheetModalMethods>
  >;
}
