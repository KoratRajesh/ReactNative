import Constants from 'expo-constants';

import { useQueryClient } from '@providers';
import { useAuth } from '../auth';
import { useFireAndForgetMutation } from '../useFireAndForgetMutation';

import { saveMemeStatus } from '@api';

import { Logger, QueryKeyGenerator } from '@utils';

import { SwipeableContentList } from './useSwipeableContentList';

const REQUEST_RETRY_COUNT = Constants.expoConfig.extra.requestRetryCount;

type SaveMemeStatusAPI = typeof saveMemeStatus;
type ApiParams = Parameters<SaveMemeStatusAPI>[0];
type ApiReturnType = ReturnType<SaveMemeStatusAPI>;

type MutationData = Awaited<ApiReturnType>;

type PromoMutationArg = { isPromoItem: true; memeId: number };
type MemeMutationArg = Omit<ApiParams, 'authToken'> & {
  isPromoItem: false;
  memeId: number;
};
type MutationArg = MemeMutationArg | PromoMutationArg;

type MutationContext = {
  swipedMeme?: SwipeableContentList extends Array<infer T> ? T : never;
};

interface Args {
  onError?: (
    error: unknown,
    variables: MutationArg,
    context: MutationContext
  ) => void;
  onMutate?: (variables: MutationArg) => void;
}

const useSwipeContentMutation = ({ onError, onMutate }: Args = {}) => {
  const authToken = useAuth((auth) => auth.token);
  const queryClient = useQueryClient();

  const userDetailsMutation = useFireAndForgetMutation<
    MutationData,
    unknown,
    MutationArg,
    MutationContext
  >({
    mutationFn: ({ isPromoItem, ...params }) => {
      if (!isPromoItem && 'action' in params) {
        return saveMemeStatus({
          authToken,
          ...params,
        });
      }
    },
    onMutate: (variables) => {
      if (onMutate) {
        onMutate(variables);
      }

      const contentList: SwipeableContentList = queryClient.getQueryData(
        QueryKeyGenerator.SwipeableMemes()
      );

      const swipedMeme = contentList[0];
      if (swipedMeme) {
        queryClient.setQueryData(
          QueryKeyGenerator.SwipeableMemes(),
          contentList.slice(1)
        );
      }

      if (!variables.isPromoItem) {
        // Save the meme for later to restore if the API request fails.
        return { swipedMeme };
      }

      return {};
    },
    onError: (error, variables, context) => {
      if (context.swipedMeme) {
        const contentList: SwipeableContentList = queryClient.getQueryData(
          QueryKeyGenerator.SwipeableMemes()
        );

        queryClient.setQueryData(QueryKeyGenerator.SwipeableMemes(), [
          context.swipedMeme,
          ...contentList,
        ]);
      }

      Logger.error({
        error: new Error(
          `Failed to save interacton status for meme ${variables.memeId}`,
          { cause: error }
        ),
      });

      if (onError) {
        onError(error, variables, context);
      }
    },
    retries: REQUEST_RETRY_COUNT,
    retryDelay: (attempt) => attempt * 1000,
  });

  return userDetailsMutation;
};

export { useSwipeContentMutation };
