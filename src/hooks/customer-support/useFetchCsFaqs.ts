import {
  Logger,
  QueryKeyGenerator,
  retryCondition,
  retryDelayCondition,
} from '@utils';
import { UseQueryOptions, useQuery } from '@tanstack/react-query';
import { useAuth, useSignInStatus } from '../auth';

import { getCustomerSupportFaq } from '@api';

type APIResponse = Awaited<ReturnType<typeof getCustomerSupportFaq>>;
type QueryData = {
  data: APIResponse['data'];
  actionSet: Set<string>;
};
interface Options<TData>
  extends Omit<
    UseQueryOptions<QueryData, unknown, TData, string[]>,
    'queryKey' | 'queryFn' | 'cacheTime' | 'select'
  > {
  select?: (data: QueryData) => TData;
}

const useFetchCsFaqs = <T = QueryData>({
  onError,
  ...options
}: Options<T> = {}) => {
  const { isSignedIn } = useSignInStatus();
  const authToken = useAuth((auth) => auth.token);

  const fetchTagsQuery = useQuery({
    queryKey: QueryKeyGenerator.CsFaqs(),
    queryFn: async () => {
      if (!authToken) {
        throw new Error('User not authenticated!');
      }

      const actionSet = new Set<string>();

      const { data } = await getCustomerSupportFaq({ authToken });
      data.forEach((faq) => {
        actionSet.add(faq.cta_details.action);
      });
      return { data, actionSet };
    },
    enabled: isSignedIn,
    refetchOnReconnect: false,
    refetchOnWindowFocus: false,
    retry: (count: number, error: Error) => {
      return retryCondition(count, error);
    },
    retryDelay: (failureCount: number, error: Error) => {
      return retryDelayCondition(failureCount, error);
    },
    staleTime: Infinity,
    cacheTime: Infinity,
    onError: (error) => {
      if (onError) {
        onError(error);
      }

      Logger.error({ error: error as Error });
    },
    ...options,
  });

  return fetchTagsQuery;
};

export default useFetchCsFaqs;
export { QueryData as CsFaqsData };
