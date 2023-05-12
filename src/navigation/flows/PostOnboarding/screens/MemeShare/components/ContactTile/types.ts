export interface Props {
  name: string;
  phoneNumber: string;
  isSelected: boolean;
  imageAvailable: boolean;
  image?: string;
  onPress: () => void;
}
