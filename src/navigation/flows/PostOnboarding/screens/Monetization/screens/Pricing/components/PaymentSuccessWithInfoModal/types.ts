import { FastImageProps } from '@d11/react-native-fast-image';
import { PurchasableGroupTypes } from '@types';

export type Props = {
  buttonTitle?: string;
  premiumInfoText?: string;
  title?: string;
  message?: string;
  groupType: PurchasableGroupTypes | '';
  balance?: number;
  footerButtonTitle?: string;
  onPressFooterButton: () => void;
  expiryMessage?: string;
  showBottomInfo?: boolean;
  premiumPurchaseTitle?: string;
};

export type MetaInfoProps = {
  title: string;
  message: string;
  images: FastImageProps['source'][];
};
