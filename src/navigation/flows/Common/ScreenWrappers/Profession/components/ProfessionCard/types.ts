export type Props = {
  profession: 'Studying' | 'Working';
  isSelected: boolean;
  onChange?: (isSelected: boolean) => void;
};
