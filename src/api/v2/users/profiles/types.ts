import { MemeSeed, ReviewState, UserProfile } from '@types';

interface BasePayload {
  authToken: string;
}

export interface ArtistRawData {
  external_id: number;
  external_source: string;
  id: number;
  name: string;
  thumbnail_url: string;
  title: string;
}

export interface ArtistsPayloadData {
  external_ids: string[];
  external_source: string;
}

export interface MovieRawData {
  external_id: number;
  external_source: string;
  id: number;
  name: string;
  thumbnail_url: string;
  title: string;
}

export interface MoviesPayloadData {
  external_ids: number[];
  external_source: string;
}

export interface TvShowRawData {
  external_id: number;
  external_source: string;
  id: number;
  name: string;
  thumbnail_url: string;
  title: string;
}

export interface TvShowsPayloadData {
  external_ids: number[];
  external_source: string;
}

export interface WatchlistRawData {
  external_id: number;
  external_source: string;
  id: number;
  name: string;
  thumbnail_url: string;
  title: string;
  type: string;
}

export interface WatchlistPayloadData {
  entities: Array<{
    external_id: number;
    type: string;
  }>;
  external_source: string;
}

export interface UserProfileRawData {
  active_chatroom_count: number;
  active_matches: number;
  artists: ArtistRawData[];
  bio: string;
  bio_prompt_asset: string;
  country_code: string;
  dob: string;
  dob_ts: string;
  first_name: string;
  gallery: string[];
  gender: string;
  id: number;
  is_complete: boolean;
  is_deleted: boolean;
  is_gte_match_distance_allowed: boolean;
  is_interest_filled: boolean;
  is_profile_complete: boolean;
  location_lat: number;
  location_lon: number;
  match_with_gender: string;
  match_with_max_age: number;
  match_with_min_age: number;
  max_match_distance: number;
  memes: string[];
  movies: MovieRawData[];
  profile_photo: string;
  prompt: string;
  pronouns: string[];
  referred_profile_count: string;
  review_state: string;
  school: string;
  show_rate_us_prompt: boolean;
  successful_matches: number;
  tv_shows: TvShowRawData[];
  unlock_dating_switch: boolean;
  user_id: number;
  user_schmooze_region: string;
  watchlist: WatchlistRawData[];
  work: string;
}

export type UserProfilePayloadData = Partial<{
  artists: ArtistsPayloadData;
  bio: string;
  dob: string;
  first_name: string;
  gallery: string[];
  gender: string;
  is_gte_match_distance_allowed: boolean;
  location_lat: number;
  location_lon: number;
  match_with_gender: string[];
  match_with_max_age: number;
  match_with_min_age: number;
  max_match_distance: number;
  meme_seed_items: MemeSeed[];
  memes: string[];
  movies: MoviesPayloadData;
  profile_photo: string;
  prompt: string;
  pronouns: string[];
  school: string;
  tv_shows: TvShowsPayloadData;
  watchlist: WatchlistPayloadData;
  work: string;
}>;

export type GetUserProfileAPI = (payload: BasePayload) => Promise<UserProfile>;

export type SaveUserProfileAPIInputData = Partial<{
  artists: {
    externalIds: string[];
    externalSource: string;
  };
  bio: string;
  dob: Date;
  firstName: string;
  gallery: string[];
  gender: string;
  locationLat: number;
  locationLon: number;
  matchWithGender: string[];
  matchWithMaxAge: number;
  matchWithMinAge: number;
  maxMatchDistance: number;
  memeSeedItems: MemeSeed[];
  memes: string[];
  movies: {
    externalIds: number[];
    externalSource: string;
  };
  profilePhoto: string;
  prompt: string;
  pronouns: string[];
  school: string;
  tvShows: {
    externalIds: number[];
    externalSource: string;
  };
  watchlist: {
    entities: Array<{
      externalId: number;
      type: string;
    }>;
    externalSource: string;
  };
  work: string;

  // TODO: Investigate if this field is needed.
  // is_gte_match_distance_allowed: boolean;
}>;

interface SaveUserProfileAPIPayload extends BasePayload {
  userData: SaveUserProfileAPIInputData;
}

export interface SaveUserProfileAPIResponse {
  review_state: string;
  is_new_profile_complete: boolean;
}

export type SaveUserProfileAPI = (
  payload: SaveUserProfileAPIPayload
) => Promise<{
  reviewState: ReviewState;
  isOnboardingComplete: boolean;
}>;
