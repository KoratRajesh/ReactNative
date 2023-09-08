import { FastImageProps } from 'react-native-fast-image';
export type Props = {
  label: string;
  onPress: () => void;
  source: FastImageProps['source'];
};
