import { MemeInsightData } from '@hooks/meme-insights/useFetchMemeInsightsQuery';

export interface Props {
  onTapShareWithFriends: (insight: MemeInsightData) => void;
  onTapShareFeedback: () => void;
  showEmptyView?: boolean;
  tabTitle: 'All' | 'Not reviewed' | `That's me` | 'Added to profile';
  onTapAddPi: () => void;
  onPressInfo: () => void;
}
