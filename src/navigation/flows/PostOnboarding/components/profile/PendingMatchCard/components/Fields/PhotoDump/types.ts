import { UserMedia } from '@types';
import Animated from 'react-native-reanimated';

export interface Props {
  data: UserMedia[];
  otherUserId: number;
  ownerName: string;
  variant: 'blue' | 'green';
  onSnapToIndex?: (index: number) => void;
}

export type PaginationProps = {
  index: number;
  length: number;
  animValue: Animated.SharedValue<number>;
};
