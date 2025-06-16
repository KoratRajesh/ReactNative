import { ImageRequireSource } from 'react-native';
import { Source } from '@d11/react-native-fast-image';

export type Props = {
  isSelected: boolean;
  title: string;
  subtitle: string;
  source?: Source | ImageRequireSource;
  activeItems?: string[];
  daysDifference: number;
  userId: number;
};
