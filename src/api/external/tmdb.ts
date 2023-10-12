import Constants from 'expo-constants';

import { UnregisteredWatchlistItem } from '@types';

const API = 'https://api.themoviedb.org/3';
const API_KEY: string = Constants.expoConfig?.extra?.tmdbApiKey;
const SHOW_THUMBNAIL_URL_PREFIX = 'https://image.tmdb.org/t/p/original';

interface SearchMediaApiParams {
  abortSignal?: AbortSignal;
  searchTerm: string;
}

interface TmdbSearchResultItem {
  adult?: boolean;
  backdrop_path?: string;
  id: number;
  media_type: 'tv' | 'movie' | 'person';
  name?: string;
  original_name?: string;
  original_title?: string;
  overview: string;
  popularity: number;
  poster_path?: string;
  title?: string;
}

interface SearchMediaApiRawResponse {
  results: TmdbSearchResultItem[];
}

type SearchMediaApi = (params: SearchMediaApiParams) => Promise<{
  mediaList: UnregisteredWatchlistItem[];
}>;

const searchMedia: SearchMediaApi = async ({ abortSignal, searchTerm }) => {
  const response = await fetch(
    `${API}/search/multi?api_key=${API_KEY}&query=${encodeURI(
      searchTerm
    )}&include_adult=0`,
    {
      headers: { 'Content-Type': 'application/json' },
      signal: abortSignal,
    }
  );

  if (!response.ok) {
    throw new Error('Failed to search shows', {
      cause: response.toString(),
    });
  }

  const parsedResponse: SearchMediaApiRawResponse = await response.json();
  const searchResultItems: UnregisteredWatchlistItem[] = [];
  parsedResponse.results.forEach((item) => {
    if (item.media_type === 'person') {
      return;
    }

    const type = item.media_type === 'tv' ? 'tv_shows' : 'movies';
    const name =
      item.title ??
      item.original_title ??
      item.original_name ??
      item.name ??
      '';

    searchResultItems.push({
      name,
      type,
      externalId: item.id,
      externalSource: 'TMDB',
      title: name,
      thumbnailUrl: `${SHOW_THUMBNAIL_URL_PREFIX}/${item.poster_path}`,
    });
  });

  return { mediaList: searchResultItems };
};

export { searchMedia };
