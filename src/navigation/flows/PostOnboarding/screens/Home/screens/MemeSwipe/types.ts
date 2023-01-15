import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { CompositeScreenProps } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';

import { PostOnboardingFlowStackParamList } from '../../../../types';
import { HomeScreenTabParamList } from '../../types';

export const MemeSwipeActions = [
  'SCHMOOZE',
  'SNOOZE',
  'SHARE',
  'BOOKMARK',
] as const;

export type MemeSwipeAction = typeof MemeSwipeActions[number];

export type Props = CompositeScreenProps<
  BottomTabScreenProps<HomeScreenTabParamList, 'MemeSwipe'>,
  NativeStackScreenProps<PostOnboardingFlowStackParamList>
>;
