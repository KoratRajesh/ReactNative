import { ColorValue } from 'react-native';

export type Props = {
  onSharePress: () => void;
  onBookmarkPress: () => void;
  onReplayPress: () => void;
  bookmarkFillColor: ColorValue;
  showButtons: {
    shareAndBookmark: boolean;
    replay: boolean;
  };
};
