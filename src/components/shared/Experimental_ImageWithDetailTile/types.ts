export interface Props {
  title: string;
  description: string;
  imageUrl: string;
  isSelected?: boolean;
  scrolledToSeed?: boolean;
  isNew: boolean;
}

export type SelectedStyles = {
  backgroundColor: string;
  borderColor: string;
  borderWidth: number;
};
