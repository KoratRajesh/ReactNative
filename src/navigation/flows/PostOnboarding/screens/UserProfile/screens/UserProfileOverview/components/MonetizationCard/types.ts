import { FastImageProps } from 'react-native-fast-image';

export type Props = {
  icon: FastImageProps['source'];
  title: string;
  onPress: () => void;
};
