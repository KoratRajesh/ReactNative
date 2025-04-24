import { Logger, QueryKeyGenerator } from '@utils';

import Constants from 'expo-constants';
import type { MemeSwipeableItem } from '@types';
import type { SwipeableContentQueryData } from './useSwipeableContent';
import { saveMemeStatus } from '@api';
import { useAuth } from '../auth';
import useFireAndForgetMutation from '../useFireAndForgetMutation';
import { useQueryClient } from '@providers';
import { MemeInsightQueryData } from '@hooks/meme-insights/usePaginatedMemeInsightsQuery';

const REQUEST_RETRY_COUNT: number =
  Constants.expoConfig?.extra?.requestRetryCount;

type SaveMemeStatusAPI = typeof saveMemeStatus;
type ApiParams = Parameters<SaveMemeStatusAPI>[0];
type ApiReturnType = ReturnType<SaveMemeStatusAPI>;

type MutationData = Awaited<ApiReturnType>;

type PromoMutationArg = { isPromoItem: true; memeId: number };
type MemeMutationArg = Omit<ApiParams, 'authToken' | 'abortSignal'> & {
  isPromoItem: false;
  memeId: number;
};
type MutationArg = MemeMutationArg | PromoMutationArg;

type SwipeableItem = SwipeableContentQueryData['list'][number];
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
      let swipedContent: SwipeableItem | null = null;
      queryClient.setQueryData<SwipeableContentQueryData>(
        QueryKeyGenerator.SwipeableMemes(),
        (oldData) => {
          if (oldData) {
            const contentList = oldData.list;
            if (contentList.length > 0) {
              swipedContent = contentList[0];
              return {
                ...oldData,
                list: contentList.slice(1),
              };
            }
          }
        }
      );

      if (onMutate) {
        onMutate(variables);
      }
      queryClient.setQueryData<MemeInsightQueryData>(
        QueryKeyGenerator.MemeInsightsData('ALL'),
        (data) => {
          if (!data) return data;
          return {
            ...data,
            pages: data.pages.map((page) => {
              if (!page.remainingSwipeCount || page.remainingSwipeCount <= 0)
                return page;
              return {
                ...page,
                remainingSwipeCount: page.remainingSwipeCount - 1,
              };
            }),
          };
        }
      );
      if (!variables.isPromoItem && swipedContent) {
        return { swipedMeme: swipedContent };
      }

      return {};
    },
    onError: (error, variables, context) => {
      // queryClient.setQueryData<SwipeableContentQueryData>(
      //   QueryKeyGenerator.SwipeableMemes(),
      //   (oldData) => {
      //     if (oldData && context?.swipedMeme) {
      //       const oldContentList = oldData.list;
      //       return {
      //         ...oldData,
      //         list: ([context.swipedMeme] as SwipeableItem[]).concat(
      //           oldContentList
      //         ),
      //       };
      //     }

      //     return oldData;
      //   }
      // );

      Logger.error({
        error: new Error(
          `Failed to save interacton status for meme ${variables.memeId}`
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

export default useSwipeContentMutation;
