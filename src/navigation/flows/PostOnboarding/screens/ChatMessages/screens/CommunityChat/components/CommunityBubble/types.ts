import type { DimensionValue, ViewStyle } from 'react-native';

import type { ReactNode } from 'react';
import { UserSentMessage } from '@types';

export interface Props {
  children: ReactNode;
  isSentBySelf: boolean;
  style?: ViewStyle;
  maxWidth?: DimensionValue | undefined;
  type: UserSentMessage['type'];
  username: string;
  isVerified: boolean;
  showDetails: boolean;
  userPhoto: string;
}

export type UsernameContainerProps = {
  username: string;
  isVerified: boolean;
  type: UserSentMessage['type'];
  isSentBySelf: boolean;
};
