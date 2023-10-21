import { useQuery, UseQueryOptions } from '@tanstack/react-query';
import Constants from 'expo-constants';

import { useQueryClient } from '@providers';

import { Logger, QueryKeyGenerator } from '@utils';
import { useSignInStatus } from '../auth';
import { CategorySeed, CommonSeed } from '@api/v3/ugc/types';

const REQUEST_RETRY_COUNT: number =
  Constants.expoConfig?.extra?.requestRetryCount;

export type LocalImageData = {
  path: string;
  mime: string;
};
type MemeTagStatus = 'loading' | 'success' | 'failure' | 'initial';
type MemeData = {
  isValid: boolean;
  local: LocalImageData;
  status: MemeTagStatus;
  categories: Map<number, CategorySeed>;
  languages: Map<number, CommonSeed>;
  miscTags: Map<number, CommonSeed>;
  identifier: number;
};

type QueryData = { ugcMemes: Map<number, MemeData>; currentMeme: MemeData };

interface Options<TData>
  extends Omit<
    UseQueryOptions<QueryData, unknown, TData, string[]>,
    'queryKey' | 'queryFn' | 'cacheTime' | 'select'
  > {
  select?: (data: QueryData) => TData;
}

const useMemeTaggingDataQuery = <T = QueryData>(options?: Options<T>) => {
  const { isSignedIn } = useSignInStatus();
  const queryClient = useQueryClient();

  const memeTaggingQuery = useQuery({
    queryKey: QueryKeyGenerator.MemeTaggingData(),
    queryFn: async ({ queryKey }) => {
      const previousData = queryClient.getQueryData<QueryData>(queryKey);
      return previousData;
    },
    enabled: isSignedIn,
    staleTime: Infinity,
    cacheTime: Infinity,
    refetchOnReconnect: true,
    refetchOnWindowFocus: true,
    retry: REQUEST_RETRY_COUNT,
    onError: (error) => {
      Logger.error({
        error: new Error('Failed to fetch swipeable memes', { cause: error }),
      });
    },
    ...options,
  });
  return memeTaggingQuery;
};

export default useMemeTaggingDataQuery;
export {
  QueryData as MemeTaggingData,
  MemeData as TagMemeItemData,
  MemeTagStatus,
};
