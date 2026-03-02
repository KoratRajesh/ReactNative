import type { CompositeScreenProps } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import type {
  ProfileCompletionFieldType,
  UserProfileScreenStackParamList,
} from '../../types';
import type { PostOnboardingFlowStackParamList } from '../../../../types';

export type Props = CompositeScreenProps<
  NativeStackScreenProps<UserProfileScreenStackParamList, 'ProfileCompletion'>,
  NativeStackScreenProps<PostOnboardingFlowStackParamList>
>;

export type ProfileCompletionNavigationProp = Props['navigation'];

export type RenderedComponentProps = {
  field: ProfileCompletionFieldType;
};
