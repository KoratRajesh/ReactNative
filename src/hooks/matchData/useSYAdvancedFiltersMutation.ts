import {
  convertKeysToCamel,
  Logger,
  QueryKeyGenerator,
  retryCondition,
  retryDelayCondition,
} from '@utils';
import { UseMutationOptions, useMutation } from '@tanstack/react-query';

import { setAdvancedFilters } from '@api';
import { useAuth } from '@hooks/auth';
import { useQueryClient } from '@providers';
import { SchmoozedYouMatchesV2QueryData } from './useSchmoozedYouMatchesV2';
import { AdvancedFilters } from '@api/v5/matches/types';

type SetAdvancedFiltersApi = typeof setAdvancedFilters;
type ApiParams = Parameters<SetAdvancedFiltersApi>[0];
type ApiReturnType = ReturnType<SetAdvancedFiltersApi>;

type MutationArgs = Omit<ApiParams, 'authToken'>;

type Options = Omit<
  UseMutationOptions<Awaited<ApiReturnType>, unknown, MutationArgs>,
  'mutationFn'
>;
const useSYSetAdvancedFiltersMutation = ({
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
    mutationFn: async ({ payload }) => {
      return await setAdvancedFilters({
        payload,
        authToken,
      });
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

export default useSYSetAdvancedFiltersMutation;
