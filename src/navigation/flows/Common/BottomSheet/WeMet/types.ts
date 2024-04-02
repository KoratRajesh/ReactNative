type WeMetQuestionSheetProps = {
  variant: string;
  profilePic: string;
  name: string;
  onPressFeedback: (answer: 'yes' | 'no') => string;
};

type NotMetSheetProps = {
  profilePic: string;
  onPressButton: () => void;
};

export { WeMetQuestionSheetProps, NotMetSheetProps };
