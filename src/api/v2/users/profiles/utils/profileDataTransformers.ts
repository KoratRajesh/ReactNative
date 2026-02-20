import { FlowName } from '@api/v1/auth/types';
import {
  Artist,
  Badge,
  Gender,
  MatchProfile,
  MemeSeed,
  UserMedia,
  UserProfile,
  WatchlistItem,
} from '@types';
import { getDobString, mapValueToReviewState } from '@utils';
import {
  ArtistRawData,
  OtherUserProfileRawData,
  SaveUserProfileAPIInputData,
  UserMediaRawData,
  UserProfilePayloadData,
  UserProfileRawData,
  WatchlistItemRawData,
} from '../types';

function transformRawDataToInterest(interestsList: ArtistRawData[]): Artist[];
function transformRawDataToInterest(
  interestsList: WatchlistItemRawData[]
): WatchlistItem[];
function transformRawDataToInterest(
  interestsList: (ArtistRawData | WatchlistItemRawData)[]
): (Artist | WatchlistItem)[] {
  let isWatchlist = true;

  const parsedData = interestsList.map(
    ({ external_id, external_source, thumbnail_url, ...data }) => {
      isWatchlist = isWatchlist && 'type' in data;

      return {
        externalId: external_id,
        externalSource: external_source,
        thumbnailUrl: thumbnail_url,
        ...data,
      };
    }
  );

  if (isWatchlist) {
    return parsedData as WatchlistItem[];
  }

  return parsedData as Artist[];
}
const transformRawDataToUserMedia = (
  userMediaData: UserMediaRawData[]
): UserMedia[] => {
  return userMediaData.map((data) => {
    return {
      mediaType: data.media_type,
      photoUrl: data.photo_url,
      userMediaId: data.user_media_id,
      humanFaceReviewState: data.human_face_review_state,
      cloudinaryPublicId: data.cloudinary_public_id,
      isVerified: data.is_verified ?? false,
      verificationState: data.verification_state ?? 'NA',
      caption: data.caption,
    };
  });
};

const convertResToProfileData = (data: UserProfileRawData): UserProfile => {
  const artists = transformRawDataToInterest(data.artists ?? []);
  const watchlist = transformRawDataToInterest(data.watchlist ?? []);
  const reviewState = mapValueToReviewState(data.review_state);
  const userMedia = transformRawDataToUserMedia(data.user_media ?? []);

  return {
    retryVerificationAfterTs: data.retry_verification_after_ts ?? 0,
    emailNotificationMeta: data.email_notification_meta
      ? {
          altEmail: data.email_notification_meta.alt_email ?? '',
          isNotificationOn:
            data.email_notification_meta.is_notification_on ?? false,
        }
      : {
          altEmail: '',
          isNotificationOn: false,
        },
    artists,
    watchlist,
    reviewState,
    activeChatroomCount: data.active_chatroom_count,
    profileCompletionPercentage: data.profile_completion_percentage ?? 0,

    activeMatchesCount: data.active_matches,
    bio: data.bio,
    dob: new Date(data.dob_ts),
    firstName: data.first_name,
    fullFirstName: data.full_first_name,
    isNameHidden: data.is_name_hidden,
    incognitoStatus: data.incognito_status,
    hometown: data.hometown,
    languages: data.languages ?? [],
    gallery: data.gallery,
    gender: data.gender,
    hasExpandedMatchesBracket: data.should_expand_match_age_bracket,
    hasMatchesSlightlyAway: data.is_gte_match_distance_allowed,
    isDeleted: data.is_deleted,
    isOnboardingComplete: data.is_profile_complete,
    flowName: data.onboarding_flow || FlowName.DEFAULT,
    location: data.location_text,
    matchWithGenders: data.match_with_gender
      ? (data.match_with_gender.split(',') as Gender[])
      : [],
    matchWithMaxAge: data.match_with_max_age,
    matchWithMinAge: data.match_with_min_age,
    maxMatchDistance: data.max_match_distance,
    memes: data.memes,
    occupationalStatus: data.occupational_status,
    profilePhotoUrl: data.profile_photo,
    prompt: data.prompt,
    pronouns: data.pronouns,
    school: data.school,
    allPrompts: data.bio_prompt_responses,
    drinkingHabit: data.drinking_habit,
    userBio: (data.bio_prompt_responses || [])
      .map((p, i) => ({
        prompt: p.prompt,
        response: p.response,
        isExternal: p.is_external,
        originalIndex: i,
      }))
      .find((bio) => !bio.isExternal && bio.prompt?.toLowerCase() === 'bio'),
    bioPromptResponses: (data.bio_prompt_responses ?? [])
      .map((p, i) => ({ ...p, originalIndex: i }))
      .filter((p) => !(p.prompt?.toLowerCase() === 'bio' && !p.is_external)),
    datingIntentions: data.dating_intentions,
    onboardingStatus: data.onboarding_status,
    religiousBelief: data.religious_belief,
    smokingHabit: data.smoking_habit,
    height: data.height,
    userId: data.user_id,
    userUuid: data.user_uuid,
    userMedia,
    hasApprovedGalleryMedia: data.has_approved_gallery_media,
    shouldForceVerify: data.should_force_verify,
    work: data.work,
    isWhitelistedUser: data.is_whitelisted_user,
    allowUxCamRecording: data.allow_ux_cam_recording ?? false,
    isProfileVerified: data.is_profile_verified,
    verificationState: data.verification_state,
    city: data.city,
    state: data.state,
    userLoginMethod: data.user_login_method,
    poseChallengeState: data.pose_challenge_state ?? 'NA',
    hasAnySuccessfulProfileVerification:
      data.has_any_successful_profile_verification,
    badges: data.badges
      ? (data.badges.map((badge) => {
          return {
            id: badge.id,
            type: badge.type,
            url: badge.url,
          };
        }) as Badge[])
      : [],
    poseChallengeLog: {
      poseChallengeState: data.pose_challenge_log?.pose_challenge_state,
      url: data.pose_challenge_log?.url,
    },
    humanFaceReviewState: data.human_face_review_state,
    isInstagramLinked: data.is_instagram_linked,
    receivedProfileCompletionReward: data.received_profile_completion_reward,
    pauseStatus: data.pause_status,
    isResetOperationPending: data.is_reset_operation_pending,
    showRatingCard: data.show_rating_card,
    hasEnabledReadReceipts: data.has_enabled_read_receipts,
    communityHandleName: data.community_handle_name,
    obfuscatedReferrerId: data.obfuscated_refferrer_id,
    onboardingCompletedAt: data.onboarding_completed_at,
    profileCreatedAt: data.profile_created_at,
    matchCity: data.match_city,
    matchLocationLat: data.match_location_lat,
    matchLocationLon: data.match_location_lon,
    dobTs: data.dob_ts,
    interests:
      data.interests?.map((interest) => ({
        id: interest.id,
        categoryId: interest.category_id,
        name: interest.name,
        displayName: interest.display_name,
        isUserGenerated: interest.is_user_generated,
      })) ?? [],
    sunsign: data.sunsign,
  };
};

const transformUserMediaToRawData = (
  userMedia: UserMedia[]
): UserMediaRawData[] => {
  return userMedia.map((media) => {
    return {
      media_type: media.mediaType,
      photo_url: media?.photoUrl || '',
      user_media_id: media.userMediaId,
      human_face_review_state: media.humanFaceReviewState,
      cloudinary_public_id: media.cloudinaryPublicId,
      is_verified: media.isVerified,
      verification_state: media.verificationState,
      caption: media.caption || null,
    };
  });
};
const transformInterestToRawData = <T extends number | string>(interest: {
  externalIds: T[];
  externalSource?: string;
}): {
  external_ids: T[];
  external_source?: string;
} => {
  const parsedData = {
    external_source: interest.externalSource,
    external_ids: interest.externalIds,
  };

  return parsedData;
};

const transformWatchlistToRawData = (watchlist: {
  entities: Array<{
    externalId: number;
    type: string;
  }>;
  externalSource?: string;
}): {
  entities: Array<{
    external_id: number;
    type: string;
  }>;
  external_source?: string;
} => {
  const entities = watchlist.entities.map((item) => ({
    external_id: item.externalId,
    type: item.type,
  }));

  return {
    entities,
    external_source: watchlist.externalSource,
  };
};

const convertProfileDataToPayload = (
  userData: SaveUserProfileAPIInputData
): UserProfilePayloadData => {
  const transformedData: Nullable<UserProfilePayloadData> = {
    bio: userData.bio,
    first_name: userData.firstName,
    is_name_hidden: userData.isNameHidden,
    incognito_status: userData.incognitoStatus,
    gallery: userData.gallery,
    gender: userData.gender,
    is_gte_match_distance_allowed: userData.hasMatchesSlightlyAway,
    drinking_habit: userData.drinkingHabit,
    religious_belief: userData.religiousBelief,
    smoking_habit: userData.smokingHabit,
    hometown: userData.hometown,
    languages: userData.languages,
    bio_prompt_responses: userData.bioPromptResponses,
    onboarding_status: userData.onboardingStatus,
    location_lat: userData.locationLat,
    location_lon: userData.locationLon,
    match_with_gender: userData.matchWithGenders,
    match_with_max_age: userData.matchWithMaxAge,
    match_with_min_age: userData.matchWithMinAge,
    max_match_distance: userData.maxMatchDistance,
    dating_intentions: userData.datingIntentions,
    memes: userData.memes,
    pause_status: userData.pauseStatus,
    occupational_status: userData.occupationalStatus,
    profile_photo: userData.profilePhoto,
    prompt: userData.prompt,
    pronouns: userData.pronouns,
    height: userData.height,
    school: userData.school,
    should_expand_match_age_bracket: userData.hasExpandedMatchesBracket,
    work: userData.work,
    has_enabled_read_receipts: userData.hasEnabledReadReceipts,
    sunsign: userData.sunsign,
  };

  const artists = userData.artists
    ? transformInterestToRawData(userData.artists)
    : null;
  if (artists) {
    transformedData.artists = artists;
  }

  const watchlist = userData.watchlist
    ? transformWatchlistToRawData(userData.watchlist)
    : null;
  if (watchlist) {
    transformedData.watchlist = watchlist;
  }

  const dob = userData.dob ? getDobString(userData.dob) : null;
  if (dob) {
    transformedData.dob = dob;
  }

  const userMedia = userData.userMedia
    ? transformUserMediaToRawData(userData.userMedia)
    : null;
  if (userMedia) {
    transformedData.user_media = userMedia;
  }

  const userMediaVerification = userData.userMediaVerification
    ? transformUserMediaToRawData(userData.userMediaVerification)
    : null;
  if (userMediaVerification) {
    transformedData.user_media_verification = userMediaVerification;
  }
  // Only register those entries which hold value or are set null explicitly.
  const filteredPayload = {};
  for (const key in transformedData) {
    if (transformedData[key] !== undefined) {
      filteredPayload[key] = transformedData[key];
    }
  }

  return filteredPayload;
};

const convertResToMatchProfileData = (
  data: OtherUserProfileRawData
): MatchProfile => {
  const artists = transformRawDataToInterest(data.artists);
  const watchlist = transformRawDataToInterest(data.watchlist);
  const userMedia = transformRawDataToUserMedia(data.user_media);

  return {
    artists,
    watchlist,
    bio: data.bio,
    chatRoomId: data.chatroomId,
    dob: new Date(data.dob),
    firstName: data.first_name,
    isNameHidden: data.is_name_hidden ?? false,
    gallery: data.gallery,
    gender: data.gender,
    hasSchmoozed: data.other_user_status ?? false,
    humorMatchPercent: data.humor_match_percentage ?? 0,
    drinkingHabit: data.drinking_habit,
    religiousBelief: data.religious_belief,
    datingIntentions: data.dating_intentions,
    smokingHabit: data.smoking_habit,
    location: data.location_text,
    matchReasons:
      data.match_reasons?.map((reasonRaw) => {
        return {
          contentUrl: reasonRaw.content_url,
          description: reasonRaw.desc,
          postId: reasonRaw.post_id,
          title: reasonRaw.title,
        };
      }) ?? [],
    memes: data.memes,
    memeSeeds:
      data.match_tags?.map((seed) => {
        return {
          id: seed.tag_id,
          name: seed.tag_name,
        } as MemeSeed;
      }) ?? [],
    occupationalStatus: data.occupational_status,
    profilePhotoUrl: data.profile_photo,
    prompt: data.prompt,
    pronouns: data.pronouns,
    school: data.school,
    userId: data.user_id,
    userUuid: data.user_uuid,
    userMedia,
    work: data.work,
    height: data.height,
    hometown: data.hometown,
    languages: data.languages,
    isProfileVerified: data.is_profile_verified,
    badges: data.badges,
    allPrompts: data.bio_prompt_responses,
    userBio: (data.bio_prompt_responses || [])
      .map((p, i) => ({
        prompt: p.prompt,
        response: p.response,
        isExternal: p.is_external,
        originalIndex: i,
      }))
      .find((bio) => !bio.isExternal && bio.prompt?.toLowerCase() === 'bio'),
    bioPromptResponses: (data.bio_prompt_responses ?? [])
      .map((p, i) => ({ ...p, originalIndex: i }))
      .filter((p) => !(p.prompt?.toLowerCase() === 'bio' && !p.is_external)),
    // TODO: Add match note
  };
};

export {
  convertProfileDataToPayload,
  convertResToMatchProfileData,
  convertResToProfileData,
};
