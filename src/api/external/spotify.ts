import { UnregisteredArtist } from '@types';

const API = 'https://api.spotify.com/v1';

interface SearchArtistApiParams {
  abortSignal?: AbortSignal;
  authToken: string;
  searchTerm: string;
}

interface SpotifySearchResultItem {
  external_urls: { spotify: string };
  followers: { total: number };
  genres: string[];
  href: string;
  id: string;
  images: Array<{
    height: number;
    url: string;
    width: number;
  }>;
  name: string;
  popularity: number;
  type: 'artist';
}

interface SearchArtistApiRawResponse {
  artists: { items: SpotifySearchResultItem[] };
}

type SearchArtistApi = (params: SearchArtistApiParams) => Promise<{
  artistList: UnregisteredArtist[];
}>;

const searchArtist: SearchArtistApi = async ({
  abortSignal,
  authToken,
  searchTerm,
}) => {
  const response = await fetch(
    `${API}/search?q=${encodeURI(searchTerm)}&type=artist`,
    {
      headers: {
        Accept: 'application/json',
        Authorization: `Bearer ${authToken}`,
        'Content-Type': 'application/json',
      },
      signal: abortSignal,
    }
  );

  if (!response.ok) {
    throw new Error('Failed to search artists', {
      cause: response.toString(),
    });
  }

  const { artists }: SearchArtistApiRawResponse = await response.json();
  const artistList: UnregisteredArtist[] = artists.items.map((artist) => {
    return {
      externalId: artist.id,
      externalSource: 'SPOTIFY',
      name: artist.name,

      // TODO: Add URL for empty/placeholder image.
      thumbnailUrl: artist.images.length > 0 ? artist.images[0].url : '',
      title: artist.name,
    };
  });

  return { artistList };
};

const fetchTopArtists = async ({ accessToken, limit, offset }) => {
  const response = await fetch(
    `${API}/me/top/artists?offset=${offset}&limit=${limit}`,
    {
      headers: {
        Accept: 'application/json',
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
    }
  );

  const { artists }: SearchArtistApiRawResponse = await response.json();
  const artistList: UnregisteredArtist[] = artists.items.map((artist) => {
    return {
      externalId: artist.id,
      externalSource: 'SPOTIFY',
      name: artist.name,
      // TODO: Add URL for empty/placeholder image.
      thumbnailUrl: artist.images.length > 0 ? artist.images[0].url : '',
      title: artist.name,
    };
  });

  return { artistList };
};

export { searchArtist, fetchTopArtists };
