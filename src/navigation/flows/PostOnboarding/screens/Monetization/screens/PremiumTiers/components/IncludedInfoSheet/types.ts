import { FastImageProps } from '@d11/react-native-fast-image';

export type Props = {
  title: string;
  description?: string;
  openFrom: 'settings' | 'profile';
  source?: FastImageProps['source'];
  list?: string[];
};
