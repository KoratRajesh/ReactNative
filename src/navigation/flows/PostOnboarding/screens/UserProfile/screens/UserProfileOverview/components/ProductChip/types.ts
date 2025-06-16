import { FastImageProps } from '@d11/react-native-fast-image';
export type Props = {
  label: string;
  onPress: () => void;
  source: FastImageProps['source'];
};
