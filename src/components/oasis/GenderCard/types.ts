export type Props = {
  gender: string;
  isSelected: boolean;
  onChange?: (isSelected: boolean) => void;
  isOnboarding?: boolean;
  variant?: 'horizontal' | 'vertical';
};
