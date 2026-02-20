import { UseMutationOptions, useMutation } from '@tanstack/react-query';
import {
  Logger,
  QueryKeyGenerator,
  retryCondition,
  retryDelayCondition,
} from '@utils';

import { fetchAvailableItems, revealOraclePendingMatch } from '@api';
import { useAuth } from '@hooks/auth';
import { queryClient } from '@providers';
import { useGlobalAISearch } from '.';

type RevealPendingMatchApi = typeof revealOraclePendingMatch;
type ApiReturnType = ReturnType<RevealPendingMatchApi>;

type MutationArgs = {
  userId: number;
  u1AiSearchId: string;
};

type Options = Omit<
  UseMutationOptions<Awaited<ApiReturnType>, unknown, MutationArgs>,
  'mutationFn'
>;
type FetchItemsApiResponse = Awaited<ReturnType<typeof fetchAvailableItems>>;
const useOracleRevealPendingMatchMutation = ({
  onError,
  onSuccess,
  ...options
}: Options = {}) => {
  const authToken = useAuth((auth) => auth.token);
  const { removeProfileFromCache: removeProfileFromGlobalSearchCache } =
    useGlobalAISearch({ query: '', enabled: false });
  if (!authToken) {
    throw Error('User not authenticated!');
  }

  const mutation = useMutation({
    mutationFn: async ({ userId, u1AiSearchId }: MutationArgs) => {
      return await revealOraclePendingMatch({ userId, u1AiSearchId });
    },

    onSuccess: (data, variables, context) => {
      if (onSuccess) {
        onSuccess(data, variables, context);
      }
      removeProfileFromGlobalSearchCache(
        data.pendingMatch.otherUserProfile.userId
      );
      queryClient.setQueryData(
        QueryKeyGenerator.AvailableItems(),
        (oldData: FetchItemsApiResponse['data'] | undefined) => {
          return {
            ...oldData,
            itemsAvailable: {
              ...oldData?.itemsAvailable,
              u1AiSearchReveal:
                data.purchaseItemDetails.itemsAvailable.u1AiSearchReveal >= 0
                  ? data.purchaseItemDetails.itemsAvailable.u1AiSearchReveal
                  : oldData?.itemsAvailable.u1AiSearchReveal,
            },
            itemsAllocated: {
              ...oldData?.itemsAllocated,
              u1AiSearchReveal:
                data.purchaseItemDetails.itemsAllocated.u1AiSearchReveal >= 0
                  ? data.purchaseItemDetails.itemsAllocated.u1AiSearchReveal
                  : oldData?.itemsAllocated.u1AiSearchReveal,
            },
          };
        }
      );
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

export default useOracleRevealPendingMatchMutation;
