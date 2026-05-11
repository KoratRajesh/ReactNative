import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { CompositeScreenProps } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { HomeScreenTabParamList } from '../../types';
import { PostOnboardingFlowStackParamList } from '@navigation/flows/PostOnboarding/types';
import { GratificationMeta } from '@api/v3/matches/types';

type Props = CompositeScreenProps<
  BottomTabScreenProps<HomeScreenTabParamList, 'Shortcut'>,
  NativeStackScreenProps<PostOnboardingFlowStackParamList>
>;

type ShortcutScreenNavigationProp = Props['navigation'];

export type { ShortcutScreenNavigationProp, Props };

export interface IntroProps {
  matchAvailable: boolean;
  canScheduleReminder: boolean;
  isShortcutMinPostsInteracted: boolean;
  shortcutPlanOptions: string;
  showBoost: boolean;
}

export interface GratificationViewProps {
  gratificationMeta: GratificationMeta[];
  onPressGratification: () => void;
}

export const ShortcutNudgeModalInfo = {
  hasShownNudge: false,
};

export const UserClickedNotifyMe = {
  clicked: false,
};
