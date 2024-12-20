import {
  Logger,
  QueryKeyGenerator,
  retryCondition,
  retryDelayCondition,
} from '@utils';
import { UseMutationOptions, useMutation } from '@tanstack/react-query';

import { useAuth } from '../auth';
import { viewProfile } from '@api';
import { useQueryClient } from '@providers';
import { SchmoozedYouCacheData } from '@navigation/flows/PostOnboarding/screens/Home/screens/SchmoozedYouFlow/screens/SchmoozedYouMatches/useSchmoozedYouCache';
import { useCallback } from 'react';

type Api = typeof viewProfile;
type ApiParams = Parameters<Api>[0];
type ApiReturnType = ReturnType<Api>;

type MutationArgs = Omit<ApiParams, 'authToken'>;

type Options = Omit<
  UseMutationOptions<Awaited<ApiReturnType>, unknown, MutationArgs>,
  'mutationFn'
>;
const useViewProfileMutation = ({
  onError,
  onSuccess,
  onMutate,
  ...options
}: Options) => {
  const authToken = useAuth((auth) => auth.token);
  const queryClient = useQueryClient();

  const calculateActualNewIds = useCallback(
    (newIds: number[]) => {
      const queryData = queryClient.getQueryData<SchmoozedYouCacheData>(
        QueryKeyGenerator.SchmoozedYouCache()
      );
      const oldIds = new Set(queryData?.viewedProfileIds) || new Set<number>();
      const actualNewIds = newIds.filter((id) => !oldIds.has(id));
      actualNewIds.forEach((id) => {
        oldIds.add(id);
      });
      queryClient.setQueryData(
        QueryKeyGenerator.SchmoozedYouCache(),
        (prev: SchmoozedYouCacheData) => {
          return { ...prev, viewedProfileIds: oldIds };
        }
      );
      return actualNewIds;
    },
    [queryClient]
  );

  if (!authToken) {
    throw Error('not auth');
  }

  const mutation = useMutation({
    mutationFn: async ({ payload }) => {
      if (payload.other_user_ids.length === 0) return;
      return await viewProfile({
        authToken,
        payload,
      });
    },
    onMutate: (data) => {
      if (onMutate) {
        onMutate(data);
      }
    },
    onSuccess: (data, variables, context) => {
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
      return retryCondition(count, error);
    },
    retryDelay: (failureCount: number, error: Error) => {
      return retryDelayCondition(failureCount, error);
    },
    ...options,
  });
  return { ...mutation, calculateActualNewIds };
};

export default useViewProfileMutation;
