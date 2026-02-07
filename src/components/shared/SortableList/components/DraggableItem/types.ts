import { ReactNode } from 'react';
import { HandlerStateChangeEvent } from 'react-native-gesture-handler';
import Animated, { AnimatedRef, SharedValue } from 'react-native-reanimated';
import { Positions } from '../../config';

export interface Props {
  children: ReactNode; // the item that is being rendered
  positions: SharedValue<Positions>; // the positions [index map] of all the items
  id: string; // the item that is being dragged
  isEditingEnabled: boolean; // whether the user is allowed to edit the items
  onDragEnd: (diffs: Positions) => void; // callback when the drag ends
  scrollView: AnimatedRef<Animated.ScrollView>; // the scrollview that contains the items
  scrollY: SharedValue<number>; // the current scroll position
  onActivated?: (event: HandlerStateChangeEvent) => void; // callback when the drag is activated
  cardAspectRatio?: number;
  cardInRow?: number;
  horizontalPadding?: number;
  gap?: number;
  width?: number;
}
