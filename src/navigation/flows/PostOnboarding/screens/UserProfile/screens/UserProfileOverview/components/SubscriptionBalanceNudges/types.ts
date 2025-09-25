import { FastImageProps } from '@d11/react-native-fast-image';
export type ProductChipProps = {
  label: string;
  onPress: () => void;
  source: FastImageProps['source'];
};
