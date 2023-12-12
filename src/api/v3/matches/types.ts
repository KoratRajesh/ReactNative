import { ComplimentRaw, Gender, Prompt } from '@types';
import { CamelCasedPropertiesDeep } from 'type-fest';

export interface GetAllMatchesAPIPayload {
  abortSignal?: AbortSignal;
  authToken: string;
  appState: 'HAS_OPENED_APP' | 'IS_USING_APP';
}

export interface GetPendingMatchedPayload {
  abortSignal?: AbortSignal;
  authToken: string;
}

export interface GetPendingMatchAPIResponse {
  success: boolean;
  data: {
    match_widget: MatchWidgetRaw;
    pending_matches: MatchRaw[];
  };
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
  reacted_schmooze?: ReactedSoozeRaw;
  reacted_snooze?: ReactedSoozeRaw;
}

export interface ProgressBarStateRaw {
  widget_text?: string;
  meme_swipes?: number;
  widget_user_photos?: string[];
}

export interface ReactedSoozeRaw {
  widget_text?: string;
  widget_user_photos?: string[];
}

export interface MatchRaw {
  other_user_profile: OtherUserProfileRaw;
  match_details: MatchDetailsRaw;
  match_compatibility: MatchCompatibilityRaw;
  match_user_actions: MatchUserActionsRaw;
}

export interface MatchUserActionsRaw {
  compliments: ComplimentRaw[];
  is_superliked: boolean;
}

export interface MatchCompatibilityRaw {
  pov: PovRaw[];
  show_card: boolean;
}

export interface PovRaw {
  post_id: number;
  content_url: string;
  prompt: string;
}
export type MetaRaw = {
  compatible_tags?: {
    compatibility_header: string;
    compatible_tags: string[];
  };
  common_insights?: {
    prompt: string;
  };
  schmooze_predicts?: {
    header: string;
    prompt: string;
  };
};

// interface PovRaw {
//   post_id: number;
//   content_url: string;
//   prompt: string;
//   tag_id: number;
//   humor_match_percentage: number;
//   card_type:
//     | 'meme(old)'
//     | 'compatible_tags'
//     | 'common_insights'
//     | 'schmooze_predicts';
//   content_type: 'image' | 'video';
//   meta: {
//     compatible_tags?: {
//       compatibility_header: string;
//       compatible_tags: string[];
//     };
//     common_insights?: {
//       prompt: string;
//     };
//     schmooze_predicts?: {
//       header: string;
//       prompt: string;
//     };
//   };
// }

export interface MatchDetailsRaw {
  humor_match_percentage: number;
  chatroom_id: string;
  other_user_status: boolean;
  other_user_meta: OtherUserMetaRaw;
  location_text: string;
}

export interface OtherUserMetaRaw {
  note_text: string;
}

export interface OtherUserProfileRaw {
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
}

export interface ArtistRaw {
  id: number;
  external_id: string;
  external_source: string;
  title: string;
  name: string;
  thumbnail_url: string;
}

export interface UgcUserDataRaw {
  right_swipes: string;
  badge_url: string;
  total_memes: string;
  rank: number;
  state: string;
  type: 'UGC_FEATURED_CREATOR' | 'UGC_NORMAL_CREATOR';
}

export interface UserMediaRaw {
  photo_url: string;
  user_media_id: number;
  media_type: string;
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

export type MatchUserActions = CamelCasedPropertiesDeep<MatchUserActionsRaw>;
export type MatchProfile = CamelCasedPropertiesDeep<MatchRaw>;
export type IPov = CamelCasedPropertiesDeep<PovRaw>;
export type IPovMeta = CamelCasedPropertiesDeep<MetaRaw>;
