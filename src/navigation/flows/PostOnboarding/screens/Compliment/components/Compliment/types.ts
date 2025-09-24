export type Props = {
  onPressSend: (message: string) => void;
  showAICompliment: boolean;
  fromAICompliment: boolean;
  matchUserId: number;
};

export type FocusRef = {
  focusInput: () => void;
};
