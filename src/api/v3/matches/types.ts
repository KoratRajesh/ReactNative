import { ComplimentRaw, Gender, Prompt, UserInterestRaw } from '@types';

import { CamelCasedPropertiesDeep } from 'type-fest';
import { MemeInsightRaw } from '@api/v2/meme-insights/types';

export interface GetAllMatchesAPIPayload {
  abortSignal?: AbortSignal;
  authToken: string;
  appState: 'HAS_OPENED_APP' | 'IS_USING_APP';
}

export interface GetPendingMatchedPayload {
  abortSignal?: AbortSignal;
  authToken: string;
}

export type GetShortcutPendingMatchedPayload = {
  abortSignal?: AbortSignal;
  authToken: string;
  offset?: number;
  limit?: number;
};

export interface GetPendingMatchAPIResponse {
  success: boolean;
  data: {
    match_widget: MatchWidgetRaw;
    pending_matches: MatchRaw[];
    schmoozed_you_matches: MatchRaw[];
    match_equation?: number[];
    show_travel_pass_card?: boolean;
  };
}
export interface GetTwoXMemePendingMatchAPIResponse {
  success: boolean;
  data: {
    match_widget: MatchWidgetRaw;
    pending_matches: MatchRaw[];
    match_equation?: number[];
  };
}
export interface GetShortcutPendingMatchAPIResponse {
  success: boolean;
  data: {
    pending_matches: MatchRaw[];
    pending_matches_total_count: number;
    blurred_photos: string[];
    gratification_meta: GratificationMetaRaw[];
    is_eligible_for_shortcut_v2: boolean;
    is_shortcut_min_posts_interacted: boolean;
    can_schedule_reminder: boolean;
  };
}
export interface GratificationMetaRaw {
  profile_photo: string;
}

export interface GetSchmoozedYouAPIPayload {
  abortSignal?: AbortSignal;
  authToken: string;
  limit: number;
  offset: number;
}

export interface GetSchmoozedYouAPIResponse {
  success: boolean;
  data: {
    total_count: number;
    schmoozed_you_matches: { match_suggestion: MatchRaw; score: number }[];
  };
}

export interface GetAllMatchesAPIResponse {
  success: boolean;
  data: DataRaw;
}
export interface DataRaw {
  successful_matches: MatchRaw[];
  pending_matches: MatchRaw[];
  schmoozed_you_matches: MatchRaw[];
  match_widget: MatchWidgetRaw;
  total_schmoozed_you_matches_count: number;
}

export interface MatchWidgetRaw {
  show_widget: boolean;
  widget_details: WidgetDetailsRaw;
}

export interface WidgetDetailsRaw {
  show_progress_bar?: boolean;
  progress_bar_state?: ProgressBarStateRaw;
  reacted_schmooze?: ReactedSchmoozeRaw;
  reacted_snooze?: ReactedSnoozeRaw;
}

export interface ProgressBarStateRaw {
  widget_text?: string;
  meme_swipes?: number;
  widget_user_photos?: string[];
  show_plus_sign_after_photos?: boolean;
}

export interface ReactedSnoozeRaw {
  widget_text?: string;
  widget_user_photos?: string[];
  show_plus_sign_after_photos?: boolean;
}

export interface ReactedSchmoozeRaw {
  widget_text: string;
  widget_user_photos: string[];
  show_plus_sign_after_photos: boolean;
  switch_to_custom_state: boolean;
  custom_state_details: CustomStateDetailsRaw;
}

export interface CustomStateDetailsRaw {
  min_post_interactions: number;
  widget_text: string;
  widget_user_photos: string[];
}

export interface MatchRaw {
  created_at_cache?: number;
  other_user_profile: OtherUserProfileRaw;
  invite_your_crush_details: InviteYourCrushDetailsRaw | null;
  match_details: MatchDetailsRaw;
  match_compatibility: MatchCompatibilityRaw;
  match_user_actions: MatchUserActionsRaw;
  poke_suggestion_meta?: PokeSuggestionMetaRaw;
  match_profile_highlights?: { icon_url: string; text: string }[];
  boost_nudge_meta?: {
    should_nudge: boolean;
  };
  is_oracle_match?: boolean;
  query_text?: string;
}

export interface OtherUserMiniProfileRaw {
  user_id: number;
  first_name: string;
  gender: Gender;
  dob: Date;
  profile_photo_url: string;
  is_profile_verified: boolean;
  activity_status: string | null;
}

export interface SyMiniViewRaw {
  match_created_at: number; // epoch millis
  other_user_profile: OtherUserMiniProfileRaw;
  match_details: MatchDetailsRaw;
  match_user_actions: MatchUserActionsRaw;
  match_profile_highlights: { icon_url: string; text: string }[];
  cursor: string;
  is_oracle_match?: boolean;
}

export interface PokeSuggestionMetaRaw {
  last_viewed_str: string;
  profile_highlights: { icon_url: string; text: string }[];
  fomo_timer_remaining_seconds: number;
  is_first_view: boolean;
}

export interface InviteYourCrushDetailsRaw {
  invite_user_type: 'INVITEE' | 'INVITER';
  invitee_name: string;
  invitee_provider_meta: string;
  description: string;
  invited_date_msg: string;
  invite_message: string;
}
export interface MatchUserActionsRaw {
  compliments: ComplimentRaw[];
  is_superliked: boolean;
  has_crush?: boolean;
  action_by_user_id?: number;
  poke_note?: string | null;
}

export interface MatchCompatibilityRaw {
  pov: PovRaw[];
  show_card: boolean;
  version: number;
}

export type CardDetailsRaw = {
  compatible_tags?: {
    tags: string[];
    header: string;
  };
  common_insights?: {
    prompt: string;
  };
  schmooze_predicts?: {
    prompt: string;
    prompt_header: string;
  };
};

interface PovRaw {
  post_id: number;
  content_url: string;
  content_blurhash: string;
  prompt: string;
  content_type: 'image' | 'video';
  card_type: 'compatible_tags' | 'common_insights' | 'schmooze_predicts';
  card_details: CardDetailsRaw;
  thumbnail_url: string;
}

export interface MatchDetailsRaw {
  humor_match_percentage: number;
  chatroom_id: string;
  other_user_status?: boolean;
  other_user_meta?: OtherUserMetaRaw;
  distance?: number;
  location_text?: string;
  is_using_travel_pass?: boolean;
}

export interface OtherUserMetaRaw {
  note_text: string;
}

export interface OtherUserProfileRaw {
  activity_status: string | null;
  nudge_to_verify: boolean;
  prompt: string;
  pronouns: string[];
  user_media: UserMediaRaw[];
  dob: Date;
  user_id: number;
  bio: string;
  first_name: string;
  gender: Gender;
  ugc_user_data: UgcUserDataRaw;
  watchlist: WatchlistRaw[];
  artists: ArtistRaw[];
  profile_completion_percentage: number;
  memes: string[];
  is_profile_verified: boolean;
  occupational_status: string;
  work: string;
  school: string;
  hometown: string;
  dating_intentions: string;
  religious_belief: string;
  height: string;
  drinking_habit: string;
  smoking_habit: string;
  languages: string[];
  bio_prompt_responses: Prompt[];
  user_bio?: Prompt;
  popular_profile_meta: {
    is_popular_profile: boolean;
    body: string;
    nudge_for: 'COMPLIMENT' | 'SUPERLIKE' | 'ALL';
  };
  compliment_buy_drop_off_nudge_meta?: {
    should_nudge: boolean;
  };
  user_meme_insights: MemeInsightRaw[];
  likeability_percentage?: number;
  match_action_on_user_count?: number;
  best_match_text?: string;
  match_city: string;
  sunsign: string;
  user_interests: UserInterestRaw[];
  allPrompts: Prompt[];
}

export interface ArtistRaw {
  id: number;
  external_id: string;
  external_source: string;
  title: string;
  name: string;
  thumbnail_url: string;
}

export interface MatchUgcMemesRaw {
  ugc_meme_id: number;
  url: string;
  thumbnail_url: string;
  media_type: 'image' | 'video';
  has_audio: boolean;
  content_blurhash: string;
  is_pinned: boolean;
}

export interface UgcUserDataRaw {
  right_swipes: string;
  badge_url: string;
  total_memes: string;
  state: string;
  type: 'UGC_FEATURED_CREATOR' | 'UGC_NORMAL_CREATOR';
  profile_ugc_memes: {
    total_count: number;
    items: MatchUgcMemesRaw[];
  };
}

export interface UserMediaRaw {
  photo_url: string;
  user_media_id: number;
  media_type: string;
  content_blurhash: string;
  thumbnail_url: string;
  caption?: string;
}

export interface WatchlistRaw {
  id: number;
  external_id: number;
  external_source: string;
  title: string;
  name: string;
  thumbnail_url: string;
  type: 'movies' | 'tv_shows';
}
export type OracleCuratedForYouRaw = {
  categories: OracleCuratedForYouCategorieRaw[];
  capture_about_me: boolean;
  capture_ideal_match: boolean;
  any_about_me_data: boolean;
  any_ideal_match_data: boolean;
  state: 'NO_MATCHES' | 'HAS_MATCHES' | 'ALL_REACTED' | 'NO_DATA';
  should_enable_notify: boolean;
  curation_id?: string;
  matchmaker_insight?: MemeInsightRaw;
  reset_count: number;
};

// export type MatchmakerInsightRaw = {
//   insight_text: string;
//   user_meme_insight_id: number;
//   highlight_words: string[];
//   created_at: string;
//   meeting_session_id: string;
//   graphic: string;
//   gradient: string[];
//   id: number;
//   pattern: string;
//   is_mothers_day_insight?: boolean;
//   prompt_id?: number;
//   source?: string;
// };

export type OracleCuratedForYouCategorieRaw = {
  profiles: ProfileRaw[];
  count: number;
  category_name: string;
  category_header: string;
};
export type GlobalSerchMiniProfilesRaw = {
  profiles: ProfileRaw[];
  bottom_sheet_meta: BottomSheetMetaRaw;
  query_id: string;
  search_suggestions: string[];
};
export type ProfileRaw = {
  user_id: number;
  first_name: string;
  profile_photo_thumbnail_url: string;
  profile_photo_url: string;
  profile_photo_url_mini_view: string;
  gender: Gender;
  dob: Date;
  is_profile_verified: boolean;
  revealed: boolean;
  pronouns: string[];
  location_text: string;
};
export type GlobalAISerchHistoryResponseRaw = {
  search_history: SearchHistoryRaw[];
  search_after?: string;
  count?: number;
};
export type SearchHistoryRaw = {
  query: string;
  id: string;
};
export enum BottomSheetMetaType {
  NO_RESULTS_FOUND = 'NO_RESULTS_FOUND',
  INVALID_SEARCH = 'INVALID_SEARCH',
}
export enum CtaType {
  UPDATE_MATCH_PREFERENCE = 'UPDATE_MATCH_PREFERENCE',
  TRAVEL_PASS_PURCHASE_NUDGE = 'TRAVEL_PASS_PURCHASE_NUDGE',
  TRAVEL_PASS_UPDATE_MATCH_LOCATION = 'TRAVEL_PASS_UPDATE_MATCH_LOCATION',
}
export type BottomSheetMetaRaw = {
  type: BottomSheetMetaType;
  title: string;
  body: string;
  category: string;
  notify_me_box_meta?: {
    show: boolean;

    cta_enabled: boolean;
  };
  search_suggestions?: {
    heading: string;
    suggestions: {
      title: string;
      subtitle: string;
    }[];
  };
  cta_1: {
    type: CtaType;
  };
  cta_2: {
    type: CtaType;
  };
};
export type BottomSheetMeta = CamelCasedPropertiesDeep<BottomSheetMetaRaw>;
export type GlobalAISerchHistoryResponse =
  CamelCasedPropertiesDeep<GlobalAISerchHistoryResponseRaw>;
export type SearchHistory = CamelCasedPropertiesDeep<SearchHistoryRaw>;
export type Profile = CamelCasedPropertiesDeep<ProfileRaw>;
export type GlobalSerchMiniProfiles =
  CamelCasedPropertiesDeep<GlobalSerchMiniProfilesRaw>;
export type OracleCuratedForYouCategorie =
  CamelCasedPropertiesDeep<OracleCuratedForYouCategorieRaw>;
export type GratificationMeta = CamelCasedPropertiesDeep<GratificationMetaRaw>;
export type MatchUserActions = CamelCasedPropertiesDeep<MatchUserActionsRaw>;
export type MatchProfile = CamelCasedPropertiesDeep<MatchRaw>;
export type SyMiniViewProfile = CamelCasedPropertiesDeep<SyMiniViewRaw>;
export type IPov = CamelCasedPropertiesDeep<PovRaw>;
export type IPovCardDetails = CamelCasedPropertiesDeep<CardDetailsRaw>;
export type ReactedSchmooze = CamelCasedPropertiesDeep<ReactedSchmoozeRaw>;
export type ReactedSnooze = CamelCasedPropertiesDeep<ReactedSnoozeRaw>;
export type MatchUgcMemes = CamelCasedPropertiesDeep<MatchUgcMemesRaw>;
export type OtherUserMedia = CamelCasedPropertiesDeep<UserMediaRaw>;
export type UgcUserData = CamelCasedPropertiesDeep<UgcUserDataRaw>;
export type InviteYourCrushDetails =
  CamelCasedPropertiesDeep<InviteYourCrushDetailsRaw>;
export type CustomStateDetails =
  CamelCasedPropertiesDeep<CustomStateDetailsRaw>;
export type Widget = ReactedSnooze & {
  switchToCustomState?: boolean;
  customStateDetails?: CustomStateDetails;
};
// export type MatchmakerInsight = CamelCasedPropertiesDeep<MatchmakerInsightRaw>;
