export type Tag = {
  id: number;
  name: string;
  type: number;
  type_meta: string;
};
export type Props = {
  navigateToSearchScreen: () => void;
  removeTag: (tag: Tag) => void;
  tags?: Tag[];
};
