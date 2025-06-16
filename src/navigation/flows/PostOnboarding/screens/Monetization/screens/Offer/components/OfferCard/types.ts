import { Baseplan, PurchasableGroupTypes } from '@types';
import { OnClickPlan } from '../../types';

export type Props = {
  groupType: PurchasableGroupTypes;
  baseplans: Baseplan[];
  onClickPlan: OnClickPlan;
  onClickPurchase: () => void;
  selectedPlan: Baseplan | undefined;
  buttonLabel: string;
  gifUri: string;
  selectedDiscount: number;
  title: string;
  footerText: string;
};
