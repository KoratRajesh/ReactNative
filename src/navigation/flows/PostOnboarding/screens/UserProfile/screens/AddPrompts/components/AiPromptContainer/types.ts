export type Props = {
  suggestionText: string;
  answerType?: 'feedback' | 'answer_suggestion';
  prompt: string;
  response: string;
  onPressUseThis: () => void;
  isOnboarding?: boolean;
};
