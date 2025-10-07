import { PurchasableGroupTypes } from '@types';

export type Props = {
  onClose: () => void;
  message?: string;
  groupType: PurchasableGroupTypes;
};
