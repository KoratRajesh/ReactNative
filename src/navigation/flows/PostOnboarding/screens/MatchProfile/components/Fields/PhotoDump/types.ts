import Animated from 'react-native-reanimated';
export interface Props {
  data: { uri: string; contentBlurhash: string }[];
  ownerName: string;
  otherUserId: number;
}

export type PaginationProps = {
  index: number;
  length: number;
  animValue: Animated.SharedValue<number>;
};
