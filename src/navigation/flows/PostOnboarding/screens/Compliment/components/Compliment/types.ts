export type Props = {
  onPressSend: (message: string) => void;
  showAICompliment: boolean;
  fromAICompliment: boolean;
  matchUserId: number;
  forPoke?: boolean;
};

export type FocusRef = {
  focusInput: () => void;
};
