import { ColorValue } from 'react-native';

export type Props = {
  onSharePress: (
    showShareTextValue: boolean,
    showBlackBgShare: boolean
  ) => void;
  onBookmarkPress: () => void;
  onMenuPress?: () => void;
  bookmarkFillColor: ColorValue;
  showButtons: boolean;
};
