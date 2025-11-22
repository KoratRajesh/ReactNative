import { MatchActionType } from '@types';
import type { ReactNode } from 'react';

export interface Props {
  avatarUrl: string;
  name: string;
  rightButton?: ReactNode;
  onBackPress: () => void;
  onProfilePress?: () => void;
  matchtype?: MatchActionType;
}
