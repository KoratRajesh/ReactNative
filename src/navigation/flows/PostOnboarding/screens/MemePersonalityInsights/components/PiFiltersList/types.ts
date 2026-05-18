import { MemeInsight } from '@api/v2/meme-insights/types';
import { usePaginatedMemeInsightsQuery } from '@hooks';
type UseMemeInsightsQueryType = ReturnType<
  typeof usePaginatedMemeInsightsQuery
>;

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
  allInsightsQuery: UseMemeInsightsQueryType;
}

export type InsightFilter =
  | 'All'
  | 'To review'
  | 'That’s me'
  | 'Visible on profile';

export const getInsightsType = (
  tab: InsightFilter
): 'ALL' | 'RELATABLE' | 'NOT_REACTED' | undefined => {
  switch (tab) {
    case 'All':
      return 'ALL';
    case 'That’s me':
      return 'RELATABLE';
    case 'To review':
      return 'NOT_REACTED';
    default:
      return undefined;
  }
};

export interface MemoizedPiListItemProps {
  insight: MemeInsight;
  commonMixpanelProperties: Record<string, unknown>;
  onTapAddMoreInsight?: () => void;
  onTapRemove: (id: number) => void;
  onTapShareWithFriends: (insight: MemeInsight) => void;
  onTapAddInsight: (insight: MemeInsight) => void;
}
