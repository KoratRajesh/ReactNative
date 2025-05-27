import { MemeInsight } from '@api/v2/meme-insights/types';
export interface Props {
  onTapShareWithFriends: (insight: MemeInsight) => void;
  onTapShareFeedback: () => void;
  tabTitle: 'All' | 'To review' | `That’s me` | 'Visible on profile';
  onTapAddPi: () => void;
  onPressInfo: () => void;
  onTapAddMoreInsight: () => void;
  onPressSeePreview: () => void;
}
