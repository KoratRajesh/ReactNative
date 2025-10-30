import { FetchFlowProductsResponse } from '@api/v1/products/types';
import { OneDayOfferSourceName, PurchasableGroupTypes } from '@types';

export interface Props {
  source: OneDayOfferSourceName;
  onTapClose: () => void;
  onTimeEnd: () => void;
  screenDetails?: FetchFlowProductsResponse;
  onPaymentSuccess: (
    type: PurchasableGroupTypes,
    label: string,
    didBuyAnything?: boolean,
    count?: number
  ) => void;
}
