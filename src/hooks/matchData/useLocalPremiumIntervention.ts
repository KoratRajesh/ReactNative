import { useQuery, UseQueryOptions } from '@tanstack/react-query';
import Constants from 'expo-constants';

import { useQueryClient } from '@providers';

import { Logger, QueryKeyGenerator } from '@utils';
import { useSignInStatus } from '../auth';
import { PurchasableGroupTypes } from '@types';

const REQUEST_RETRY_COUNT: number =
  Constants.expoConfig?.extra?.requestRetryCount;

type QueryData = {
  groupType: PurchasableGroupTypes | 'ALL';
  showIntervention: boolean;
};
const initialData: QueryData = {
  groupType: 'ALL',
  showIntervention: false,
};
interface Options<TData>
  extends Omit<
    UseQueryOptions<QueryData, unknown, TData, string[]>,
    'queryKey' | 'queryFn' | 'cacheTime' | 'select'
  > {
  select?: (data: QueryData) => TData;
}

const useLocalPremiumInterventionData = <T = QueryData>(
  options?: Options<T>
) => {
  const { isSignedIn } = useSignInStatus();
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: QueryKeyGenerator.LocalPremiumInterventionData(),
    queryFn: async ({ queryKey }) => {
      const previousData = queryClient.getQueryData<QueryData>(queryKey);
      return previousData ?? initialData;
    },
    enabled: isSignedIn,
    staleTime: Infinity,
    cacheTime: Infinity,
    refetchOnReconnect: true,
    refetchOnWindowFocus: true,
    retry: REQUEST_RETRY_COUNT,
    onError: () => {
      Logger.error({
        error: new Error('Failed to fetch swipeable memes'),
      });
    },
    ...options,
  });
  return query;
};

export default useLocalPremiumInterventionData;
export { QueryData as LocalPremiumInterventionData };
