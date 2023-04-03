import type { Gender, MatchRecoStatus } from '@types';

interface GetAllMatchesAPIPayload {
  abortSignal?: AbortSignal;
  authToken: string;
}

interface ArtistRaw {
  external_id: string;
  external_source: string;
  id: number;
  name: string;
  thumbnail_url: string;
  title: string;
}

interface MatchReasonRaw {
  post_id: number;
  content_url: string;
  title: string;
  desc: string;
}

interface MemeVibeRaw {
  tag_id: number;
  tag_name: string;
}

interface WatchlistItemRaw {
  external_id: number;
  external_source: string;
  id: number;
  name: string;
  thumbnail_url: string;
  title: string;
}

type MatchListRaw = Array<{
  artists?: ArtistRaw[];
  bio?: string;
  chatroomId?: string;
  dob: string;
  first_name: string;
  gallery?: string[];
  gender: Gender;
  humor_match_percentage: number;
  location_text?: string;
  match_meme_vibes?: MemeVibeRaw[];
  match_reasons?: MatchReasonRaw[];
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
}>;

interface GetAllMatchesAPIResponse {
  success: boolean;
  data: {
    end_state_details: {
      locked_match: Array<{ profile_photo: string }>;
      name: MatchRecoStatus;
    };
    matches: MatchListRaw;
  };
}

export type { GetAllMatchesAPIPayload, GetAllMatchesAPIResponse, MatchListRaw };
