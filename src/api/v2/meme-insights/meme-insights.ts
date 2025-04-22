import { FetchInsightsPayload } from '@api/v1/posts/types';
import { MemeInsight, MemeInsightRaw, MemeInsightResponseRaw } from './types';

import { fetcher } from '@api/utils';

const BASE_URL = '/v2/meme-insights/me';

const getAllInsightsV2 = async ({
  cursor,
  direction,
  insights_type,
  limit,
}: FetchInsightsPayload) => {
  const params = new URLSearchParams();
  if (cursor !== undefined) params.append('cursor', String(cursor));
  if (direction !== undefined) params.append('direction', String(direction));
  if (insights_type !== undefined)
    params.append('insights_type', String(insights_type));
  if (limit !== undefined) params.append('limit', String(limit));

  const result = await fetcher<MemeInsightResponseRaw>(
    `${BASE_URL}/all?${params.toString()}`,
    {
      method: 'GET',
    }
  );

  const mapInsights = (insights: MemeInsightRaw[] | null): MemeInsight[] =>
    insights?.map((insight) => ({
      gradient: insight.gradient,
      graphic: insight.graphic,
      highlightWords: insight.highlight_words,
      id: insight.id,
      insightText: insight.insight_text,
      status: insight.status,
      pattern: insight.pattern,
      shareUrl: insight.share_url,
      createdAt: insight.created_at,
      profilePosition: insight.profile_position,
    })) ?? [];

  return {
    insights: {
      all: mapInsights(result.data.insights.ALL_INSIGHTS),
      relatable: mapInsights(result.data.insights.RELATABLE_INSIGHTS),
      notReacted: mapInsights(result.data.insights.NOT_REACTED_INSIGHTS),
    },
    remainingSwipeCount: result.data.remaining_swipe_count,
    firstInsightGenerated: result.data.first_insight_generated,
  };
};

export { getAllInsightsV2 };
