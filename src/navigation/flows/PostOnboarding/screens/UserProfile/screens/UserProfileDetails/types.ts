import { CompositeScreenProps } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';

import { UserProfileScreenStackParamList } from '../../types';
import { PostOnboardingFlowStackParamList } from '../../../../types';

export type Props = CompositeScreenProps<
  NativeStackScreenProps<UserProfileScreenStackParamList, 'UserProfileDetails'>,
  NativeStackScreenProps<PostOnboardingFlowStackParamList>
>;
