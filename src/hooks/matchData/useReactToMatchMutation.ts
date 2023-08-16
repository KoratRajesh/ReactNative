import { useMutation, UseMutationOptions } from '@tanstack/react-query';
import { fetchAvailableItems, reactToMatch } from '@api';
import { Logger, QueryKeyGenerator } from '@utils';
import type { MatchSuggestionsQueryData } from './useMatchSuggestionsQuery';
import { useAuth } from '@hooks';
import { useQueryClient } from '@providers';

type MemeDeleteApi = typeof reactToMatch;
type ApiParams = Parameters<MemeDeleteApi>[0];
type ApiReturnType = ReturnType<MemeDeleteApi>;

type MutationArgs = Omit<ApiParams, 'authToken'>;
type FetchItemsApiResponse = Awaited<ReturnType<typeof fetchAvailableItems>>;
type Options = Omit<
  UseMutationOptions<Awaited<ApiReturnType>, unknown, MutationArgs>,
  'mutationFn'
>;

const useReactToMatchMutation = ({
  onError,
  onSuccess,
  onMutate,
  ...options
}: Options) => {
  const authToken = useAuth((auth) => auth.token);
  const queryClient = useQueryClient();
  if (!authToken) {
    throw Error('not auth');
  }
  const mutation = useMutation({
    mutationFn: async ({ abortSignal, matchId, status, userActions }) => {
      return await reactToMatch({
        authToken,
        abortSignal,
        matchId,
        status,
        userActions,
      });
    },

    onMutate: (variables) => {
      queryClient.setQueryData<MatchSuggestionsQueryData>(
        QueryKeyGenerator.MatchUsers(),
        (data) => {
          if (data) {
            const updatedSchmoozedYouMatchList =
              data.schmoozedYouMatchList.filter((matchData) => {
                return matchData.otherUserProfile.userId !== variables.matchId;
              });

            if (
              updatedSchmoozedYouMatchList.length !==
              data.schmoozedYouMatchList.length
            ) {
              return {
                ...data,
                schmoozedYouMatchList: updatedSchmoozedYouMatchList,
              };
            }

            const updatedPendingMatchList = data.pendingMatchList.filter(
              (matchData) => {
                return matchData.otherUserProfile.userId !== variables.matchId;
              }
            );

            if (
              updatedPendingMatchList.length !== data.pendingMatchList.length
            ) {
              return {
                ...data,
                pendingMatchList: updatedPendingMatchList,
              };
            }
          }
        }
      );

      if (onMutate) {
        onMutate(variables);
      }
    },
    onError(error, variables, context) {
      queryClient.setQueryData(
        QueryKeyGenerator.MatchUsers(),
        (oldData: FetchItemsApiResponse) => {
          return oldData;
        }
      );
      if (onError) {
        onError(error, variables, context);
      }
      Logger.error({ error: error as Error });
    },
    onSuccess: (data, payload, context) => {
      queryClient.setQueryData(
        QueryKeyGenerator.MatchUsers(),
        (oldData: FetchItemsApiResponse) => {
          return {
            ...oldData,
            // purchasedItemsDetails: data,
            data,
          };
        }
      );
      if (onSuccess) {
        onSuccess(data, payload, context);
      }
    },
    retry: 2,
    retryDelay: (attempt) => attempt * 1000,
    ...options,
  });
  return mutation;
};

export default useReactToMatchMutation;
