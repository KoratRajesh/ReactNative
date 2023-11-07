import { ColorValue } from 'react-native';

export type Props = {
  onSharePress: () => void;
  onBookmarkPress: () => void;
  bookmarkFillColor: ColorValue;
  showButtons: boolean;
};
