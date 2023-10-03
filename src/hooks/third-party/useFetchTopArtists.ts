import { useQuery, UseQueryOptions } from '@tanstack/react-query';
import Constants from 'expo-constants';

import { useAuth, useSignInStatus } from '../auth';

import { fetchTopArtists } from '@api';
import { Logger, QueryKeyGenerator } from '@utils';

const REQUEST_RETRY_COUNT: number =
  Constants.expoConfig?.extra?.requestRetryCount;

type ApiReturnType = Awaited<ReturnType<typeof fetchTopArtists>>;

type BaseOptions = Omit<
  UseQueryOptions<ApiReturnType, unknown, ApiReturnType, string[]>,
  'queryKey' | 'queryFn' | 'select'
>;

interface Options extends BaseOptions {
  accessToken: string;
}

const useFetchTpArtists = ({ accessToken, onError, ...options }: Options) => {
  const authToken = useAuth((auth) => auth.token);
  const { isSignedIn } = useSignInStatus();
  console.log({ isSignedIn, accessToken });

  const useFetchTpArtists = useQuery({
    queryKey: QueryKeyGenerator.SpotifyTopArtists(),
    queryFn: async () => {
      if (!authToken) {
        throw new Error('User not authenticated!');
      }

      const data = await fetchTopArtists({
        accessToken,
        offset: 0,
        limit: 20,
      });

      return data;
    },
    enabled: isSignedIn && accessToken.length > 0,
    refetchOnReconnect: true,
    refetchOnWindowFocus: true,
    retry: REQUEST_RETRY_COUNT,
    onError: (error) => {
      if (onError) {
        onError(error);
      }

      Logger.error({
        error: new Error('Failed to fetch artist list', { cause: error }),
      });
    },
    ...options,
  });

  return useFetchTpArtists;
};

export default useFetchTpArtists;
