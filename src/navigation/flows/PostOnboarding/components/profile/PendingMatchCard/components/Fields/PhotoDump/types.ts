import Animated from 'react-native-reanimated';

export interface Props {
  data: {
    photoUrl: string;
    contentBlurhash: string;
  }[];
  otherUserId: number;
  ownerName: string;
  variant: 'blue' | 'green';
  onSnapToIndex?: (index: number) => void;
  matchType?: 'pending' | 'schmooze';
}

export type PaginationProps = {
  index: number;
  length: number;
  animValue: Animated.SharedValue<number>;
};
