import { PostOnboardingFlowStackParamList } from '@navigation/flows/PostOnboarding/types';
import { CompositeScreenProps } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { DeleteFlowStackParamList } from '../../types';

export type Props = CompositeScreenProps<
  NativeStackScreenProps<DeleteFlowStackParamList, 'FreshStartLoader'>,
  NativeStackScreenProps<PostOnboardingFlowStackParamList>
>;
