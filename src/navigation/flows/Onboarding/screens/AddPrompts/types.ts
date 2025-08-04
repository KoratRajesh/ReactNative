import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { OnboardingFlowStackParamList } from '../../types';

export type Props = NativeStackScreenProps<
  OnboardingFlowStackParamList,
  'AddPromptsOnboarding'
>;

export interface AnswerFormProps {
  selectedPrompt: string;
  initialAnswer: string;
  onSelectPrompt?: (promt: string) => void;
  onSubmit?: (params: SubmitParams) => void;
  isLoading?: boolean;
}

interface SubmitParams {
  answer: string;
  prompt?: string;
  isExternal?: boolean;
}

export enum BioPromtType {
  AddBio = 'Add a bio',
  ExplorePrompts = 'Explore all prompts',
  AddPromtAnswer = '',
}
