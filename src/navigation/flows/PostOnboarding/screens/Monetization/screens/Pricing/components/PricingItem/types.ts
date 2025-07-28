import { Baseplan, PurchasableGroupTypes, SKU } from '@types';
import { SelectedPlan } from '../../types';

export type Props = {
  skus: SKU[];
  setHeight: (height: number) => void;
  onSelectPlan: (plan: Baseplan, label: string, sku: SKU) => void;
  isPremiumNudgeVisible: boolean;
  onPressNudge: () => void;
  selectedIndex: number;
  selectedState: SelectedPlan[];
  getSubscriptionOfferBaseplans: (
    groupType: PurchasableGroupTypes,
    includeLifetime: boolean
  ) => Baseplan[];
  isOfferActive?: boolean;
};
