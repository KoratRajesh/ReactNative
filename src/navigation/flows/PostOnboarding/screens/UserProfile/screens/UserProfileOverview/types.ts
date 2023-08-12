import { PostOnboardingFlowStackParamList } from '@navigation/flows/PostOnboarding/types';
import { CompositeScreenProps } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { UserProfileScreenStackParamList } from '../../types';

export type Props = CompositeScreenProps<
  NativeStackScreenProps<
    UserProfileScreenStackParamList,
    'UserProfileOverview'
  >,
  NativeStackScreenProps<PostOnboardingFlowStackParamList>
>;

export type NavigationProp = Props['navigation'];
