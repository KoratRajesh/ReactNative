export interface Props {
  tabTitle: 'All' | 'To review' | `That’s me` | 'Visible on profile';
  isInFocus: boolean;
  onPressInfo: () => void;
  onPressSeePreview: () => void;
}
