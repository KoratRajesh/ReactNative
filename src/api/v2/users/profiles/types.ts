import type {
  Gender,
  HumanFaceReviewState,
  MatchReasonRaw,
  MemeVibeRaw,
  OtherProfile,
  Prompt,
  ReviewState,
  UserInterestRaw,
  UserMedia,
  UserProfile,
} from '@types';

import { FlowName } from '@api/v1/auth/types';
import { SeedData } from '@api/v3/tags/types';
import { CamelCasedPropertiesDeep } from 'type-fest';
import { SaveMatchCityPayloadRaw } from '../search/types';

export type VerificationState =
  | 'NA'
  | 'UNDER_REVIEW'
  | 'UNDER_REVIEW__FACE_NOT_MATCH'
  | 'UNDER_REVIEW__POSE_NOT_MATCH'
  | 'REJECTED__FACE_NOT_MATCH'
  | 'REJECTED__POSE_NOT_MATCH'
  | 'VERIFIED'
  | 'REJECTED'
  | 'OLD_PROFILE_PHOTO_REINSTATED'
  | 'PLACEHOLDER';

interface BasePayload {
  authToken: string;
  abortSignal?: AbortSignal;
}

interface OtherUserPayload extends BasePayload {
  userId: number;
}

interface ArtistRawData {
  external_id: string;
  external_source: string;
  id: number;
  name: string;
  thumbnail_url: string;
  title: string;
}

interface UserMediaRawData {
  media_type: string;
  photo_url: string;
  cloudinary_public_id?: string;
  user_media_id: number;
  human_face_review_state: HumanFaceReviewState;
  is_verified: boolean;
  verification_state: VerificationState;
  caption?: string | null;
}

interface ArtistsPayloadData {
  external_ids: string[];
  external_source?: string;
}

interface WatchlistItemRawData {
  external_id: number;
  external_source: string;
  id: number;
  name: string;
  thumbnail_url: string;
  title: string;
  type: string;
}

interface BadgeRawData {
  id: number;
  type: string;
  url: string;
}

interface WatchlistPayloadData {
  entities: Array<{
    external_id: number;
    type: string;
  }>;
  external_source?: string;
}

interface BaseUserProfileRawData {
  artists: ArtistRawData[];
  bio: string;
  dob: string;
  first_name: string;
  is_name_hidden: boolean;
  gallery: string[];
  gender: Gender;
  location_lat: number;
  location_lon: number;
  location_text?: string;
  memes: string[];
  occupational_status: string;
  profile_photo: string;
  prompt: string;
  pronouns: string[];
  school: string;
  height: string;
  smoking_habit: string;
  drinking_habit: string;
  bio_prompt_responses: Prompt[];
  dating_intentions: string;
  onboarding_status: string;
  religious_belief: string;
  user_id: number;
  user_uuid: string;
  user_media: UserMediaRawData[];
  watchlist: WatchlistItemRawData[];
  work: string;
  hometown: string;
  languages: string[];
  badges: BadgeRawData[];
  is_profile_verified: boolean;
}

interface OtherUserProfileRawData extends BaseUserProfileRawData {
  chatroomId: string;
  distance: number;
  distance_code: string;
  humor_match_percentage?: number;
  locked_match: boolean;
  match_reasons?: MatchReasonRaw[];
  match_tags: MemeVibeRaw[];
  other_user_status?: boolean;
  ugc_user_data: {
    right_swipes: string;
    badge_url: string;
    total_memes: string;
    rank: number;
    state: string;
  };
}

export type RegisterProfileViewPayload = {
  authToken: string;
  payload: {
    flow_name:
      | 'SY_MINI_VIEW'
      | 'SY_FULL_VIEW'
      | 'SY_POST_MATCH_VIEW'
      | 'CHAT_PROFILE_VIEW'
      | 'MATCH_REC_VIEW'
      | 'U1_MATCH_REC_VIEW'
      | 'MATCH_FEEDBACK_VIEW'
      | 'SHORTCUT_FULL_VIEW'
      | 'POKE_MINI_VIEW'
      | 'POKE_FULL_VIEW'
      | 'AI_SEARCH_FULL_VIEW'
      | 'AI_SEARCH_MINI_VIEW'
      | 'POKE_SUGGESTION_MINI_VIEW'
      | 'POKE_SUGGESTION_FULL_VIEW'
      | 'U1_AIS_REVEAL_MINI_VIEW'
      | 'U1_AIS_REVEAL_FULL_VIEW'
      | 'U1_AIS_PENDING_FULL_VIEW'
      | 'U1_ORACLE_CURATED_MINI_VIEW'
      | 'U1_ORACLE_CURATED_FULL_VIEW';
    other_user_ids: number[];
    u1_ai_search_id?: string;
    curation_id?: string;
  };
};

interface UserProfileRawData extends BaseUserProfileRawData {
  email_notification_meta: {
    is_notification_on: boolean;
    alt_email: string;
  };
  retry_verification_after_ts: number;
  active_chatroom_count: number;
  profile_completion_percentage: number;
  incognito_status: boolean;
  active_matches: number;
  bio_prompt_asset: string;
  country_code: string;
  user_login_method: string;
  dob_ts: string;
  id: number;
  full_first_name: string;
  is_complete: boolean;
  is_deleted: boolean;
  is_gte_match_distance_allowed: boolean;
  is_interest_filled: boolean;
  is_profile_complete: boolean;
  onboarding_flow: FlowName;
  match_with_gender: string;
  match_with_max_age: number;
  match_with_min_age: number;
  max_match_distance: number;
  occupational_status: string;
  referred_profile_count: string;
  review_state: string;
  should_expand_match_age_bracket: boolean;
  show_rate_us_prompt: boolean;
  successful_matches: number;
  unlock_dating_switch: boolean;
  user_schmooze_region: string;
  pose_challenge_state: string;
  city: string;
  state: string;
  is_whitelisted_user?: boolean;
  pause_status: boolean;
  is_instagram_linked: boolean;
  allow_ux_cam_recording: boolean;
  has_approved_gallery_media: boolean;
  should_force_verify: boolean;
  verification_state:
    | 'NA'
    | 'UNDER_REVIEW'
    | 'VERIFIED'
    | 'REJECTED'
    | 'OLD_PROFILE_PHOTO_REINSTATED';
  has_any_successful_profile_verification: boolean;
  pose_challenge_log: {
    url: string;
    pose_challenge_state: 'NA' | 'UNDER_REVIEW' | 'VERIFIED' | 'REJECTED';
  };
  human_face_review_state: HumanFaceReviewState;
  received_profile_completion_reward: boolean;
  is_reset_operation_pending: boolean;
  show_rating_card: boolean;
  has_enabled_read_receipts: boolean;
  community_handle_name?: string;
  obfuscated_refferrer_id?: string;
  onboarding_completed_at?: string;
  profile_created_at?: string;
  match_city?: string;
  match_location_lat?: number;
  match_location_lon?: number;
  interests?: UserInterestRaw[];
  sunsign?: string;
}

interface SeedRaw {
  id: number;
  name: string;
}

type UserProfilePayloadData = Partial<{
  artists: ArtistsPayloadData;
  bio: string;
  dob: string;
  first_name: string;
  is_name_hidden: boolean;
  gallery: string[];
  gender: Gender;
  is_gte_match_distance_allowed: boolean;
  location_lat: number;
  location_lon: number;
  match_with_gender: Gender[];
  match_with_max_age: number;
  match_with_min_age: number;
  max_match_distance: number;
  meme_category: SeedRaw[];
  meme_interest: SeedRaw[];
  meme_language: SeedRaw[];
  meme_seed_items: SeedRaw[];
  memes: string[];
  occupational_status: string;
  profile_photo: string;
  prompt: string;
  pronouns: string[];
  school: string;
  drinking_habit: string;
  bio_prompt_responses: Prompt[];
  dating_intentions: string;
  onboarding_status: string;
  religious_belief: string;
  smoking_habit: string;
  hometown: string;
  languages: string[];
  should_expand_match_age_bracket: boolean;
  user_media: UserMediaRawData[];
  watchlist: WatchlistPayloadData;
  work: string;
  height: string;
  is_whitelisted_user?: boolean;
  user_media_verification: UserMediaRawData[];
  incognito_status: boolean;
  pause_status: boolean;
  has_enabled_read_receipts: boolean;
  sunsign: string;
}>;

type GetUserProfileAPI = (payload: BasePayload) => Promise<UserProfile>;
type GetOtherUserProfileAPI = (
  payload: OtherUserPayload
) => Promise<OtherProfile>;

type SaveUserProfileAPIInputData = Nullable<
  Partial<{
    artists: {
      externalIds: string[];

      // Not needed only when the array is empty. Otherwise mandatory in all cases.
      externalSource?: string;
    };
    bio: string;
    dob: Date;
    firstName: string;
    isNameHidden: boolean;
    gallery: string[];
    gender: Gender;
    hasExpandedMatchesBracket: boolean;
    hasMatchesSlightlyAway: boolean;
    locationLat: number;
    locationLon: number;
    matchWithGenders: Gender[];
    matchWithMaxAge: number;
    matchWithMinAge: number;
    maxMatchDistance: number;
    memeCategoryItems: SeedData[];
    memeInterestItems: SeedData[];
    memeLanguageItems: SeedData[];
    memeSeedItems: SeedData[];
    memes: string[];
    occupationalStatus: string;
    profilePhoto: string;
    prompt: string;
    pronouns: string[];
    school: string;
    drinkingHabit: string;
    bioPromptResponses: Prompt[];
    datingIntentions: string;
    onboardingStatus: string;
    smokingHabit: string;
    hometown: string;
    languages: string[];
    religiousBelief: string;
    profileCompletionPercentage?: number;
    height: string;
    userMedia: UserMedia[];
    incognitoStatus: boolean;
    userMediaVerification: UserMedia[];
    watchlist: {
      entities: Array<{
        externalId: number;
        type: string;
      }>;

      // Not needed only when the array is empty. Otherwise mandatory in all cases.
      externalSource?: string;
    };
    work: string;
    pauseStatus: boolean;
    hasEnabledReadReceipts: boolean;
    sunsign: string;
  }>
>;

interface SaveUserProfileAPIPayload extends BasePayload {
  userData: SaveUserProfileAPIInputData;
  isOnboarding: boolean;
  requireOnboardingFlow: boolean;
}

interface SaveUserProfileAPIResponse {
  review_state: string;
  is_new_profile_complete: boolean;
  is_profile_verified: boolean;
  verification_state: VerificationState;
  profile_completion_percentage: number;
  onboarding_flow: FlowName;
}

type SaveUserProfileAPI = (payload: SaveUserProfileAPIPayload) => Promise<{
  reviewState: ReviewState;
  verificationState: VerificationState;
  isProfileVerified: boolean;
  profileCompletionPercentage: number;
  flowName: FlowName;
}>;

export interface ToggleEmailNotificationStatusApiPayload extends BasePayload {
  payload: {
    alt_email?: string;
    is_notification_on: boolean;
  };
}

export interface ViewProfileApiResponse {
  success: boolean;
  data?: {
    sy_full_view?: Record<string, number>;
  };
}

export interface SaveAltEmailApiPayload extends BasePayload {
  payload: {
    alt_email?: string;
    is_notification_on: boolean;
    flow: 'SECURE_ACCOUNT' | 'EMAIL_NOTIFICATION';
  };
}

export interface SaveAltEmailApiResponse {
  success: boolean;
}

// Interest types
export interface SaveInterestsPayload extends BasePayload {
  interests: UserInterestRaw[];
}

export interface SaveInterestsApiResponse {
  data: {
    success: boolean;
    interests: UserInterestRaw[];
    profile_completion_percentage: number;
  };
}

type NearbyRegionApiResponseRaw = {
  data: {
    nearest_regions: SaveMatchCityPayloadRaw[];
  };
};
type NearbyRegionApiResponse =
  CamelCasedPropertiesDeep<NearbyRegionApiResponseRaw>;
export type {
  ArtistRawData,
  ArtistsPayloadData,
  GetOtherUserProfileAPI,
  GetUserProfileAPI,
  NearbyRegionApiResponse,
  NearbyRegionApiResponseRaw,
  OtherUserProfileRawData,
  SaveUserProfileAPI,
  SaveUserProfileAPIInputData,
  SaveUserProfileAPIResponse,
  UserMediaRawData,
  UserProfilePayloadData,
  UserProfileRawData,
  WatchlistItemRawData,
  WatchlistPayloadData,
};
