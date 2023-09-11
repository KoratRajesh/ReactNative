import { ComplimentRaw, Gender } from '@types';
import { CamelCasedPropertiesDeep } from 'type-fest';

interface GetAllMatchesAPIPayload {
  abortSignal?: AbortSignal;
  authToken: string;
  appState: 'HAS_OPENED_APP' | 'IS_USING_APP';
}

interface GetSchmoozedYouAPIPayload {
  abortSignal?: AbortSignal;
  authToken: string;
  limit: number;
  offset: number;
}

interface GetSchmoozedYouAPIResponse {
  success: boolean;
  data: {
    total_count: number;
    schmoozed_you_matches: { match_suggestion: MatchRaw; score: number }[];
  };
}

interface GetAllMatchesAPIResponse {
  success: boolean;
  data: DataRaw;
}
interface DataRaw {
  successful_matches: MatchRaw[];
  pending_matches: MatchRaw[];
  schmoozed_you_matches: MatchRaw[];
  match_widget: MatchWidgetRaw;
  total_schmoozed_you_matches_count: number;
}

interface MatchWidgetRaw {
  show_widget: boolean;
  widget_details: WidgetDetailsRaw;
}

interface WidgetDetailsRaw {
  show_progress_bar?: boolean;
  progress_bar_state?: ProgressBarStateRaw;
  reacted_schmooze?: ReactedSoozeRaw;
  reacted_snooze?: ReactedSoozeRaw;
}

interface ProgressBarStateRaw {
  widget_text?: string;
  meme_swipes?: number;
  widget_user_photos?: string[];
}

interface ReactedSoozeRaw {
  widget_text?: string;
  widget_user_photos?: string[];
}

interface MatchRaw {
  other_user_profile: OtherUserProfileRaw;
  match_details: MatchDetailsRaw;
  match_compatibility: MatchCompatibilityRaw;
  match_user_actions: MatchUserActionsRaw;
}

interface MatchUserActionsRaw {
  compliments: ComplimentRaw[];
  is_superliked: boolean;
}

interface MatchCompatibilityRaw {
  pov: PovRaw[];
}

interface PovRaw {
  post_id: number;
  content_url: string;
  prompt: string;
}

interface MatchDetailsRaw {
  humor_match_percentage: number;
  chatroom_id: string;
  other_user_status: boolean;
  other_user_meta: OtherUserMetaRaw;
  location_text: string;
}

interface OtherUserMetaRaw {
  note_text: string;
}

interface OtherUserProfileRaw {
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
}

interface ArtistRaw {
  id: number;
  external_id: string;
  external_source: string;
  title: string;
  name: string;
  thumbnail_url: string;
}

interface UgcUserDataRaw {
  right_swipes: string;
  badge_url: string;
  total_memes: string;
  rank: number;
  state: string;
  type: 'UGC_FEATURED_CREATOR' | 'UGC_NORMAL_CREATOR';
}

interface UserMediaRaw {
  photo_url: string;
  user_media_id: number;
  media_type: string;
}

interface WatchlistRaw {
  id: number;
  external_id: number;
  external_source: string;
  title: string;
  name: string;
  thumbnail_url: string;
  type: 'movies' | 'tv_shows';
}

type MatchUserActions = CamelCasedPropertiesDeep<MatchUserActionsRaw>;
type MatchProfile = CamelCasedPropertiesDeep<MatchRaw>;
export {
  GetAllMatchesAPIPayload,
  GetAllMatchesAPIResponse,
  MatchRaw,
  MatchWidgetRaw,
  MatchUserActionsRaw,
  MatchUserActions,
  GetSchmoozedYouAPIResponse,
  GetSchmoozedYouAPIPayload,
  MatchProfile,
};
