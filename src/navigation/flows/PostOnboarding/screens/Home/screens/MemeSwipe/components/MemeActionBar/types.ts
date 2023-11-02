import { ColorValue } from 'react-native';

export type Props = {
  type: 'video' | 'image';
  onSharePress: () => void;
  onBookmarkPress: () => void;
  bookmarkFillColor: ColorValue;
  showButtons: boolean;
};
