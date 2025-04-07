export type Props = {
  onSharePress: (
    showShareTextValue: boolean,
    showBlackBgShare: boolean
  ) => void;
  onBookmarkPress: () => void;
  onMenuPress?: () => void;
  isBookmarked: boolean;
  showButtons: boolean;
};
