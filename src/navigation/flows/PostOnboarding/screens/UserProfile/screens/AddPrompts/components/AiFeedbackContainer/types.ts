export type Props = {
  uiState: {
    isButtonVisible: boolean;
    isAiPromptVisible: boolean;
    isWaitingForUserInput: boolean;
  };
  aiFeedback: string;
  isFeedbackLoading: boolean;
  getFeedback: () => void;
  prompt: string;
  response: string;
  showFeedbackButton?: boolean;
};

export type AiFeedbackContainerRef = {
  triggerButtonAnimation: () => void;
  triggerTopAnimation: () => void;
};
