import { Gender } from '@types';
import type { ReactNode } from 'react';
import type { ViewStyle } from 'react-native';

export interface Props {
  age: number;
  children?: ReactNode;
  name: string;
  pronouns?: string[];
  style?: ViewStyle;
  gender?: Gender;
  isVerified: boolean;
  onClickVerifiedBadge?: () => void;
  distance?: number;
  isPokeProfile?: boolean;
  showActiveStatus: boolean;
}
