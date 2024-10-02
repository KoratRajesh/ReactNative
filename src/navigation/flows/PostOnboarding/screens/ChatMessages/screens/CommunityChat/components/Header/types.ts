import { Community } from '@hooks';
import { Animated } from 'react-native';
export type Props = {
  navigateToPrevScreen: () => void;
  onPressMoreOptions: () => void;
  height: Animated.Value;
  communityData?: Community;
};

export type CommunityHeaderRef = {
  openEditModal: () => void;
};
