import { MemeInsight, MemeInsightRaw, MemeInsightResponseRaw } from './types';

import { FetchInsightsPayload } from '@api/v1/posts/types';
import { fetcher } from '@api/utils';

const BASE_URL = '/v2/meme-insights/me';

const mapInsights = (insights: MemeInsightRaw[] | null): MemeInsight[] =>
  insights?.map((insight) => ({
    gradient: insight.gradient,
    graphic: insight.graphic,
    highlightWords: insight.highlight_words,
    id: insight.id,
    insightText: insight.insight_text,
    promptId: insight.prompt_id ?? 1,
    status: insight.status,
    pattern: insight.pattern,
    shareUrl: insight.share_url,
    createdAt: insight.created_at,
    profilePosition: insight.profile_position,
    isMothersDayInsight: insight.is_mothers_day_insight,
    source: insight.source,
    matchmakerCategory: insight.matchmaker_category,
    matchmakerInterviewType: insight.matchmaker_interview_type,
    matchmakerCategoryGradient: insight.matchmaker_category_gradient,
  })) ?? [];

const getAllInsightsV2 = async ({
  cursor,
  direction,
  insights_type,
  limit = 20,
  fromMatchmaker = false,
}: FetchInsightsPayload) => {
  const params = new URLSearchParams();
  if (cursor) params.append('cursor', String(cursor));
  if (direction) params.append('direction', String(direction));
  if (insights_type) params.append('insights_type', String(insights_type));
  if (fromMatchmaker) params.append('from_matchmaker', String(fromMatchmaker));
  params.append('limit', String(limit));

  const queryString = params.toString();
  const url = queryString
    ? `${BASE_URL}/all?${queryString}`
    : `${BASE_URL}/all`;
  const result = await fetcher<MemeInsightResponseRaw>(url, { method: 'GET' });

  return {
    insights: {
      all: mapInsights(result?.data?.insights?.ALL_INSIGHTS),
      relatable: mapInsights(result?.data?.insights?.RELATABLE_INSIGHTS),
      notReacted: mapInsights(result?.data?.insights?.NOT_REACTED_INSIGHTS),
    },
    remainingSwipeCount: result?.data?.remaining_swipe_count,
    firstInsightGenerated: result?.data?.first_insight_generated ?? false,
  };
};

export { getAllInsightsV2 };
