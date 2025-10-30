import { FetchFlowProductsResponse } from '@api/v1/products/types';
import { PurchasableGroupTypes } from '@types';

export type Props = {
  dismissModal: () => void;
  title?: string;
  price?: number;
  titleHighlightedWords?: string[];
  expiresIn: number;
  onTimeEnd: () => void;
  screenDetails?: FetchFlowProductsResponse;
  onPaymentSuccess: (
    type: PurchasableGroupTypes,
    label: string,
    didBuyAnything?: boolean
  ) => void;
};
