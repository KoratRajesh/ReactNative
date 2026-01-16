import { PurchasableGroupTypes } from '@types';

export type Props = {
  endDate?: string;
  subscriptionName?: string;
  groupType?: PurchasableGroupTypes;
  onPressCancelAutoRenewal: () => void;
  validityType?: string;
};
