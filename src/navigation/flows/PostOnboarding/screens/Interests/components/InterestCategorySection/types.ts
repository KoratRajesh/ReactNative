import { UserInterest } from '@types';

export type Props = {
  categoryId: number;
  categoryName: string;
  title: string;
  items: UserInterest[];
  onToggleItem: (item: UserInterest) => void;
  onAddCustom: (id: number, name: string) => void;
  selectedItems?: UserInterest[];
  showAddCustom?: boolean;
};
