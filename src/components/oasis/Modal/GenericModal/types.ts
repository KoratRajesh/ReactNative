import { CenterModalRef } from '@components';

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

export type GenericCenterModalProps = {
  imageSource?: string;
  title?: string;
  primaryCtaTitle?: string;
  secondaryCTATitle?: string;
  primaryCtaAction?: () => void;
  secondaryCtaAction?: () => void;
  ref?: React.RefObject<CenterModalRef>;
};
