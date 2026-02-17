export type Props = {
  uiState: {
    isButtonVisible: boolean;
    isAiPromptVisible: boolean;
    isWaitingForUserInput: boolean;
  };
  aiFeedback: string;
  answerType?: 'feedback' | 'answer_suggestion';
  isFeedbackLoading: boolean;
  getFeedback: () => void;
  prompt: string;
  response: string;
  showFeedbackButton?: boolean;
  onPressUseThis: () => void;
  isOnboarding?: boolean;
};

export type AiFeedbackContainerRef = {
  triggerButtonAnimation: () => void;
  triggerTopAnimation: () => void;
};
