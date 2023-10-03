import type { CompositeScreenProps } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import type { UserProfileScreenStackParamList } from '../../types';
import type { PostOnboardingFlowStackParamList } from '../../../../types';

export type Props = CompositeScreenProps<
  NativeStackScreenProps<UserProfileScreenStackParamList, 'UserProfileEdit'>,
  NativeStackScreenProps<PostOnboardingFlowStackParamList>
>;

export const EXTRA_PROFILE_SECTIONS = ['MUSIC', 'PROMPT', 'SHOWS'] as const;

export type ExtraProfileSection = typeof EXTRA_PROFILE_SECTIONS[number];

export type EditProfileNavigationProp = Props['navigation'];
