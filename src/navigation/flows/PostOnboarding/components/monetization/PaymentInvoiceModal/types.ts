import { PurchasableGroupTypes } from '@types';

export type Props = {
  onClose: () => void;
  title: string;
  type: PurchasableGroupTypes | '';
  body?: string;
  body2?: string;
  onButtonPress?: () => void;
  buttonText?: string;
};
