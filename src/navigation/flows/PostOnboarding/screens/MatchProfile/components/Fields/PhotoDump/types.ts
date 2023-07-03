import { UserMedia } from '@types';
import Animated from 'react-native-reanimated';

export interface Props {
  data: UserMedia[];
  ownerName: string;
}

export type PaginationProps = {
  index: number;
  length: number;
  animValue: Animated.SharedValue<number>;
};
