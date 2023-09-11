import { FastImageProps } from 'react-native-fast-image';

export type Props = {
  icon: FastImageProps['source'];
  metaText: string;
  title: string;
  onPress: () => void;
};
