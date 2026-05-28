import Animated from 'react-native-reanimated';
import { JSX } from 'react';

export interface Props {
  data: {
    photoUrl: string;
    contentBlurhash: string;
    photoId?: number;
    caption?: string;
    isBlurred?: boolean;
  }[];
  otherUserId: number;
  ownerName: string;
  variant: 'blue' | 'green';
  onSnapToIndex?: (index: number) => void;
  matchType?: 'pending' | 'schmooze';
  likeSectionButton?: (id: number) => JSX.Element;
  onPressPhoto?: (index: number) => void;
  isPokeProfile?: boolean;
  onAddPhotosQuickly?: () => void;
  onAddPhotos?: () => void;
  otherUserName: string;
  showReplyButton?: boolean;
}

export type PaginationProps = {
  index: number;
  length: number;
  animValue: Animated.SharedValue<number>;
};
