import type { ReactNode } from 'react';
import type { ViewStyle } from 'react-native';
import { GestureStateChangeEvent } from 'react-native-gesture-handler';

export interface Props {
  children: ReactNode;
  style?: ViewStyle;
  onLongPress?: (e?: GestureStateChangeEvent<unknown>) => void;
  onSwipe?: () => void;
  isAIBotChatroom?: boolean;
  isDisabled?: boolean;
}
