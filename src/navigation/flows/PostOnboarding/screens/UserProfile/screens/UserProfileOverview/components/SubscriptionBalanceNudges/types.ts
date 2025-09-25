import { FastImageProps } from '@d11/react-native-fast-image';
export type ProductChipProps = {
  conunt: number;
  label: string;
  onPress: () => void;
  source: FastImageProps['source'];
};
