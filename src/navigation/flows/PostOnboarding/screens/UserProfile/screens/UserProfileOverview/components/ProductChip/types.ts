import { ImageSource } from 'expo-image';

export type Props = {
  label: string;
  onPress: () => void;
  source: ImageSource;
};
