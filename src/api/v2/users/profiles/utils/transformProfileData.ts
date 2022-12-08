import { getDobString, mapValueToReviewState } from '@utils';

import { Artist, Movie, TvShow, UserProfile, Watchlist } from '@types';
import {
  ArtistRawData,
  MovieRawData,
  SaveUserProfileAPIInputData,
  TvShowRawData,
  UserProfilePayloadData,
  UserProfileRawData,
  WatchlistRawData,
} from '../types';

function transformRawDataToInterest(interestsList: ArtistRawData[]): Artist[];
function transformRawDataToInterest(interestsList: MovieRawData[]): Movie[];
function transformRawDataToInterest(interestsList: TvShowRawData[]): TvShow[];
function transformRawDataToInterest(
  interestsList: WatchlistRawData[]
): Watchlist[];
function transformRawDataToInterest(
  interestsList: (
    | ArtistRawData
    | MovieRawData
    | TvShowRawData
    | WatchlistRawData
  )[]
): (Artist | Movie | TvShow | Watchlist)[] {
  const parsedData = interestsList.map(
    ({ external_id, external_source, thumbnail_url, ...data }) => {
      return {
        externalId: external_id,
        externalSource: external_source,
        thumbnailUrl: thumbnail_url,
        ...data,
      };
    }
  );

  return parsedData;
}

const convertResToProfileData = (data: UserProfileRawData): UserProfile => {
  const artists = transformRawDataToInterest(data.artists);
  const movies = transformRawDataToInterest(data.movies);
  const tvShows = transformRawDataToInterest(data.tv_shows);
  const watchlist = transformRawDataToInterest(data.watchlist) as Watchlist[];
  const reviewState = mapValueToReviewState(data.review_state);

  return {
    artists,
    movies,
    tvShows,
    watchlist,
    reviewState,
    activeChatroomCount: data.active_chatroom_count,
    activeMatchesCount: data.active_matches,
    bio: data.bio,
    bioPromptAssetUrl: data.bio_prompt_asset,
    countryCode: data.country_code,
    dob: new Date(data.dob_ts),
    firstName: data.first_name,
    gallery: data.gallery,
    gender: data.gender,
    isDeleted: data.is_deleted,
    isProfileComplete: data.is_profile_complete,
    matchWithGender: data.match_with_gender.split(',') as (
      | 'Male'
      | 'Non-Binary'
      | 'Female'
    )[],
    matchWithMaxAge: data.match_with_max_age,
    matchWithMinAge: data.match_with_min_age,
    maxMatchDistance: data.max_match_distance,
    memes: data.memes,
    profilePhotoUrl: data.profile_photo,
    prompt: data.prompt,
    pronouns: data.pronouns,
    school: data.school,
    shouldShowRateUsPrompt: data.show_rate_us_prompt,
    successfulMatchesCount: data.successful_matches,
    userId: data.user_id,
    work: data.work,
  };
};

const transformInterestToRawData = <T extends number | string>(interest: {
  externalIds: T[];
  externalSource: string;
}): {
  external_ids: T[];
  external_source: string;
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
  externalSource: string;
}): {
  entities: Array<{
    external_id: number;
    type: string;
  }>;
  external_source: string;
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
  const artists = userData.artists
    ? transformInterestToRawData(userData.artists)
    : null;

  const movies = userData.movies
    ? transformInterestToRawData(userData.movies)
    : null;

  const tvShows = userData.tvShows
    ? transformInterestToRawData(userData.tvShows)
    : null;

  const watchlist = userData.watchlist
    ? transformWatchlistToRawData(userData.watchlist)
    : null;

  const dob = userData.dob ? getDobString(userData.dob) : null;

  const transformedData: Nullable<UserProfilePayloadData> = {
    artists,
    dob,
    movies,
    watchlist,
    bio: userData.bio,
    first_name: userData.firstName,
    gallery: userData.gallery,
    gender: userData.gender,
    location_lat: userData.locationLat,
    location_lon: userData.locationLon,
    match_with_gender: userData.matchWithGender,
    match_with_max_age: userData.matchWithMaxAge,
    match_with_min_age: userData.matchWithMinAge,
    memes: userData.memes,
    meme_seed_items: userData.memeSeedItems,
    profile_photo: userData.profilePhoto,
    prompt: userData.prompt,
    pronouns: userData.pronouns,
    school: userData.school,
    tv_shows: tvShows,
    work: userData.work,

    // TODO: Learn about these fields and incorporate.
    // - is_gte_match_distance_allowed
    // - max_match_distance
  };

  const filteredPayload = {};
  for (const key in transformedData) {
    if (transformedData[key]) {
      filteredPayload[key] = transformedData[key];
    }
  }

  return filteredPayload;
};

export { convertProfileDataToPayload, convertResToProfileData };
