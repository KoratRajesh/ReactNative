import { UserSentMessage } from '@types';
import type { ReactNode } from 'react';
import type { DimensionValue, ViewStyle } from 'react-native';

export interface Props {
  children: ReactNode;
  isSentBySelf: boolean;
  style?: ViewStyle;
  maxWidth?: DimensionValue;
  type: UserSentMessage['type'];
}
