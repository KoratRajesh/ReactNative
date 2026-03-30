import { SyMiniViewProfile, SyMiniViewRaw } from '../types';

const transformSyMiniView = (match: SyMiniViewRaw): SyMiniViewProfile => {
  return {
    matchCreatedAt: match.match_created_at,
    otherUserProfile: {
      userId: match.other_user_profile.user_id,
      firstName: match.other_user_profile.first_name,
      gender: match.other_user_profile.gender,
      dob: new Date(match.other_user_profile.dob),
      profilePhotoUrl: match.other_user_profile.profile_photo_url,
      isProfileVerified: match.other_user_profile.is_profile_verified,
      activityStatus: match.other_user_profile.activity_status,
    },
    matchDetails: {
      chatroomId: match.match_details.chatroom_id,
      humorMatchPercentage: match.match_details.humor_match_percentage,
      otherUserStatus: match.match_details.other_user_status ?? false,
      otherUserMeta: {
        noteText: match.match_details.other_user_meta?.note_text ?? '',
      },
      locationText: match.match_details.location_text,
    },
    matchUserActions: {
      compliments: match.match_user_actions.compliments.map((compliment) => ({
        complimentedOnAsset: {
          id: compliment.complimented_on_asset.id,
          url: compliment.complimented_on_asset.url,
          thumbnailUrl: compliment.complimented_on_asset.thumbnail_url,
          contentType: compliment.complimented_on_asset.content_type,
          meta: {
            prompt: compliment.complimented_on_asset.meta?.prompt ?? '',
            bio: compliment.complimented_on_asset.meta?.bio ?? '',
          },
        },
        message: compliment.message,
        section: compliment.section,
      })),
      isSuperliked: match.match_user_actions.is_superliked,
      hasCrush: match.match_user_actions.has_crush ?? false,
      actionByUserId: match.match_user_actions.action_by_user_id,
      pokeNote: match.match_user_actions.poke_note,
    },
    matchProfileHighlights: match.match_profile_highlights.map((highlight) => ({
      iconUrl: highlight.icon_url,
      text: highlight.text,
    })),
    cursor: match.cursor,
    isOracleMatch: match.is_oracle_match ?? false,
  };
};

export { transformSyMiniView };
