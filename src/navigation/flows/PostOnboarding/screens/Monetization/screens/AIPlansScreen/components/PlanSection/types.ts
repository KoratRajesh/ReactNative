import { ProductDetails } from '@api/v1/products/types';
export type OnClickPlan = (plan: ProductDetails, label: string) => void;
export type Props = {
  baseplans: ProductDetails[];
  selectedPlan: ProductDetails | undefined;
  onClickPlan: OnClickPlan;
};
