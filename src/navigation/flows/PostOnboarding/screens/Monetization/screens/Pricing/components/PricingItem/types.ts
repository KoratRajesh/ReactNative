import { PurchasableGroupTypes } from '@types';
import { SelectedPlan } from '../../types';
import { ProductDetails, TemplateDetails } from '@api/v1/products/types';

export type Props = {
  templateDetails: TemplateDetails;
  skus: ProductDetails[];
  setHeight: (height: number) => void;
  onSelectPlan: (
    plan: ProductDetails,
    label: string,
    productDetails: ProductDetails
  ) => void;
  selectedState: SelectedPlan[];
  isOfferActive?: boolean;
  onPressNudgeCard: (nudge: PurchasableGroupTypes) => void;
  onNudgeAppeared: (nudge: PurchasableGroupTypes) => void;
  isScreenSelected: boolean;
};
