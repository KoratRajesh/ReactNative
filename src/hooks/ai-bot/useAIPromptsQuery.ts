import { Logger, QueryKeyGenerator } from '@utils';
import { UseQueryOptions, useQuery } from '@tanstack/react-query';
import { useAuth, useSignInStatus } from '../auth';

import Constants from 'expo-constants';
import { getPrompts } from '@api';

const REQUEST_RETRY_COUNT: number =
  Constants.expoConfig?.extra?.requestRetryCount;

type ApiReturnType = ReturnType<typeof getPrompts>;
export type AIFeatureData = Awaited<ApiReturnType>;

type BaseOptions = Omit<
  UseQueryOptions<AIFeatureData, unknown, AIFeatureData, string[]>,
  'queryKey' | 'queryFn' | 'select'
>;

const useAIPromptsQuery = ({ ...options }: BaseOptions) => {
  const { isSignedIn } = useSignInStatus();
  const authToken = useAuth((auth) => auth.token);
  const contactsQuery = useQuery({
    queryKey: QueryKeyGenerator.AIPrompts(),
    queryFn: async () => {
      if (!authToken) throw Error('not authorized');
      const response = await getPrompts({
        authToken,
      });
      return response;
    },
    enabled: isSignedIn,
    staleTime: Infinity,
    cacheTime: Infinity,
    refetchOnReconnect: true,
    refetchOnWindowFocus: false,
    retry: REQUEST_RETRY_COUNT,
    onError: () => {
      Logger.error({
        error: new Error('Failed to ai data'),
      });
    },
    ...options,
  });

  return contactsQuery;
};

export default useAIPromptsQuery;
