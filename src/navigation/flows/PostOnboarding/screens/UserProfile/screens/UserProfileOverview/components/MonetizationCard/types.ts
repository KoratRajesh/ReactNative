import { ImageSource } from 'expo-image';

export type Props = {
  icon: ImageSource | string;
  metaText: string;
  title: string;
  onPress: () => void;
};
