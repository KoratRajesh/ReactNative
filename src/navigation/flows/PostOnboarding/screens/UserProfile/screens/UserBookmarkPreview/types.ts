import { CompositeScreenProps } from '@react-navigation/native';
import { UserProfileScreenStackParamList } from '../../types';
import { PostOnboardingFlowStackParamList } from '@navigation/flows/PostOnboarding/types';
import { NativeStackScreenProps } from '@react-navigation/native-stack';

export type Props = CompositeScreenProps<
  NativeStackScreenProps<
    UserProfileScreenStackParamList,
    'UserProfileBookmarksPreview'
  >,
  NativeStackScreenProps<PostOnboardingFlowStackParamList>
>;
