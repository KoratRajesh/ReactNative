import {
  InfiniteData,
  UseMutationOptions,
  useMutation,
} from '@tanstack/react-query';
import {
  Logger,
  QueryKeyGenerator,
  retryCondition,
  retryDelayCondition,
} from '@utils';

import { fetchAvailableItems, revealOraclePendingMatch } from '@api';
import { useAuth } from '@hooks/auth';
import { queryClient } from '@providers';
import { useOracleCuratedForYouQuery } from '@hooks';
import { OracleRevealPendingMatchesPaginatedQueryData } from './useOracleRevealPendingMatchesPaginated';

type RevealPendingMatchApi = typeof revealOraclePendingMatch;
type ApiReturnType = ReturnType<RevealPendingMatchApi>;

type MutationArgs = {
  userId: number;
  curationId?: string;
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
  const { setProfileRevealedInCache } = useOracleCuratedForYouQuery({
    enabled: false,
  });
  if (!authToken) {
    throw Error('User not authenticated!');
  }

  const mutation = useMutation({
    mutationFn: async ({ userId, curationId }: MutationArgs) => {
      return await revealOraclePendingMatch({ userId, curationId });
    },

    onSuccess: (data, variables, context) => {
      if (onSuccess) {
        onSuccess(data, variables, context);
      }
      setProfileRevealedInCache(data.pendingMatch.otherUserProfile.userId);
      // Update revealed matches cache
      queryClient.setQueryData<
        InfiniteData<OracleRevealPendingMatchesPaginatedQueryData>
      >(QueryKeyGenerator.OracleRevealPendingMatches(), (oldData) => {
        if (!oldData) return oldData;

        // Check if the profile already exists in any page to prevent duplicates
        const profileExists = oldData.pages.some((page) =>
          page.pendingMatches?.some(
            (p) =>
              p.otherUserProfile.userId ===
              data.pendingMatch.otherUserProfile.userId
          )
        );

        if (profileExists) return oldData;
        return {
          ...oldData,
          pages: oldData.pages.map((page, index) => {
            const newTotal = page.pendingMatchesCountTotal + 1;

            if (index === 0) {
              return {
                ...page,
                pendingMatches: [data.pendingMatch, ...page.pendingMatches],
                pendingMatchesCountTotal: newTotal,
              };
            }
            // Increment the count on all pages so pagination (getNextPageParam) doesn't break
            return {
              ...page,
              pendingMatchesCountTotal: newTotal,
            };
          }),
        };
      });

      queryClient.setQueryData(
        QueryKeyGenerator.AvailableItems(),
        (oldData: FetchItemsApiResponse['data'] | undefined) => {
          return {
            ...oldData,
            itemsAvailable: {
              ...oldData?.itemsAvailable,
              u1AiSearchReveal:
                data.purchaseItemDetails?.itemsAvailable?.u1AiSearchReveal >= 0
                  ? data.purchaseItemDetails?.itemsAvailable?.u1AiSearchReveal
                  : oldData?.itemsAvailable?.u1AiSearchReveal,
            },
            itemsAllocated: {
              ...oldData?.itemsAllocated,
              u1AiSearchReveal:
                data.purchaseItemDetails?.itemsAllocated?.u1AiSearchReveal >= 0
                  ? data.purchaseItemDetails?.itemsAllocated?.u1AiSearchReveal
                  : oldData?.itemsAllocated?.u1AiSearchReveal,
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
