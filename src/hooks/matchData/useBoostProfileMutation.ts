import {
  Logger,
  QueryKeyGenerator,
  retryCondition,
  retryDelayCondition,
} from '@utils';
import { UseMutationOptions, useMutation } from '@tanstack/react-query';

import { AvailableItemsQueryData } from '@hooks/products';
import { boostProfile } from '@api';
import { useAuth } from '@hooks/auth';
import { useQueryClient } from '@providers';

type BoostProfileApi = typeof boostProfile;
type ApiReturnType = ReturnType<BoostProfileApi>;

type MutationArgs = Record<string, never>;

type Options = Omit<
  UseMutationOptions<Awaited<ApiReturnType>, unknown, MutationArgs>,
  'mutationFn'
>;
const useBoostProfileMutation = ({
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
      return await boostProfile();
    },

    onSuccess: (data, variables, context) => {
      queryClient.setQueryData(
        QueryKeyGenerator.AvailableItems(),
        (prev: AvailableItemsQueryData) => {
          if (!prev) return prev;

          return {
            ...prev,
            itemsAvailable: {
              ...prev.itemsAvailable,
              boostProfile:
                data.purchased_item_details.items_available.boost_profile,
            },
            itemsAllocated: {
              ...prev.itemsAllocated,
              boostProfile:
                data.purchased_item_details.items_allocated.boost_profile,
            },
          };
        }
      );
      if (onSuccess) {
        onSuccess(data, variables, context);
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

export default useBoostProfileMutation;
