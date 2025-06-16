import type { ReactNode } from 'react';
import type { ViewStyle } from 'react-native';

export interface Props {
  children: ReactNode;
  style?: ViewStyle;
  onLongPress?: () => void;
  onSwipe?: () => void;
  isAIBotChatroom?: boolean;
}
