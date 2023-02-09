import { CompositeScreenProps } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';

import { UserProfileScreenStackParamList } from '../../types';
import { PostOnboardingFlowStackParamList } from '../../../../types';

export type Props = CompositeScreenProps<
  NativeStackScreenProps<UserProfileScreenStackParamList, 'UserProfileEdit'>,
  NativeStackScreenProps<PostOnboardingFlowStackParamList>
>;

export const EXTRA_PROFILE_SECTIONS = [
  'MEMES',
  'MUSIC',
  'PHOTOS',
  'PROMPT',
  'SCHOOL',
  'WATCHLIST',
  'WORK',
] as const;

export type ExtraProfileSection = typeof EXTRA_PROFILE_SECTIONS[number];
