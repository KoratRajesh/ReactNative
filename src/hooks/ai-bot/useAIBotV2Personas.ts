import { useQuery, UseQueryOptions } from '@tanstack/react-query';
import {
  Logger,
  QueryKeyGenerator,
  retryCondition,
  retryDelayCondition,
} from '@utils';
import { useAuth, useSignInStatus } from '../auth';

import { getPersonas } from '@api';

type ApiReturnType = ReturnType<typeof getPersonas>;
export type AIFeatureData = Awaited<ApiReturnType>;

type BaseOptions = Omit<
  UseQueryOptions<AIFeatureData, unknown, AIFeatureData, string[]>,
  'queryKey' | 'queryFn' | 'select'
>;
const useAIBotV2Personas = ({ ...options }: BaseOptions) => {
  const { isSignedIn } = useSignInStatus();
  const authToken = useAuth((auth) => auth.token);
  const query = useQuery({
    queryKey: QueryKeyGenerator.AIBotV2Personas(),
    queryFn: async () => {
      if (!authToken) throw Error('not authorized');
      return await getPersonas();
    },
    enabled: isSignedIn,
    staleTime: Infinity,
    cacheTime: Infinity,
    refetchOnReconnect: true,
    refetchOnWindowFocus: false,
    retry: (count: number, error: Error) => {
      return retryCondition(count, error);
    },
    retryDelay: (failureCount: number, error: Error) => {
      return retryDelayCondition(failureCount, error);
    },
    onError: () => {
      Logger.error({
        error: new Error('Failed to ai data'),
      });
    },
    ...options,
  });
  return query;
};

export default useAIBotV2Personas;
