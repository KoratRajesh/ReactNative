export type Props = {
  mainHeading?: string;
  imageSource?: string;
  heading2?: string;
  description?: string;
  buttonText?: string;
  onPressButton?: () => void;
  secondaryCTA?: string;
  onPressSecondaryCTA?: () => void;
  onClose?: () => void;
  isAlignedToBottom?: boolean;
};
