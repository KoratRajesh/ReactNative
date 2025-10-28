import {
  Logger,
  QueryKeyGenerator,
  retryCondition,
  retryDelayCondition,
} from '@utils';
import { UseQueryOptions, useQuery } from '@tanstack/react-query';
import { useAuth, useSignInStatus } from '../auth';

import { initBotApi } from '@api';
import { primitiveStorage, StorageKeys } from '@storage';

type ApiReturnType = ReturnType<typeof initBotApi>;
export type AIFeatureData = Awaited<ApiReturnType>['data'];

type BaseOptions = Omit<
  UseQueryOptions<AIFeatureData, unknown, AIFeatureData, string[]>,
  'queryKey' | 'queryFn' | 'select'
>;

const useAIBotFeatureQuery = ({ ...options }: BaseOptions) => {
  const { isSignedIn } = useSignInStatus();
  const authToken = useAuth((auth) => auth.token);
  const contactsQuery = useQuery({
    queryKey: QueryKeyGenerator.AIBotData(),
    queryFn: async () => {
      if (!authToken) throw Error('not authorized');
      const previousResponse = primitiveStorage.getString(
        StorageKeys.AI_BOT_CHAT_ROOMS_KEY
      );
      if (previousResponse) {
        return JSON.parse(previousResponse);
      }
      const response = await initBotApi({
        authToken,
      });
      primitiveStorage.set(
        StorageKeys.AI_BOT_CHAT_ROOMS_KEY,
        JSON.stringify(response.data)
      );
      return response.data;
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

  return contactsQuery;
};

export default useAIBotFeatureQuery;
