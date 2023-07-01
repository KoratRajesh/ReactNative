import type {
  ForwardRefExoticComponent,
  ReactNode,
  RefAttributes,
} from 'react';

import type { MemeSwipeableItem } from '@types';
import { BottomSheetModalMethods } from '@gorhom/bottom-sheet/lib/typescript/types';

export interface Props {
  children: ReactNode;
  SheetComponent: ForwardRefExoticComponent<
    {
      data?: MemeSwipeableItem | null;
      onDismiss: () => void;
    } & RefAttributes<BottomSheetModalMethods>
  >;
}
