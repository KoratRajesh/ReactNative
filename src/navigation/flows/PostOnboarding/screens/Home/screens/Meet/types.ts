import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { CompositeScreenProps } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import type { PostOnboardingFlowStackParamList } from '../../../../types';
import type { HomeScreenTabParamList } from '../../types';

export type Props = CompositeScreenProps<
  BottomTabScreenProps<HomeScreenTabParamList, 'Meet'>,
  NativeStackScreenProps<PostOnboardingFlowStackParamList>
>;

export type NavigationProp = Props['navigation'];

export const ClickedCuratedNotifyMe = {
  clicked: true,
};

export type MeetEmptyStateProps = {
  onPressCall: (type: 'ideal_match' | 'about_me') => void;
  onPressChat: (type: 'ideal_match' | 'about_me') => void;
  isShowIdealMatch: boolean;
  isShowAboutMe: boolean;
  isAnyAboutMeData: boolean;
  isAnyIdealMatchData: boolean;
  onSelectChip?: (type: 'ideal_match' | 'about_me') => void;
  matchmakerTextVariant: string;
};

export type MatchMakerFeedbackReason =
  | "This doesn't sound like me"
  | 'I never said this'
  | 'This feels too personal to show'
  | 'Not useful for matching'
  | 'Others';
