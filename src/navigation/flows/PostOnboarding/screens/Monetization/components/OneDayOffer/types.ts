import { FetchFlowProductsResponse } from '@api/v1/products/types';
import { PurchasableGroupTypes, ShortcutFlowSourceName } from '@types';

export interface Props {
  source: ShortcutFlowSourceName;
  onTapClose: () => void;
  screenDetails?: FetchFlowProductsResponse;
  onPaymentSuccess: (
    type: PurchasableGroupTypes,
    label: string,
    didBuyAnything?: boolean,
    count?: number
  ) => void;
}
