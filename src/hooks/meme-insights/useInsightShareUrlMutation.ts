import {
  Logger,
  QueryKeyGenerator,
  retryCondition,
  retryDelayCondition,
} from '@utils';
import { UseMutationOptions, useMutation } from '@tanstack/react-query';

import { MemeInsightQueryData } from './useFetchMemeInsightsQuery';
import { postInsightShareUrl } from '@api';
import { useAuth } from '@hooks/auth';
import { useQueryClient } from '@providers';
import { MemeInsight } from '@api/v2/meme-insights/types';

type PostInsightShareUrl = typeof postInsightShareUrl;
type ApiParams = Parameters<PostInsightShareUrl>[0];
type ApiReturnType = ReturnType<PostInsightShareUrl>;

type MutationArgs = Omit<ApiParams, 'authToken'>;

type Options = Omit<
  UseMutationOptions<Awaited<ApiReturnType>, unknown, MutationArgs>,
  'mutationFn'
>;
const useInsightShareUrlMutation = ({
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
    mutationFn: async ({ insightId, shareUrl }) => {
      return await postInsightShareUrl({
        insightId,
        shareUrl,
      });
    },

    onSuccess: (data, variables, context) => {
      queryClient.setQueryData<MemeInsightQueryData>(
        QueryKeyGenerator.MemeInsights(),
        (queryData) => {
          if (!queryData) return queryData;
          const updateInsight = (list: MemeInsight[]) =>
            list.map((a) => {
              if (a.id === variables.insightId) {
                return {
                  ...a,
                  shareUrl: variables.shareUrl,
                };
              }
              return a;
            });
          return {
            ...queryData,
            insights: {
              all: updateInsight(queryData.insights.all),
              relatable: updateInsight(queryData.insights.relatable),
              notReacted: updateInsight(queryData.insights.notReacted),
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

export default useInsightShareUrlMutation;
