import type { Gender, MatchReasonRaw, MemeVibeRaw } from '@types';

interface GetAllMatchesAPIPayload {
  abortSignal?: AbortSignal;
  authToken: string;
  appState: 'HAS_OPENED_APP' | 'IS_USING_APP';
}

interface ArtistRaw {
  external_id: string;
  external_source: string;
  id: number;
  name: string;
  thumbnail_url: string;
  title: string;
}

interface WatchlistItemRaw {
  external_id: number;
  external_source: string;
  id: number;
  name: string;
  thumbnail_url: string;
  title: string;
}

interface MatchRaw {
  artists?: ArtistRaw[];
  bio?: string;
  chatroomId?: string;
  dob: string;
  first_name: string;
  gallery?: string[];
  gender: Gender;
  humor_match_percentage: number;
  location_text?: string;
  match_reasons?: MatchReasonRaw[];
  match_tags?: MemeVibeRaw[];
  memes?: string[];
  other_user_meta?: { note_text: string };
  other_user_status?: boolean;
  profile_photo: string;
  prompt?: string;
  pronouns?: string[];
  school?: string;
  ugc_user_data?: {
    right_swipes: string;
    badge_url: string;
    total_memes: string;
    rank: number;
    state: string;
  };
  user_id: number;
  watchlist?: WatchlistItemRaw[];
  work?: string;
}

interface WidgetStateRaw {
  widget_text: string;
  widget_user_photos: string[];
}

interface GetAllMatchesAPIResponse {
  success: boolean;
  data: {
    pending_matches: MatchRaw[];
    schmoozed_you_matches: MatchRaw[];
    show_widget: boolean;
    widget_details: {
      show_progress_bar: boolean;
      progress_bar_state: WidgetStateRaw & { meme_swipes: number };
      reacted_schmooze: WidgetStateRaw;
      reacted_snooze: WidgetStateRaw;
    };
  };
}

export type {
  GetAllMatchesAPIPayload,
  GetAllMatchesAPIResponse,
  MatchRaw,
  WidgetStateRaw,
};
