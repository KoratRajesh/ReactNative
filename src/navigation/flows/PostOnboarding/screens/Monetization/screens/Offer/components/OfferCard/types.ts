import { Baseplan, PurchasableGroupTypes } from '@types';
import { OnClickPlan } from '../../types';

export type Props = {
  groupType: PurchasableGroupTypes;
  baseplans: Baseplan[];
  onClickPlan: OnClickPlan;
  selectedPlan: Baseplan | undefined;
  buttonLabel: string;
};
