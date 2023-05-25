export type Props = {
  gender: 'Male' | 'Non-Binary' | 'Female';
  isSelected: boolean;
  onChange?: (isSelected: boolean) => void;
};
