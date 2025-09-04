import { PurchasableGroupTypes } from '@types';
import { OnClickPlan } from '../../types';
import { ProductDetails } from '@api/v1/products/types';

export type Props = {
  groupType: PurchasableGroupTypes;
  baseplans: ProductDetails[];
  onClickPlan: OnClickPlan;
  onClickPurchase: () => void;
  selectedPlan: ProductDetails | undefined;
  buttonLabel: string;
  gifUri: string;
  selectedDiscount: number;
  title: string;
  subtitle: string;
  footerText: string;
  footerHighlightedWords: string[];
};
