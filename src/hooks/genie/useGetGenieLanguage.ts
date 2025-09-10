import { getGeneiResponseLanguage } from '@api';
import { useAuth } from '@hooks';
import { queryClient } from '@providers/QueryProvider';
import { UseQueryOptions, useQuery } from '@tanstack/react-query';
import { QueryKeyGenerator } from '@utils';
import {
  retryCondition,
  retryDelayCondition,
} from '@utils/networkErrorMapping';

type GetLanguageApi = typeof getGeneiResponseLanguage;
type ApiReturnType = ReturnType<GetLanguageApi>;
type Options = Omit<
  UseQueryOptions<Awaited<ApiReturnType>, unknown, Awaited<ApiReturnType>>,
  'queryFn'
>;

export default function useGetGenieLanguage({
  onError,
  onSuccess,
  ...options
}: Options = {}) {
  const authToken = useAuth((auth) => auth.token);

  const getLanguageQuery = useQuery({
    queryKey: QueryKeyGenerator.GenieLanguagePreferences(),
    queryFn: async () => {
      if (!authToken) {
        throw new Error('User not authenticated!');
      }
      return await getGeneiResponseLanguage();
    },
    retry: (count: number, error: Error) => {
      return retryCondition(count, error);
    },
    retryDelay: (failureCount: number, error: Error) => {
      return retryDelayCondition(failureCount, error);
    },
    enabled: !!authToken,
    onError,
    onSuccess: (data) => {
      queryClient.setQueryData(QueryKeyGenerator.GenieLanguage(), data);
      onSuccess?.(data);
    },
    ...options,
  });

  return getLanguageQuery;
}
