import Constants from 'expo-constants';

import { useQueryClient } from '@providers';
import { useAuth } from '../auth';
import { useFireAndForgetMutation } from '../useFireAndForgetMutation';

import { saveMemeStatus } from '@api';

import { Logger, QueryKeyGenerator, Queue } from '@utils';

import { SwipeableContent } from './useSwipeableContent';
import { MemeSwipeableItem } from '@types';

const REQUEST_RETRY_COUNT: number =
  Constants.expoConfig?.extra?.requestRetryCount;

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

type SwipeableItem = SwipeableContent extends Map<unknown, Queue<infer T>>
  ? T
  : never;
type MutationContext = {
  swipedMeme?: MemeSwipeableItem;
};

interface Args {
  onError?: (
    error: unknown,
    variables: MutationArg,
    context?: MutationContext
  ) => void;
  onMutate?: (variables: MutationArg) => void;
}

/**
 * TODO: Evaluate whether a simpler data structure can be used to store the data instead
 * of a map of queue of objects (as creating, updating, and deleting might be too much
 * work on lower-end devices)
 */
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
      if (!authToken) {
        throw new Error('User not authenticated!');
      }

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

      let swipedContent: SwipeableItem | null = null;
      queryClient.setQueryData<SwipeableContent>(
        QueryKeyGenerator.SwipeableMemes(),
        (oldData) => {
          const contentQueue = oldData?.get('queue');
          swipedContent = contentQueue?.removeFirst() ?? null;
          if (swipedContent) {
            return new Map().set('queue', contentQueue);
          }
        }
      );

      if (!variables.isPromoItem && swipedContent) {
        return { swipedMeme: swipedContent };
      }

      return {};
    },
    onError: (error, variables, context) => {
      queryClient.setQueryData<SwipeableContent>(
        QueryKeyGenerator.SwipeableMemes(),
        (oldData) => {
          if (context?.swipedMeme) {
            const contentQueue = oldData?.get('queue');
            contentQueue?.addFirst(context.swipedMeme);
            return new Map().set('queue', contentQueue);
          }

          return oldData;
        }
      );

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
