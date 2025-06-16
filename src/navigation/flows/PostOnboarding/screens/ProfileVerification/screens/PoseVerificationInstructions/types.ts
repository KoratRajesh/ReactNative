import { PostOnboardingFlowStackParamList } from '@navigation/flows/PostOnboarding/types';
import { CompositeScreenProps } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ProfileVerificationScreenStackParamList } from '../../types';

export type Props = CompositeScreenProps<
  NativeStackScreenProps<
    ProfileVerificationScreenStackParamList,
    'PoseVerificationInstructions'
  >,
  NativeStackScreenProps<PostOnboardingFlowStackParamList>
>;
