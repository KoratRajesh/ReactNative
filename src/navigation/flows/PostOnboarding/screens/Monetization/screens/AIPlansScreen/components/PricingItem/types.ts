import { ProductDetails, TemplateDetails } from '@api/v1/products/types';
import { SelectedPlan } from '../../types';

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
  isScreenSelected: boolean;
  itemSelectorText?: string;
};
