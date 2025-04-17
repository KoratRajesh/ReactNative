import { MemeInsight, MemeInsightResponseRaw } from './types';

import { fetcher } from '@api/utils';

const BASE_URL = '/v1/meme-insights/me';

const getAllInsights = async () => {
  const result = await fetcher<MemeInsightResponseRaw>(`${BASE_URL}/all`, {
    method: 'GET',
  });

  const parsedResult = result.data.insights.map((insight) => {
    return {
      gradient: insight.gradient,
      graphic: insight.graphic,
      highlightWords: insight.highlight_words,
      id: insight.id,
      insightText: insight.insight_text,
      status: insight.status,
      pattern: insight.pattern,
      shareUrl: insight.share_url,
    };
  }) as MemeInsight[];
  return {
    insights: parsedResult,
    remainingSwipeCount: result.data.remaining_swipe_count,
    firstInsightGenerated: result.data.first_insight_generated,
  };
};

const shareInsightInternal = async ({ insightId, chatroomIds }) => {
  const result = await fetcher(`${BASE_URL}/${insightId}/share/internal`, {
    body: JSON.stringify({
      chatroom_ids: chatroomIds,
    }),
    method: 'POST',
  });
  return result;
};

const getMyProfileInsights = async () => {
  const result = await fetcher<MemeInsightResponseRaw>(`${BASE_URL}/profile`, {
    method: 'GET',
  });

  const parsedResult = result.data.insights.map((insight) => {
    return {
      gradient: insight.gradient,
      graphic: insight.graphic,
      highlightWords: insight.highlight_words,
      id: insight.id,
      insightText: insight.insight_text,
      status: insight.status,
      pattern: insight.pattern,
      shareUrl: insight.share_url,
    };
  }) as MemeInsight[];
  return {
    insights: parsedResult,
  };
};

const addtToProfileInsight = async ({
  insightIds,
}: {
  insightIds: number[];
}) => {
  const result = await fetcher(`${BASE_URL}/profile`, {
    body: JSON.stringify({
      insight_ids: insightIds,
    }),
    method: 'POST',
  });
  return result;
};

const shareInsightExternal = async ({ insightId, platformId }) => {
  const result = await fetcher(`${BASE_URL}/${insightId}/share/external`, {
    body: JSON.stringify({
      platform_id: platformId,
    }),
    method: 'POST',
  });
  return result;
};

const insightFeedback = async ({
  insightId,
  feedbackText,
  interactionStatus,
}: {
  insightId: number;
  feedbackText?: string;
  interactionStatus: 'RELATABLE' | 'NOT_RELATABLE';
}) => {
  const result = await fetcher(`${BASE_URL}/${insightId}/feedback`, {
    body: JSON.stringify({
      feedback_text: feedbackText,
      user_interaction_status: interactionStatus,
    }),
    method: 'POST',
  });
  return result;
};

const postInsightShareUrl = async ({ insightId, shareUrl }) => {
  const result = await fetcher(`${BASE_URL}/${insightId}/share-url`, {
    body: JSON.stringify({
      share_url: shareUrl,
    }),
    method: 'POST',
  });
  return result;
};

const insightDownload = async ({ insightId }) => {
  const result = await fetcher(`${BASE_URL}/${insightId}/share/download`, {
    body: JSON.stringify({}),
    method: 'POST',
  });
  return result;
};

const insightScreenshot = async ({ insightId }) => {
  const result = await fetcher(`${BASE_URL}/${insightId}/share/screenshot`, {
    body: JSON.stringify({}),
    method: 'POST',
  });
  return result;
};

export {
  getAllInsights,
  postInsightShareUrl,
  insightFeedback,
  shareInsightExternal,
  shareInsightInternal,
  addtToProfileInsight,
  getMyProfileInsights,
  insightDownload,
  insightScreenshot,
};
