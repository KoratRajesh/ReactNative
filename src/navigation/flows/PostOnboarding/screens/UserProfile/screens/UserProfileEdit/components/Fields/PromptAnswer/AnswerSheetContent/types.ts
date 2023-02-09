export interface AnswerFormProps {
  selectedPrompt: string;
  initialAnswer?: string;
  onBackPress: () => void;
  onSubmit: (answer: string) => void;
}

export type Props = AnswerFormProps;
