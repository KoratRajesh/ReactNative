export interface Props {
  onTapShareWithFriends: () => void;
  onTapShareFeedback: () => void;
  showEmptyView?: boolean;
  tabTitle: 'All' | 'Not reviewed' | 'Relatable' | 'Added to profile';
  onTapAddPi: () => void;
}
