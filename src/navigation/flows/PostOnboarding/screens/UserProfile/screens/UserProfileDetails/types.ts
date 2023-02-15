import type { CompositeScreenProps } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import type { UserProfileScreenStackParamList } from '../../types';
import type { PostOnboardingFlowStackParamList } from '../../../../types';

export type Props = CompositeScreenProps<
  NativeStackScreenProps<UserProfileScreenStackParamList, 'UserProfileDetails'>,
  NativeStackScreenProps<PostOnboardingFlowStackParamList>
>;
