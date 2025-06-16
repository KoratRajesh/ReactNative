type WeMetQuestionSheetProps = {
  variant: 'normal' | 'metFeedback';
  profilePic: string;
  name: string;
  onPressFeedback: (answer: 'YES' | 'NO') => void;
};

type NotMetSheetProps = {
  profilePic: string;
  onPressButton: () => void;
};

export { WeMetQuestionSheetProps, NotMetSheetProps };
