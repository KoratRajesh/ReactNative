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
  isPremiumNudgeVisible: boolean;
  onPressNudge: () => void;
  selectedState: SelectedPlan[];
  isOfferActive?: boolean;
};
