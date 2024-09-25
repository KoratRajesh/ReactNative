import { UserSentMessage } from '@types';
import type { ReactNode } from 'react';
import type { DimensionValue, ViewStyle } from 'react-native';

export interface Props {
  children: ReactNode;
  isSentBySelf: boolean;
  style?: ViewStyle;
  maxWidth?: DimensionValue | undefined;
  type: UserSentMessage['type'];
  username: string;
  isVerified: boolean;
}

export type UsernameContainerProps = {
  username: string;
  isVerified: boolean;
};
