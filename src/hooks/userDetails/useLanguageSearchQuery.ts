import { useQuery, UseQueryOptions } from '@tanstack/react-query';
import Constants from 'expo-constants';

import { useAuth, useSignInStatus } from '../auth';

import { searchLanguages } from '@api';
import { Logger, QueryKeyGenerator } from '@utils';

const REQUEST_RETRY_COUNT: number =
  Constants.expoConfig?.extra?.requestRetryCount;

type ApiReturnType = Awaited<ReturnType<typeof searchLanguages>>;

type BaseOptions = Omit<
  UseQueryOptions<ApiReturnType, unknown, ApiReturnType, string[]>,
  'queryKey' | 'queryFn' | 'select'
>;

interface Options extends BaseOptions {
  searchTerm: string;
}

const useLanguageSearchQuery = ({
  searchTerm,
  onError,
  ...options
}: Options) => {
  const authToken = useAuth((auth) => auth.token);
  const { isSignedIn } = useSignInStatus();

  const languageSearchQuery = useQuery({
    queryKey: QueryKeyGenerator.LanguageSearch(searchTerm),
    queryFn: async () => {
      if (!authToken) {
        throw new Error('User not authenticated!');
      }

      const languages = await searchLanguages({
        authToken,
        limit: 30,
        query: searchTerm.trim(),
      });

      return languages;
    },
    enabled: isSignedIn && searchTerm.length > 0,
    refetchOnReconnect: true,
    refetchOnWindowFocus: true,
    retry: REQUEST_RETRY_COUNT,
    onError: (error) => {
      if (onError) {
        onError(error);
      }

      Logger.error({
        error: new Error('Failed to fetch language list', { cause: error }),
      });
    },
    ...options,
  });

  return languageSearchQuery;
};

export default useLanguageSearchQuery;
