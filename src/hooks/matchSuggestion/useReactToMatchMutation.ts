import Constants from 'expo-constants';

import { useAuth } from '../auth';
import useFireAndForgetMutation from '../useFireAndForgetMutation';
import { useQueryClient } from '@providers';

import { reactToMatch } from '@api';

import { Logger, QueryKeyGenerator } from '@utils';

import type { MatchSuggestionsQueryData } from './useMatchSuggestionsQuery';

const REQUEST_RETRY_COUNT: number =
  Constants.expoConfig?.extra?.requestRetryCount;

type ReactToMatchAPI = typeof reactToMatch;
type ApiParams = Parameters<ReactToMatchAPI>[0];
type ApiReturnType = ReturnType<ReactToMatchAPI>;

type MutationArg = Omit<ApiParams, 'authToken' | 'abortSignal'>;
type MutationData = Awaited<ApiReturnType>;

interface Args {
  onError?: (error: unknown, variables: MutationArg) => void;
  onMutate?: (variables: MutationArg) => void;
}

const useReactToMatchMutation = ({ onError, onMutate }: Args = {}) => {
  const authToken = useAuth((auth) => auth.token);
  const queryClient = useQueryClient();

  const userDetailsMutation = useFireAndForgetMutation<
    MutationData,
    unknown,
    MutationArg,
    void
  >({
    mutationFn: (args) => {
      if (!authToken) {
        throw new Error('User not authenticated!');
      }

      return reactToMatch({
        authToken,
        ...args,
      });
    },
    onError: (error, variables) => {
      if (onError) {
        onError(error, variables);
      }
      Logger.error({ error: error as Error });
    },
    onMutate: (variables) => {
      queryClient.setQueryData<MatchSuggestionsQueryData>(
        QueryKeyGenerator.MatchUsers(),
        (data) => {
          if (data) {
            if (data.pendingMatchMap.has(variables.matchId)) {
              data.pendingMatchMap.delete(variables.matchId);
              return {
                ...data,
                pendingMatchMap: new Map(data.pendingMatchMap),
              };
            } else if (data.schmoozedYouMatchMap.has(variables.matchId)) {
              data.schmoozedYouMatchMap.delete(variables.matchId);
              return {
                ...data,
                schmoozedYouMatchMap: new Map(data.schmoozedYouMatchMap),
              };
            }
          }
        }
      );

      if (onMutate) {
        onMutate(variables);
      }
    },
    retries: REQUEST_RETRY_COUNT,
    retryDelay: (attempt) => attempt * 1000,
  });

  return userDetailsMutation;
};

export default useReactToMatchMutation;
