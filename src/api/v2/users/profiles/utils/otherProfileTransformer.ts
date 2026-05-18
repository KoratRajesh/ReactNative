import { MatchUgcMemes, MatchUgcMemesRaw } from '@api/v3/matches/types';
import { OtherProfile, OtherProfileRaw } from '@types';

const transformOtherProfile = (rawProfile: OtherProfileRaw): OtherProfile => {
  const {
    match_compatibility,
    match_details,
    other_user_profile,
    is_oracle_match = false,
  } = rawProfile;
  return {
    matchCompatibility: {
      pov: match_compatibility.pov.map((raw) => ({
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
        contentBlurhash: raw.content_blurhash,
      })),
      version: match_compatibility.version ?? 0,
      showCard: match_compatibility.show_card ?? true,
    },
    matchDetails: {
      chatroomId: match_details.chatroom_id,
      humorMatchPercentage: match_details.humor_match_percentage,
      locationText: match_details.location_text,
      otherUserMeta: {
        noteText: match_details.other_user_meta?.note_text,
      },
      otherUserStatus: match_details.other_user_status,
      isBffMatch: match_details.is_bff_match,
    },
    otherUserProfile: {
      activityStatus: other_user_profile.activity_status,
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
      allPrompts: other_user_profile.bio_prompt_responses,
      userBio: (other_user_profile.bio_prompt_responses || [])
        .map((p) => ({
          prompt: p.prompt,
          response: p.response,
          isExternal: p.is_external,
        }))
        .find((bio) => !bio.isExternal && bio.prompt?.toLowerCase() === 'bio'),
      dob: other_user_profile.dob,
      firstName: other_user_profile.first_name,
      gender: other_user_profile.gender,
      isProfileVerified: other_user_profile.is_profile_verified,
      memes: other_user_profile.memes,
      occupationalStatus: other_user_profile.occupational_status,
      prompt: other_user_profile.prompt,
      pronouns: other_user_profile.pronouns,
      school: other_user_profile.school,
      bioPromptResponses: (other_user_profile.bio_prompt_responses ?? [])
        .map((p) => ({
          prompt: p.prompt,
          response: p.response,
          isExternal: p.is_external,
        }))
        .filter((p) => !p.isExternal && p.prompt?.toLowerCase() !== 'bio'),
      datingIntentions: other_user_profile.dating_intentions,
      drinkingHabit: other_user_profile.drinking_habit,
      height: other_user_profile.height,
      hometown: other_user_profile.hometown,
      languages: other_user_profile.languages,
      religiousBelief: other_user_profile.religious_belief,
      smokingHabit: other_user_profile.smoking_habit,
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
      sunsign: other_user_profile?.sunsign,
      userInterests:
        other_user_profile.user_interests?.map((interest) => ({
          id: interest.id,
          name: interest.name,
          displayName: interest.display_name,
          isUserGenerated: interest.is_user_generated,
          categoryId: interest.id,
        })) ?? [],
    },
    isOracleMatch: is_oracle_match,
  };
};

export const matchUgcMemesTransformer = (
  rawData: MatchUgcMemesRaw[]
): MatchUgcMemes[] => {
  return rawData.map((raw) => {
    return {
      contentBlurhash: raw.content_blurhash,
      hasAudio: raw.has_audio,
      mediaType: raw.media_type,
      thumbnailUrl: raw.thumbnail_url,
      ugcMemeId: raw.ugc_meme_id,
      url: raw.url,
      isPinned: raw.is_pinned,
    };
  });
};

export default transformOtherProfile;
