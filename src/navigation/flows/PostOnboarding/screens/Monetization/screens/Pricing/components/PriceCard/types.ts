import { ProductDetails } from '@api/v1/products/types';
import { PurchasableGroupTypes } from '@types';

export type Props = {
  plan: ProductDetails;
  type: 'CONSUMABLE' | 'SUBSCRIPTION' | 'NON_CONSUMABLE';
  setButtonLabel: (plan: ProductDetails, label: string) => void;
  isSelected: boolean;
  groupType: PurchasableGroupTypes;
  flow: 'pricing' | 'offer' | 'offer-new';
  offerTextComponent?: React.ReactNode;
  discountPercentage?: number;
  isOfferActive?: boolean;
  discountText?: string;
  forceShowDiscountWrapper?: boolean;
};
