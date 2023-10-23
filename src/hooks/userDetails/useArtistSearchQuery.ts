import { useQuery, UseQueryOptions } from '@tanstack/react-query';
import Constants from 'expo-constants';

import { useAuth, useSignInStatus } from '../auth';

import { getSpotifyToken, searchArtist } from '@api';
import { Logger, QueryKeyGenerator } from '@utils';

import { UnregisteredArtist } from '@types';

const REQUEST_RETRY_COUNT: number =
  Constants.expoConfig?.extra?.requestRetryCount;

type BaseOptions = Omit<
  UseQueryOptions<
    UnregisteredArtist[],
    unknown,
    UnregisteredArtist[],
    string[]
  >,
  'queryKey' | 'queryFn' | 'select'
>;

interface Options extends BaseOptions {
  searchTerm: string;
}

export const useSpotifyToken = () => {
  const authToken = useAuth((auth) => auth.token);
  const { isSignedIn } = useSignInStatus();

  const spotifyTokenQuery = useQuery({
    queryKey: QueryKeyGenerator.ArtistSearchToken(),
    queryFn: async ({ signal }) => {
      if (!authToken) {
        throw new Error('User not authenticated');
      }

      const { spotifyToken } = await getSpotifyToken({
        abortSignal: signal,
        authToken,
      });
      return spotifyToken;
    },
    enabled: isSignedIn,
    refetchOnReconnect: true,
    refetchOnWindowFocus: true,
    retry: REQUEST_RETRY_COUNT,

    // Infinite stale time because this token does not expire.
    staleTime: Infinity,
    onError: (error) => {
      Logger.error({
        error: new Error('Failed to fetch Spotify token', { cause: error }),
      });
    },
  });

  return spotifyTokenQuery;
};

const useArtistSearchQuery = ({ searchTerm, onError, ...options }: Options) => {
  const { data: spotifyToken, isLoading: isSpotifyTokenLoading } =
    useSpotifyToken();

  const artistsSearchQuery = useQuery({
    queryKey: QueryKeyGenerator.ArtistSearch(searchTerm),
    queryFn: async ({ signal }) => {
      if (!spotifyToken) {
        throw new Error('Spotify token not available');
      }

      const { artistList } = await searchArtist({
        searchTerm,
        abortSignal: signal,
        authToken: spotifyToken,
      });

      const filteredList = artistList.filter(
        (artist) => artist.thumbnailUrl.length > 0
      );

      return filteredList;
    },
    enabled: !isSpotifyTokenLoading && searchTerm.length > 0,
    refetchOnReconnect: true,
    refetchOnWindowFocus: true,
    retry: REQUEST_RETRY_COUNT,
    onError: (error) => {
      if (onError) {
        onError(error);
      }

      Logger.error({
        error: new Error('Failed to search artists', { cause: error }),
      });
    },
    ...options,
  });

  return artistsSearchQuery;
};

export default useArtistSearchQuery;
