import { Logger, retryCondition, retryDelayCondition } from '@utils';
import { MetaInfoStorageKeys, primitiveStorage } from '@storage';
import { UseMutationOptions, useMutation } from '@tanstack/react-query';

import { sendSessionHeartbeatMap } from '@api';
import { useAuth } from '../auth';

type Api = typeof sendSessionHeartbeatMap;
type ApiParams = Parameters<Api>[0];
type ApiReturnType = ReturnType<Api>;

export type MutationArgs = Omit<ApiParams, 'authToken' | 'retryAttempt'> & {
  retryAttempt?: number;
  isRetry?: boolean;
};

type Options = Omit<
  UseMutationOptions<Awaited<ApiReturnType>, unknown, MutationArgs>,
  'mutationFn'
>;

// Cache utility functions
const getCachedSessionDetails = (): MutationArgs[] => {
  try {
    const cached = primitiveStorage.getString(
      MetaInfoStorageKeys.PendingSessionDetails
    );
    if (!cached) return [];
    const parsed = JSON.parse(cached) as MutationArgs[];
    console.log('getCachedSessionDetails', parsed);
    return parsed;
  } catch (error) {
    Logger.error({ error: error as Error });
    return [] as MutationArgs[];
  }
};

const saveSessionDetailToCache = (sessionDetail: MutationArgs): void => {
  try {
    const cached = getCachedSessionDetails();
    // Check if this sessionId already exists in cache to avoid duplicates
    const existingIndex = cached.findIndex(
      (item) => item.sessionId === sessionDetail.sessionId
    );

    if (existingIndex !== -1) {
      // Update existing entry
      cached[existingIndex] = sessionDetail;
    } else {
      // Add new entry
      cached.push(sessionDetail);
    }

    primitiveStorage.set(
      MetaInfoStorageKeys.PendingSessionDetails,
      JSON.stringify(cached)
    );
    console.log('saveSessionDetailToCache', cached);
  } catch (error) {
    Logger.error({ error: error as Error });
  }
};

const removeSessionDetailFromCache = (sessionId: string): void => {
  try {
    const cached = getCachedSessionDetails();
    const filtered = cached.filter((item) => item.sessionId !== sessionId);
    primitiveStorage.set(
      MetaInfoStorageKeys.PendingSessionDetails,
      JSON.stringify(filtered)
    );
    console.log('removeSessionDetailFromCache', filtered);
  } catch (error) {
    Logger.error({ error: error as Error });
  }
};
const useSessionHeartbeatMutation = ({
  onError,
  onSuccess,
  onMutate,
  ...options
}: Options) => {
  const authToken = useAuth((auth) => auth.token);

  const mutation = useMutation({
    mutationFn: async ({
      sessionId,
      timeSplitMap,
      totalTime,
      latestScreen,
      sessionEndTime,
      sessionStartTime,
      isRetry,
      event,
    }) => {
      if (!authToken) {
        throw Error('not auth');
      }

      return await sendSessionHeartbeatMap({
        authToken,
        sessionId,
        timeSplitMap,
        totalTime,
        latestScreen,
        sessionEndTime,
        sessionStartTime,
        retryAttempt: isRetry ? 1 : 0,
        event: event,
      });
    },
    onMutate: (data) => {
      // Only cache if the user is authenticated
      if (authToken) {
        saveSessionDetailToCache(data);
      }
      if (onMutate) {
        onMutate(data);
      }
    },
    onSuccess: (data, variables, context) => {
      // Remove from cache on successful submission
      removeSessionDetailFromCache(variables.sessionId);
      if (onSuccess) {
        onSuccess(data, variables, context);
      }
    },
    onError(error: Error, variables, context) {
      if (onError) {
        onError(error, variables, context);
      }
      Logger.error({ error: error as Error });
    },
    retry: (count: number, error: Error) => {
      console.log('retry', count, error);
      if (error.message === 'not auth') return false;
      return retryCondition(count, error);
    },
    retryDelay: (failureCount: number, error: Error) => {
      return retryDelayCondition(failureCount, error);
    },
    ...options,
  });
  return mutation;
};
export { getCachedSessionDetails };
export default useSessionHeartbeatMutation;
