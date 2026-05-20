import { MatchProfile, MatchRaw } from '../types';

import { matchUgcMemesTransformer } from '@api/v2/users/profiles/utils';

const transformSingleMatch = (match: MatchRaw): MatchProfile => {
  const {
    match_details,
    match_user_actions,
    other_user_profile,
    boost_nudge_meta,
    query_text,
  } = match;
  const transformedMatch: MatchProfile = {
    queryText: query_text,
    boostNudgeMeta: {
      shouldNudge: boost_nudge_meta?.should_nudge ?? false,
    },
    pokeSuggestionMeta: match.poke_suggestion_meta
      ? {
          lastViewedStr: match.poke_suggestion_meta.last_viewed_str,
          profileHighlights: match.poke_suggestion_meta?.profile_highlights
            ?.length
            ? match.poke_suggestion_meta.profile_highlights.map((text) => ({
                iconUrl: text.icon_url,
                text: text.text,
              }))
            : [],
          fomoTimerRemainingSeconds:
            match.poke_suggestion_meta?.fomo_timer_remaining_seconds ??
            6 * 60 * 60,
          isFirstView: match.poke_suggestion_meta?.is_first_view ?? false,
        }
      : undefined,
    matchProfileHighlights: match.match_profile_highlights?.length
      ? match.match_profile_highlights.map((text) => ({
          iconUrl: text.icon_url,
          text: text.text,
        }))
      : [],
    inviteYourCrushDetails: match.invite_your_crush_details
      ? {
          description: match.invite_your_crush_details.description,
          invitedDateMsg: match.invite_your_crush_details.invited_date_msg,
          inviteeName: match.invite_your_crush_details.invitee_name,
          inviteeProviderMeta:
            match.invite_your_crush_details.invitee_provider_meta,
          inviteMessage: match.invite_your_crush_details.invite_message,
          inviteUserType: match.invite_your_crush_details.invite_user_type,
        }
      : null,
    matchCompatibility: {
      pov: match.match_compatibility.pov.map((raw) => ({
        type: raw.type,
        contentBlurhash: raw.content_blurhash,
        cardDetails: {
          commonInsights: raw.card_details.common_insights,
          compatibleTags: raw.card_details.compatible_tags,

          schmoozePredicts: {
            promptHeader:
              raw.card_details.schmooze_predicts?.prompt_header ?? '',
            prompt: raw.card_details.schmooze_predicts?.prompt ?? '',
          },
        },
        cardType: raw.card_type,
        contentType: raw.content_type ?? 'image',
        contentUrl: raw.content_url,
        postId: raw.post_id,
        prompt: raw.prompt,
        thumbnailUrl: raw.thumbnail_url ?? '',
      })),
      version: match.match_compatibility.version ?? 0,
      showCard: match.match_compatibility.show_card ?? true,
    },
    matchDetails: {
      chatroomId: match_details.chatroom_id,
      humorMatchPercentage: match_details.humor_match_percentage,
      locationText: match_details.location_text,
      otherUserMeta: {
        noteText: match_details.other_user_meta?.note_text ?? '',
      },
      otherUserStatus: match_details.other_user_status,
      distance: match_details.distance ?? -1,
      isUsingTravelPass: match_details.is_using_travel_pass ?? false,
    },
    otherUserProfile: {
      profileCompletionPercentage:
        other_user_profile.profile_completion_percentage ?? 0,
      artists: other_user_profile.artists?.map((artistRaw) => {
        return {
          externalId: artistRaw.external_id,
          externalSource: artistRaw.external_source,
          id: artistRaw.id,
          name: artistRaw.name,
          thumbnailUrl: artistRaw.thumbnail_url,
          title: artistRaw.title,
        };
      }),
      bio: other_user_profile.bio,

      dob: other_user_profile.dob,
      popularProfileMeta: other_user_profile.popular_profile_meta
        ? {
            body: other_user_profile.popular_profile_meta.body ?? '',
            isPopularProfile:
              other_user_profile.popular_profile_meta.is_popular_profile ??
              false,
            nudgeFor:
              other_user_profile.popular_profile_meta.nudge_for ?? 'COMPLIMENT',
          }
        : {
            body: '',
            isPopularProfile: false,
            nudgeFor: 'SUPERLIKE',
          },
      complimentBuyDropOffNudgeMeta:
        other_user_profile.compliment_buy_drop_off_nudge_meta
          ? {
              shouldNudge:
                other_user_profile.compliment_buy_drop_off_nudge_meta
                  .should_nudge ?? false,
            }
          : {
              shouldNudge: false,
            },
      firstName: other_user_profile.first_name,
      activityStatus: other_user_profile.activity_status ?? null,
      nudgeToVerify: other_user_profile.nudge_to_verify ?? false,
      allPrompts: other_user_profile.bio_prompt_responses,
      userBio: (other_user_profile.bio_prompt_responses || [])
        .map((p) => ({
          prompt: p.prompt,
          response: p.response,
          isExternal: p.is_external,
        }))
        .find((bio) => !bio.isExternal && bio.prompt?.toLowerCase() === 'bio'),
      bioPromptResponses: (other_user_profile.bio_prompt_responses ?? [])
        .map((p) => ({ ...p }))
        .filter((p) => !(p.prompt?.toLowerCase() === 'bio' && !p.is_external)),
      datingIntentions: other_user_profile.dating_intentions,
      drinkingHabit: other_user_profile.drinking_habit,
      height: other_user_profile.height,
      hometown: other_user_profile.hometown,
      languages: other_user_profile.languages,
      religiousBelief: other_user_profile.religious_belief,
      smokingHabit: other_user_profile.smoking_habit,
      gender: other_user_profile.gender,
      isProfileVerified: other_user_profile.is_profile_verified,
      memes: other_user_profile.memes,
      occupationalStatus: other_user_profile.occupational_status,
      prompt: other_user_profile.prompt,
      pronouns: other_user_profile.pronouns,
      school: other_user_profile.school,
      ugcUserData: {
        badgeUrl: other_user_profile.ugc_user_data.badge_url,
        rightSwipes: other_user_profile.ugc_user_data.right_swipes,
        state: other_user_profile.ugc_user_data.state,
        totalMemes: other_user_profile.ugc_user_data.total_memes,
        type: other_user_profile.ugc_user_data.type,
        profileUgcMemes: {
          totalCount:
            other_user_profile.ugc_user_data.profile_ugc_memes.total_count,
          items: matchUgcMemesTransformer(
            other_user_profile.ugc_user_data.profile_ugc_memes.items
          ),
        },
      },
      userId: other_user_profile.user_id,
      userMedia: other_user_profile.user_media.map((media) => {
        return {
          mediaType: media.media_type,
          photoUrl: media.photo_url,
          userMediaId: media.user_media_id,
          contentBlurhash: media.content_blurhash,
          thumbnailUrl: media.thumbnail_url ?? '',
          caption: media.caption,
        };
      }),
      watchlist: other_user_profile.watchlist?.map((watchlistRaw) => {
        return {
          externalId: watchlistRaw.external_id,
          externalSource: watchlistRaw.external_source,
          id: watchlistRaw.id,
          name: watchlistRaw.name,
          thumbnailUrl: watchlistRaw.thumbnail_url,
          title: watchlistRaw.title,
          type: watchlistRaw.type,
        };
      }),
      userMemeInsights: other_user_profile?.user_meme_insights
        ? other_user_profile.user_meme_insights?.map((insight) => {
            return {
              gradient: insight.gradient,
              graphic: insight.graphic,
              highlightWords: insight.highlight_words,
              id: insight.id,
              promptId: insight.prompt_id ?? 1,
              insightText: insight.insight_text,
              status: insight.status,
              pattern: insight.pattern,
              shareUrl: insight.share_url,
              createdAt: insight.created_at,
              profilePosition: insight.profile_position,
              isMothersDayInsight: insight.is_mothers_day_insight,
              source: insight.source,
            };
          })
        : [],
      work: other_user_profile.work,
      likeabilityPercentage: other_user_profile?.likeability_percentage,
      matchActionOnUserCount: other_user_profile?.match_action_on_user_count,
      bestMatchText: other_user_profile?.best_match_text,
      matchCity: other_user_profile.match_city,
      sunsign: other_user_profile.sunsign,
      userInterests:
        other_user_profile.user_interests?.map((interest) => ({
          id: interest.id,
          name: interest.name,
          displayName: interest.display_name,
          isUserGenerated: interest.is_user_generated,
          categoryId: interest.id,
        })) ?? [],
    },
    matchUserActions: match_user_actions
      ? {
          compliments: match_user_actions.compliments.map((compliment) => ({
            complimentedOnAsset: compliment.complimented_on_asset,
            message: compliment.message,
            section: compliment.section,
            version: compliment.version,
            meta: {
              artists: compliment.meta?.artists,
              photoDump: compliment.meta?.photo_dump,
              prompts: compliment.meta?.prompts,
              watchlist: compliment.meta?.watchlist,
              povMemes: {
                cardType:
                  compliment.meta?.pov_memes?.card_type ?? 'schmooze_predicts',
                commonInsights: compliment.meta?.pov_memes?.common_insights,
                compatibleTags: compliment.meta?.pov_memes?.compatible_tags,
                schmoozePredicts: {
                  id: compliment.meta?.pov_memes?.schmooze_predicts?.id ?? 0,
                  prompt:
                    compliment.meta?.pov_memes?.schmooze_predicts?.prompt ?? '',
                  promptHeader:
                    compliment.meta?.pov_memes?.schmooze_predicts
                      ?.prompt_header ?? '',
                  url: compliment.meta?.pov_memes?.schmooze_predicts?.url,
                },
              },
              userMemeInsights: {
                gradient: compliment.meta?.user_meme_insights?.gradient ?? [],
                graphic: compliment.meta?.user_meme_insights?.graphic ?? '',
                highlightWords:
                  compliment.meta?.user_meme_insights?.highlight_words ?? [],
                id: compliment.meta?.user_meme_insights?.id ?? 0,
                promptId: compliment.meta?.user_meme_insights?.prompt_id ?? 1,
                insightText:
                  compliment.meta?.user_meme_insights?.insight_text ?? '',
                pattern: compliment.meta?.user_meme_insights?.pattern ?? '',
                isMothersDayInsight:
                  compliment.meta?.user_meme_insights?.is_mothers_day_insight ??
                  false,
                source: compliment.meta?.user_meme_insights?.source ?? '',
              },
              userInterests: {
                interests:
                  compliment.meta?.user_interests?.interests.map(
                    (interest) => ({
                      id: interest.id,
                      displayName: interest.display_name,
                      categoryId: interest.category_id,
                    })
                  ) ?? [],
              },
            },
          })),
          isSuperliked: match_user_actions.is_superliked,
          hasCrush: match_user_actions.has_crush,
          actionByUserId: match_user_actions?.action_by_user_id,
          pokeNote: match_user_actions?.poke_note,
        }
      : { compliments: [], isSuperliked: false, hasCrush: false },
    isOracleMatch: match.is_oracle_match ?? false,
  };
  return transformedMatch;
};

export default transformSingleMatch;
