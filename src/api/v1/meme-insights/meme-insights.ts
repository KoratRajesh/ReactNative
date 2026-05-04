import { MemeInsight, MyMemeInsightResponseRaw } from './types';

import { fetcher } from '@api/utils';

const BASE_URL = '/v1/meme-insights/me';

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
  const result = await fetcher<MyMemeInsightResponseRaw>(
    `${BASE_URL}/profile`,
    {
      method: 'GET',
    }
  );

  const parsedResult = (result?.data?.insights ?? []).map((insight) => {
    return {
      gradient: insight.gradient,
      graphic: insight.graphic,
      highlightWords: insight.highlight_words,
      id: insight.id,
      insightText: insight.insight_text,
      promptId: insight.prompt_id ?? 1,
      status: insight.status,
      pattern: insight.pattern,
      shareUrl: insight.share_url,
      isMothersDayInsight: insight.is_mothers_day_insight,
      source: insight.source,
      matchmakerCategory: insight.matchmaker_category,
      matchmakerInterviewType: insight.matchmaker_interview_type,
      matchmakerCategoryGradient: insight.matchmaker_category_gradient,
    };
  }) as MemeInsight[];
  return {
    insights: parsedResult,
  };
};

const addtToProfileInsight = async ({
  myInsights,
}: {
  myInsights: MemeInsight[];
}) => {
  const insightIds = myInsights.map((insight) => insight.id);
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
  addtToProfileInsight,
  getMyProfileInsights,
  insightDownload,
  insightFeedback,
  insightScreenshot,
  postInsightShareUrl,
  shareInsightExternal,
  shareInsightInternal,
};
