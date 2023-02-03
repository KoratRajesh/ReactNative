export interface AnswerFormProps {
  initialValue?: string;
  onBackPress: () => void;
  onSubmit: (answer: string) => void;
}

export type Props = AnswerFormProps;
