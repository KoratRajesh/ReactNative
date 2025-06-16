import { Baseplan } from '@types';
export type OnClickPlan = (plan: Baseplan, label: string) => void;
export type Props = {
  baseplans: Baseplan[];
  selectedPlan: Baseplan | undefined;
  onClickPlan: OnClickPlan;
};
