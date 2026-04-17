import { MemeInsight } from '@api/v2/meme-insights/types';
export interface Props {
  onTapShareWithFriends: (insight: MemeInsight) => void;
  onTapShareFeedback: () => void;
  tabTitle: InsightFilter;
  onTapAddPi: () => void;
  onPressInfo: () => void;
  onTapAddMoreInsight: () => void;
  onPressSeePreview: () => void;
  selectedFilter?: InsightFilter;
  targetInsightId?: number;
  fromMatchmaker?: boolean;
  commonMixpanelProperties: Record<string, unknown>;
}

export type InsightFilter =
  | 'All'
  | 'To review'
  | 'That’s me'
  | 'Visible on profile';
