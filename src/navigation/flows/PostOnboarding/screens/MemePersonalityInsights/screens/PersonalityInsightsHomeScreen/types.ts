import { PostOnboardingFlowStackParamList } from '@navigation/flows/PostOnboarding/types';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { MpiScreenStackParamList } from '../../types';
import { CompositeScreenProps } from '@react-navigation/native';

export type Props = CompositeScreenProps<
  NativeStackScreenProps<
    MpiScreenStackParamList,
    'PersonalityInsightsHomeScreen'
  >,
  NativeStackScreenProps<PostOnboardingFlowStackParamList>
>;
