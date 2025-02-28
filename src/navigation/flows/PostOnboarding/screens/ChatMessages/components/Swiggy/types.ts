type HaveYouMetQuestionSheetProps = {
  variant: 'normal' | 'metFeedback';
  profilePic: string;
  name: string;
  onPressFeedback: (answer: 'YES' | 'NO') => void;
};

type TapToRevealSheetProps = {
  onDismiss: () => void;
  onHowToRedeemPress: () => void;
  onPressCopyCouponCode: () => void;
  onPressRedeemCoupon: () => void;
};

export { HaveYouMetQuestionSheetProps, TapToRevealSheetProps };
