import { ReactToMatchAPIRawPayload, ReactToMatchData } from '../types';

import { ComplimentPovRaw } from '@types';

const transformData = (data: ReactToMatchData) => {
  const transformedData: ReactToMatchAPIRawPayload = {
    status: data.status === 'snooze' ? false : true,
    match_reaction: data.matchReaction,
    nudge_to_verify_meta: data.nudge_to_verify_meta
      ? {
          is_nudged: data.nudge_to_verify_meta?.is_nudged,
        }
      : undefined,
    popular_profile_nudge_meta: data.popularProfileNudgeMeta
      ? {
          nudge_prompted: data.popularProfileNudgeMeta.nudgePrompted,
          nudged_for: data.popularProfileNudgeMeta.nudgedFor,
          user_action: data.popularProfileNudgeMeta.userAction,
        }
      : undefined,
    screen_type: data.screenType,
    extended_feature: data.extendedFeature,
    screen_time_ms: data.screenTimeMs,
    user_actions: {
      compliments: data.userActions?.compliments?.map((compliment) => {
        const povMemes: ComplimentPovRaw = {
          card_type: compliment.meta?.povMemes?.cardType ?? 'schmooze_predicts',
        };

        if (compliment.meta?.povMemes?.commonInsights) {
          povMemes.common_insights = {
            id: compliment.meta?.povMemes?.commonInsights?.id ?? 0,
            prompt: compliment.meta?.povMemes?.commonInsights?.prompt ?? '',
            thumbnail_url:
              compliment.meta?.povMemes?.commonInsights?.thumbnailUrl ?? '',
            content_type:
              compliment.meta?.povMemes?.commonInsights?.contentType ?? '',
            url: compliment.meta?.povMemes?.commonInsights?.url ?? '',
          };
        }

        if (compliment.meta?.povMemes?.compatibleTags) {
          povMemes.compatible_tags = compliment.meta?.povMemes?.compatibleTags;
        }

        if (compliment.meta?.povMemes?.schmoozePredicts) {
          povMemes.schmooze_predicts = {
            id: compliment.meta?.povMemes?.schmoozePredicts?.id ?? 0,
            prompt: compliment.meta?.povMemes?.schmoozePredicts?.prompt ?? '',
            prompt_header:
              compliment.meta?.povMemes?.schmoozePredicts?.promptHeader ?? '',
            url: compliment.meta?.povMemes?.schmoozePredicts?.url ?? '',
            thumbnail_url:
              compliment.meta?.povMemes?.schmoozePredicts?.thumbnailUrl ?? '',
            content_type:
              compliment.meta?.povMemes?.schmoozePredicts?.contentType ?? '',
          };
        }

        return {
          complimented_on_asset: {
            id: compliment.complimentedOnAsset.id,
            url: compliment.complimentedOnAsset.url ?? '',
            thumbnail_url: compliment.complimentedOnAsset.thumbnailUrl,
            content_type: compliment.complimentedOnAsset.contentType,
            meta: {
              bio: compliment.complimentedOnAsset.meta?.bio ?? '',
              prompt: compliment.complimentedOnAsset.meta?.prompt ?? '',
            },
          },
          message: compliment.message,
          ai_message: compliment.aiMessage,
          ai_message_similarity_score: compliment.aiMessageSimilarityScore,
          version: compliment.version,
          meta: {
            artists: compliment.meta?.artists,
            photo_dump:
              compliment.section === 'PHOTO_DUMP'
                ? {
                    url: compliment.meta?.photoDump?.url ?? '',
                    id: compliment.meta?.photoDump?.id ?? 0,
                    thumbnail_url:
                      compliment.meta?.photoDump?.thumbnailUrl ?? '',
                  }
                : undefined,
            prompts: compliment.meta?.prompts,
            watchlist: compliment.meta?.watchlist,
            pov_memes:
              compliment.section === 'POV_MEMES' ? povMemes : undefined,
            ugc_memes:
              compliment.section === 'UGC_MEMES'
                ? {
                    url: compliment.meta?.ugcMemes?.url ?? '',
                    id: compliment.meta?.ugcMemes?.id ?? 0,
                    thumbnail_url:
                      compliment.meta?.ugcMemes?.thumbnailUrl ?? '',
                    content_type: compliment.meta?.ugcMemes?.contentType ?? '',
                  }
                : undefined,
            user_meme_insights:
              compliment.section === 'USER_MEME_INSIGHTS'
                ? {
                    gradient: compliment.meta?.userMemeInsights?.gradient ?? [],
                    graphic: compliment.meta?.userMemeInsights?.graphic ?? '',
                    highlight_words:
                      compliment.meta?.userMemeInsights?.highlightWords ?? [],
                    insight_text:
                      compliment.meta?.userMemeInsights?.insightText ?? '',
                    id: compliment.meta?.userMemeInsights?.id ?? 0,
                    pattern: compliment.meta?.userMemeInsights?.pattern ?? '',
                    is_mothers_day_insight:
                      compliment.meta?.userMemeInsights?.isMothersDayInsight ??
                      false,
                    prompt_id: compliment.meta?.userMemeInsights?.promptId ?? 1,
                    source: compliment.meta?.userMemeInsights?.source ?? '',
                  }
                : undefined,
            user_interests:
              compliment.section === 'USER_INTERESTS'
                ? {
                    interests:
                      compliment.meta?.userInterests?.interests?.map(
                        (interest) => {
                          return {
                            id: interest.id,
                            category_id: interest.categoryId,
                            display_name: interest.displayName,
                          };
                        }
                      ) ?? [],
                  }
                : undefined,
          },
          section: compliment.section,
        };
      }),
      is_superliked: data.userActions?.isSuperliked,
    },
    compliment_buy_drop_off_nudge_meta: data.complimentBuyDropOffNudgeMeta
      ? { nudge_shown: data.complimentBuyDropOffNudgeMeta.nudgeShown }
      : undefined,
    boost_nudge_meta: data.boostNudgeMeta
      ? { boost_nudge_flag: data.boostNudgeMeta.boostNudgeFlag }
      : undefined,
  };

  return transformedData;
};

export default transformData;
