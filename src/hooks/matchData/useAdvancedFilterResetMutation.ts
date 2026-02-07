import {
  convertKeysToCamel,
  Logger,
  QueryKeyGenerator,
  retryCondition,
  retryDelayCondition,
} from '@utils';
import { UseMutationOptions, useMutation } from '@tanstack/react-query';

import { resetAdvancedFilters } from '@api';
import { useAuth } from '@hooks/auth';
import { useQueryClient } from '@providers';
import { SchmoozedYouMatchesV2QueryData } from './useSchmoozedYouMatchesV2';
import { AdvancedFilters } from '@api/v5/matches/types';

type ResetAdvancedFiltersApi = typeof resetAdvancedFilters;
type ApiReturnType = ReturnType<ResetAdvancedFiltersApi>;
type ApiParams = Parameters<ResetAdvancedFiltersApi>[0];
type MutationArgs = Omit<ApiParams, 'authToken'>;

type Options = Omit<
  UseMutationOptions<Awaited<ApiReturnType>, unknown, MutationArgs>,
  'mutationFn'
>;

const useAdvancedFilterResetMutation = ({
  onError,
  onSuccess,
  ...options
}: Options) => {
  const authToken = useAuth((auth) => auth.token);
  const queryClient = useQueryClient();
  if (!authToken) {
    throw Error('not auth');
  }
  const mutation = useMutation({
    mutationFn: async () => {
      return await resetAdvancedFilters({ authToken });
    },
    onSuccess: (data, variables, context) => {
      if (onSuccess) {
        onSuccess(data, variables, context);
      }
      if (data) {
        queryClient.setQueryData<SchmoozedYouMatchesV2QueryData>(
          QueryKeyGenerator.SchmoozedYouBucketedMatches(),
          (prev) => {
            if (!prev) return prev;
            return {
              ...prev,
              advancedFilters: convertKeysToCamel(data.data) as AdvancedFilters,
            };
          }
        );
      }
    },

    onError(error, variables, context) {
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
  return mutation;
};

export default useAdvancedFilterResetMutation;
