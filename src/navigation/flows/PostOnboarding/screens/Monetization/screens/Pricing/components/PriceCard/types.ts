import { Baseplan, PurchasableGroupTypes } from '@types';

export type Props = {
  plan: Baseplan;
  type: 'CONSUMABLE' | 'SUBSCRIPTION' | 'NON_CONSUMABLE';
  setButtonLabel: (plan: Baseplan, label: string) => void;
  isSelected: boolean;
  groupType: PurchasableGroupTypes;
  flow: 'pricing' | 'premium-discount' | 'offer' | 'offer-new';
  offerTextComponent?: React.ReactNode;
  discountPercentage?: number;
  isOfferActive?: boolean;
};
