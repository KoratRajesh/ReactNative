import { UserInterest } from '@types';

export type Props = {
  categoryId: number;
  title: string;
  items: UserInterest[];
  onToggleItem: (item: UserInterest) => void;
  onAddCustom: (id: number) => void;
  selectedItems?: UserInterest[];
  showAddCustom?: boolean;
};
