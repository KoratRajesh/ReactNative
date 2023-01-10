import { useMutation, UseMutationOptions } from '@tanstack/react-query';
import Constants from 'expo-constants';

import { useQueryClient } from '@providers';
import { useAuth } from '../auth';

import { saveMemeStatus } from '@api';

import { Logger, QueryKeyGenerator, Queue } from '@utils';

import { SwipeableContentQueue } from './useSwipeableContentQueue';

const REQUEST_RETRY_COUNT = Constants.expoConfig.extra.requestRetryCount;

type SaveMemeStatusAPI = typeof saveMemeStatus;
type ApiParams = Parameters<SaveMemeStatusAPI>[0];
type ApiReturnType = ReturnType<SaveMemeStatusAPI>;

type MemeMutationArg = Omit<ApiParams, 'authToken'> & {
  isPromoItem: false;
  memeId: number;
};
type PromoMutationArg = { isPromoItem: true; memeId: number };
type MutationArg = MemeMutationArg | PromoMutationArg;
type MutationContext = {
  swipedMeme?: SwipeableContentQueue extends Queue<infer T> ? T : never;
};

interface Options
  extends Omit<
    UseMutationOptions<
      Awaited<ApiReturnType>,
      unknown,
      MutationArg,
      MutationContext
    >,
    'mutationFn' | 'onMutate'
  > {
  onMutate?: (args: MutationArg) => void;
}

const useSwipeContentMutation = ({
  onError,
  onMutate,
  ...options
}: Options = {}) => {
  const authToken = useAuth((auth) => auth.token);
  const queryClient = useQueryClient();

  const userDetailsMutation = useMutation({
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

      const contentQueue: SwipeableContentQueue = queryClient.getQueryData(
        QueryKeyGenerator.SwipeableMemes()
      );

      if (!variables.isPromoItem) {
        // Save the meme for later to restore if the API request fails.
        const swipedMeme = contentQueue.removeFirst();
        if (swipedMeme) {
          queryClient.setQueryData(
            QueryKeyGenerator.SwipeableMemes(),
            contentQueue
          );
        }

        return { swipedMeme };
      } else {
        contentQueue.removeFirst();
      }

      return {};
    },
    onError: (error, variables, context) => {
      if (context.swipedMeme) {
        const contentQueue: SwipeableContentQueue = queryClient.getQueryData(
          QueryKeyGenerator.SwipeableMemes()
        );
        contentQueue.addFirst(context.swipedMeme);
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
    retry: REQUEST_RETRY_COUNT,
    retryDelay: (attempt) => attempt * 1000,
    ...options,
  });

  return userDetailsMutation;
};

export { useSwipeContentMutation };
