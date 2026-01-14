import { PurchasableGroupTypes } from '@types';

export type Props = {
  onClose: () => void;
  onPressCancelAutoRenewal: () => void;
  endDate?: string;
  subscriptionName?: string;
  groupType?: PurchasableGroupTypes;
  validityType?: string;
};
