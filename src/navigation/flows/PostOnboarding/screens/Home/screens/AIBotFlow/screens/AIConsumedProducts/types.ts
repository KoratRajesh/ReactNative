import { CompositeScreenProps } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AIBotFlowStackParamList } from '../../types';
import { PostOnboardingFlowStackParamList } from '@navigation/flows/PostOnboarding/types';

export type Props = CompositeScreenProps<
  NativeStackScreenProps<AIBotFlowStackParamList, 'AIConsumedProducts'>,
  NativeStackScreenProps<PostOnboardingFlowStackParamList>
>;
