export type Props = {
  onPressSend: (message: string) => void;
  showAICompliment: boolean;
  fromAICompliment: boolean;
  matchUserId: number;
  forPoke?: boolean;
  isLoading?: boolean;
};

export type FocusRef = {
  focusInput: () => void;
};
