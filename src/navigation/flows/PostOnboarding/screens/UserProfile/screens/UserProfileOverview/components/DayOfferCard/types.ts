import { Boost1DayOfferBubbleMeta } from '@api/v1/products/types';
import { PurchasableGroupTypes } from '@types';

export type Props = {
  dismissModal: () => void;
  onTimeEnd: () => void;
  bubbleInfo: Boost1DayOfferBubbleMeta;
  onPaymentSuccess: (
    type: PurchasableGroupTypes,
    label: string,
    didBuyAnything?: boolean
  ) => void;
  source: 'Profile Landing Page';
};
