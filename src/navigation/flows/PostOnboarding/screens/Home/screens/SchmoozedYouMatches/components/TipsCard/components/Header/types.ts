import { ImageRequireSource } from 'react-native';
import { Source } from 'react-native-fast-image';

export type IconMap = {
  icon: Source | ImageRequireSource;
  label: string;
  onPress: () => void;
}[];
