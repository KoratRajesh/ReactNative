import { ReactElement } from 'react';
import { SharedValue } from 'react-native-reanimated';
import { HandlerStateChangeEvent } from 'react-native-gesture-handler';
import { Positions } from './config';

export interface Props {
  children: ReactElement<{ id: string }>[];
  isEditingEnabled: boolean;
  onDragEnd: (diff: Positions) => void;
  positions: SharedValue<Positions>;
  onActivated?: (event: HandlerStateChangeEvent) => void;
  cardAspectRatio?: number;
  cardInRow?: number;
  horizontalPadding?: number;
  gap?: number;
  width?: number;
  keyboardShouldPersistTaps?: 'always' | 'never' | 'handled';
}
