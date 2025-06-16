import {
  Logger,
  QueryKeyGenerator,
  retryCondition,
  retryDelayCondition,
} from '@utils';
import { UseMutationOptions, useMutation } from '@tanstack/react-query';

import { OfferLimitsData } from './useFetchOfferLimits';
import { postOfferTriggerLimits } from '@api';
import { useAuth } from '../auth';
import { useQueryClient } from '@providers';

type MemeDeleteApi = typeof postOfferTriggerLimits;
type ApiParams = Parameters<MemeDeleteApi>[0];
type ApiReturnType = ReturnType<MemeDeleteApi>;

type MutationArgs = Omit<ApiParams, 'authToken'> & {
  matchId: number;
};

type Options = Omit<
  UseMutationOptions<Awaited<ApiReturnType>, unknown, MutationArgs>,
  'mutationFn'
>;

const useOfferLimitMutation = ({ onError, onSuccess, ...options }: Options) => {
  const authToken = useAuth((auth) => auth.token);
  const queryClient = useQueryClient();
  if (!authToken) {
    throw Error('not auth');
  }
  const mutation = useMutation({
    mutationFn: async ({ offer_group_name }) => {
      return await postOfferTriggerLimits({
        authToken,
        offer_group_name,
      });
    },
    onError(error, variables, context) {
      if (onError) {
        onError(error, variables, context);
      }
      Logger.error({ error: error as Error });
    },
    onSuccess: (data, payload, context) => {
      queryClient.setQueryData(
        QueryKeyGenerator.OfferLimits(),
        (prev: OfferLimitsData) => {
          if (!prev) return prev;
          const newSet = new Set(prev.idsRef);
          newSet.add(payload.matchId);

          return {
            ...prev,
            availableTriggerLimits: {
              ...prev.availableTriggerLimits,
              premiumOffers: prev.availableTriggerLimits.premiumOffers - 1,
            },
            idsRef: newSet,
          };
        }
      );
      if (onSuccess) {
        onSuccess(data, payload, context);
      }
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

export default useOfferLimitMutation;
