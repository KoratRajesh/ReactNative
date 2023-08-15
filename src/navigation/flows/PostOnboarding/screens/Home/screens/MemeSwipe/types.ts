import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { CompositeScreenProps } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import type { PostOnboardingFlowStackParamList } from '../../../../types';
import type { HomeScreenTabParamList } from '../../types';
import { Dispatch, SetStateAction } from 'react';

export const MemeSwipeActions = [
  'SCHMOOZE',
  'SNOOZE',
  'SHARE',
  'RELATE',
  'REPORT',
] as const;

export type MemeSwipeAction = typeof MemeSwipeActions[number];

export type Props = CompositeScreenProps<
  BottomTabScreenProps<HomeScreenTabParamList, 'MemeSwipe'>,
  NativeStackScreenProps<PostOnboardingFlowStackParamList>
>;

export type NavigationProp = Props['navigation'];

export interface ContentContainerProps {
  onMatchWidgetPress?: () => void;
}

export type ProviderSetter = Dispatch<SetStateAction<boolean>>;
