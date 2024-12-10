import { PostOnboardingFlowStackParamList } from '@navigation/flows/PostOnboarding/types';
import { CompositeScreenProps } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { UserProfileScreenStackParamList } from '../../types';

export type Props = CompositeScreenProps<
  NativeStackScreenProps<UserProfileScreenStackParamList, 'AddPrompts'>,
  NativeStackScreenProps<PostOnboardingFlowStackParamList>
>;

export interface AnswerFormProps {
  selectedPrompt: string;
  initialAnswer: string;
  onBackPress: () => void;
  onSelectPrompt?: (promt: string) => void;
  onSubmit?: (answer: string, prompt?: string, isExternal?: boolean) => void;
  isLoading?: boolean;
}
