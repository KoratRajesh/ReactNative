import { ColorValue } from 'react-native';

export type Props = {
  onSharePress: (
    showShareTextValue: boolean,
    showBlackBgShare: boolean
  ) => void;
  onBookmarkPress: () => void;
  onReplayPress: () => void;
  bookmarkFillColor: ColorValue;
  showButtons: {
    shareAndBookmark: boolean;
    replay: boolean;
  };
};
