export interface Props {
  imageUrl?: string;
  name: string;
  description?: string;
  isSelected: boolean;
  onPress: () => void;
  showSelection?: boolean;
  listType?: 'horizontal' | 'vertical';
}
