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
  onSelectPrompt?: (promt: string) => void;
  onSubmit?: (params: SubmitParams) => void;
  isLoading?: boolean;
  theme?: 'white' | 'blue';
  onSelectCategory?: (name: string) => void;
  onTipsClick?: () => void;
  showFeedbackButton?: boolean;
  isOnboarding?: boolean;
  openAiPurchase?: () => void;
}

interface SubmitParams {
  answer: string;
  prompt?: string;
  isExternal?: boolean;
}
