import { Animated } from 'react-native';
import { Community } from '@hooks';
export type Props = {
  navigateToPrevScreen: () => void;
  onPressMoreOptions: () => void;
  height: Animated.Value;
  communityData?: Community;
  onPressHeader: () => void;
};

export type CommunityHeaderRef = {
  openEditModal: () => void;
};
