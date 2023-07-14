import { useQuery, UseQueryOptions } from '@tanstack/react-query';
import Constants from 'expo-constants';

import { useAuth } from '../auth';

import { fetchMemeOfficerCard } from '@api';
import { Logger, QueryKeyGenerator } from '@utils';
import { MemeOfficerCard } from '@types';

const REQUEST_RETRY_COUNT: number =
  Constants.expoConfig?.extra?.requestRetryCount;

type ApiReturnType = Awaited<ReturnType<typeof fetchMemeOfficerCard>>;

interface Options<TData>
  extends Omit<
    UseQueryOptions<ApiReturnType, unknown, TData, string[]>,
    'queryKey' | 'queryFn' | 'cacheTime' | 'select'
  > {
  select?: (data: ApiReturnType) => TData;
}

const useFetchMemeOfficerData = <T = MemeOfficerCard>({
  onError,
  ...options
}: Options<T>) => {
  const authToken = useAuth((auth) => auth.token);

  const ugcMemeOfficerQuery = useQuery({
    queryKey: QueryKeyGenerator.UgcMemeOfficer(),
    queryFn: async ({ signal }) => {
      if (!authToken) {
        throw new Error('User not authenticated!');
      }

      const data = await fetchMemeOfficerCard({
        authToken,
        abortSignal: signal,
      });
      console.log('meme officer', data.ugcUser.handleName);
      return data;
    },
    refetchOnReconnect: true,
    refetchOnWindowFocus: true,
    cacheTime: 1000 * 60 * 5,
    // staleTime: Infinity,
    retry: REQUEST_RETRY_COUNT,
    onError: (error) => {
      if (onError) {
        onError(error);
      }

      Logger.error({
        error: new Error('Failed to fetch meme officer card', { cause: error }),
      });
    },
    ...options,
  });

  return ugcMemeOfficerQuery;
};

export default useFetchMemeOfficerData;
