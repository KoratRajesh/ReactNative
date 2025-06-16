import {
  Logger,
  QueryKeyGenerator,
  retryCondition,
  retryDelayCondition,
} from '@utils';
import { UseMutationOptions, useMutation } from '@tanstack/react-query';
import { postInsightShareUrl } from '@api';
import { useAuth } from '@hooks/auth';
import { useQueryClient } from '@providers';
import { MemeInsight } from '@api/v2/meme-insights/types';
import { MemeInsightQueryData } from './usePaginatedMemeInsightsQuery';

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
      const insightTypes: ('RELATABLE' | 'ALL' | 'NOT_REACTED')[] = [
        'RELATABLE',
        'ALL',
        'NOT_REACTED',
      ];
      insightTypes.forEach((type) => {
        queryClient.setQueryData<MemeInsightQueryData>(
          QueryKeyGenerator.MemeInsightsData(type),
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
              pages: queryData.pages.map((page) => ({
                ...page,
                insights: {
                  all:
                    type === 'ALL'
                      ? updateInsight(page.insights.all)
                      : page.insights.all,
                  relatable:
                    type === 'RELATABLE'
                      ? updateInsight(page.insights.relatable)
                      : page.insights.relatable,
                  notReacted:
                    type === 'NOT_REACTED'
                      ? updateInsight(page.insights.notReacted)
                      : page.insights.relatable,
                },
              })),
            };
          }
        );
      });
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
