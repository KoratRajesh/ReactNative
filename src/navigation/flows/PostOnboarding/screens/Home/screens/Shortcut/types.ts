import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { CompositeScreenProps } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { HomeScreenTabParamList } from '../../types';
import { PostOnboardingFlowStackParamList } from '@navigation/flows/PostOnboarding/types';

type Props = CompositeScreenProps<
  BottomTabScreenProps<HomeScreenTabParamList, 'Shortcut'>,
  NativeStackScreenProps<PostOnboardingFlowStackParamList>
>;

type ShortcutScreenNavigationProp = Props['navigation'];

export type { ShortcutScreenNavigationProp, Props };

export interface IntroProps {
  matchAvailable: boolean;
  canScheduleReminder: boolean;
  isEligibleForShortcut: boolean;
}
