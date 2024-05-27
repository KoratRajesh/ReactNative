import { SelectedPlan } from '../../types';

export type Props = {
  onClose: () => void;
  label: string;
  currentPlan: SelectedPlan;
  buttonLabel: string;
};
