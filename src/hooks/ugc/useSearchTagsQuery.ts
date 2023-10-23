import { useQuery, UseQueryOptions } from '@tanstack/react-query';
import Constants from 'expo-constants';

import { useAuth, useSignInStatus } from '../auth';

import { searchTags } from '@api';
import { Logger, QueryKeyGenerator } from '@utils';
import { SearchType } from '@navigation/flows/PostOnboarding/screens/UGC/screens/SpecificSeeds/components/CategorySection/types';

const REQUEST_RETRY_COUNT: number =
  Constants.expoConfig?.extra?.requestRetryCount;

type IApiReturnType = {
  id: number;
  name: string;
  type: number;
  type_meta: string;
  isSelected: boolean;
  categoryId: number;
}[];

type BaseOptions = Omit<
  UseQueryOptions<IApiReturnType, unknown, IApiReturnType, string[]>,
  'queryKey' | 'queryFn' | 'select'
>;

interface Options extends BaseOptions {
  query: string;
  categoryId: number;
  searchType: SearchType;
}

const useSearchTagsQuery = ({
  query,
  categoryId,
  searchType,
  onError,
  ...options
}: Options) => {
  const authToken = useAuth((auth) => auth.token);
  const { isSignedIn } = useSignInStatus();

  const ugcTagSearchQuery = useQuery({
    queryKey: QueryKeyGenerator.UgcTagsSearch(query),
    queryFn: async ({ signal }) => {
      if (!authToken) {
        throw new Error('User not authenticated!');
      }
      console.log(searchType);
      const data = await searchTags({
        authToken,
        query,
        abortSignal: signal,
        limit: 20,
      });
      const updatedData = data.map((tag) => ({
        ...tag,
        isSelected: true,
        categoryId,
      }));

      return updatedData;
    },
    enabled: isSignedIn && query.length > 0,
    refetchOnReconnect: true,
    refetchOnWindowFocus: true,
    retry: REQUEST_RETRY_COUNT,
    onError: (error) => {
      if (onError) {
        onError(error);
      }

      Logger.error({
        error: new Error('Failed to fetch tags list', { cause: error }),
      });
    },
    ...options,
  });

  return ugcTagSearchQuery;
};

export default useSearchTagsQuery;
