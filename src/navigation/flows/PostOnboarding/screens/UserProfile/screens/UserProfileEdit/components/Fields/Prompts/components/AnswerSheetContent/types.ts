export interface AnswerFormProps {
  selectedPrompt: string;
  initialAnswer?: string;
  onBackPress: () => void;
  onSubmit: (answer: string) => void;
  isLoading: boolean;
}

export type Props = AnswerFormProps;
