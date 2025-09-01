import { FastImageProps } from '@d11/react-native-fast-image';

export type Props = {
  icon: FastImageProps['source'];
  title: string;
  onPress: () => void;
  discountAvailable?: boolean;
  discount?: number;
  showChip: boolean;
};
