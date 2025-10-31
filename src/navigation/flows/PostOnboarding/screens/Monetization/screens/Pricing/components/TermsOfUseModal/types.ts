import { SelectedPlan } from '../../types';

export type Props = {
  onClose: () => void;
  currentPlan: SelectedPlan;
  buttonLabel: string;
  isForComboPlan?: boolean;
};
