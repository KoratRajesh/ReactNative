import { UnregisteredWatchlistItem } from '@types';
import { fetcher, getHeaders } from '../utils';

interface SearchMediaApiParams {
  searchTerm: string;
  authToken: string;
}

interface TmdbSearchResultItem {
  id: number;
  media_type: 'tv' | 'movie' | 'person';
  name: string;
  poster_path: string;
}

interface SearchMediaApiRawResponse {
  data: TmdbSearchResultItem[];
  success: boolean;
}

type SearchMediaApi = (params: SearchMediaApiParams) => Promise<{
  mediaList: UnregisteredWatchlistItem[];
}>;

const searchMedia: SearchMediaApi = async ({ searchTerm, authToken }) => {
  const response = await fetcher<SearchMediaApiRawResponse>(
    `/tmdb/search?q=${searchTerm}`,
    { headers: getHeaders({ authToken }) }
  );

  const searchResultItems: UnregisteredWatchlistItem[] = [];
  response.data.forEach((item) => {
    if (item.media_type === 'person') {
      return;
    }

    const type = item.media_type === 'tv' ? 'tv_shows' : 'movies';
    const name = item.name ?? '';

    searchResultItems.push({
      name,
      type,
      externalId: item.id,
      externalSource: 'TMDB',
      title: name,
      thumbnailUrl: item.poster_path,
    });
  });

  return { mediaList: searchResultItems };
};

export { searchMedia };
