export type Props = {
  changeStep: (action: 'increase' | 'decrease') => void;
  currentStep: number;
  isLoading: boolean;
};
