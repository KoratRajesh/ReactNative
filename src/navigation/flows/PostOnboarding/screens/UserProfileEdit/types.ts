import { NativeStackScreenProps } from '@react-navigation/native-stack';

import { PostOnboardingFlowStackParamList } from '../../types';

export type Props = NativeStackScreenProps<
  PostOnboardingFlowStackParamList,
  'UserProfileEdit'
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
