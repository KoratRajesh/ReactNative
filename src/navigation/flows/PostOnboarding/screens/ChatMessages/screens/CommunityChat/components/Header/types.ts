import { Animated } from 'react-native';
import { Community } from '@hooks';
export type Props = {
  navigateToPrevScreen: () => void;
  onPressMoreOptions: () => void;
  onPressHeading: () => void;
  height: Animated.Value;
  communityData?: Community;
};

export type CommunityHeaderRef = {
  openEditModal: () => void;
};
