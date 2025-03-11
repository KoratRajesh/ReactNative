import { LocalCategory } from '@hooks';

export type Props = {
  selectedCategories: Map<number, LocalCategory>;
  setSelectedCategories: React.Dispatch<
    React.SetStateAction<Map<number, LocalCategory>>
  >;
};
