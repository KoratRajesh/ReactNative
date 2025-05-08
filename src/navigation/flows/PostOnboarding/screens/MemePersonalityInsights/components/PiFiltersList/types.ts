import { MemeInsight } from '@api/v2/meme-insights/types';
export interface Props {
  onTapShareWithFriends: (insight: MemeInsight) => void;
  onTapShareFeedback: () => void;
  tabTitle: 'All' | 'Not reviewed' | `That's me` | 'Added to profile';
  onTapAddPi: () => void;
  onPressInfo: () => void;
  onTapAddMoreInsight: () => void;
  onPressSeePreview: () => void;
}
