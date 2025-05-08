export interface Props {
  tabTitle: 'All' | 'Not reviewed' | `That's me` | 'Added to profile';
  isInFocus: boolean;
  onPressInfo: () => void;
  onPressSeePreview: () => void;
}
