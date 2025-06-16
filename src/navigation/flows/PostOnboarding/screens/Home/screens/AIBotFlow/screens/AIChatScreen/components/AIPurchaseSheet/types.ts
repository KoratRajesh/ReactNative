import { PurchasableGroupTypes } from '@types';

export type Props = {
  currentPersona: string;
  onPurchaseStart: () => void;
  onPurchaseSuccess: (itemType: PurchasableGroupTypes | '') => void;
  onPurchaseFailure: (
    error: string,
    pending: boolean,
    errorCode: string
  ) => void;
};
