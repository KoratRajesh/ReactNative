import {
  Logger,
  QueryKeyGenerator,
  retryCondition,
  retryDelayCondition,
} from '@utils';
import { UseMutationOptions, useMutation } from '@tanstack/react-query';

import { insightFeedback } from '@api';
import { useAuth } from '@hooks/auth';
import { useQueryClient } from '@providers';
import { MemeInsight } from '@api/v2/meme-insights/types';
import { MemeInsightQueryData } from './usePaginatedMemeInsightsQuery';
import { OracleCuratedForYouQueryData } from '../matchData/useOracleCuratedForYouQuery';

type InsightFeedbackApi = typeof insightFeedback;
type ApiParams = Parameters<InsightFeedbackApi>[0];
type ApiReturnType = ReturnType<InsightFeedbackApi>;

type MutationArgs = Omit<ApiParams, 'authToken'>;

type Options = Omit<
  UseMutationOptions<Awaited<ApiReturnType>, unknown, MutationArgs>,
  'mutationFn'
>;
const useInsightFeedbackMutation = ({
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
    mutationFn: async ({ feedbackText, insightId, interactionStatus }) => {
      return await insightFeedback({
        feedbackText,
        insightId,
        interactionStatus,
      });
    },
    onMutate: (data) => {
      const updateStatus = (list: MemeInsight[]) =>
        list.map((i) => {
          if (i.id === data.insightId) {
            return {
              ...i,
              status: data.interactionStatus,
            };
          }
          return i;
        });

      // Update all types of meme insights (ALL, RELATABLE, NOT_REACTED, with/without fromMatchmaker)
      queryClient.setQueriesData<MemeInsightQueryData>(
        { queryKey: ['memeInsights'] },
        (prev) => {
          if (!prev) return prev;
          return {
            ...prev,
            pages: prev.pages.map((page) => ({
              ...page,
              insights: {
                all: updateStatus(page.insights.all),
                relatable: updateStatus(page.insights.relatable),
                notReacted: updateStatus(page.insights.notReacted),
              },
            })),
          };
        }
      );

      // Update Oracle Curated For You insights
      queryClient.setQueryData<OracleCuratedForYouQueryData>(
        QueryKeyGenerator.OracleCuratedForYou(),
        (oldData) => {
          if (!oldData || !oldData.categories) return oldData;

          return {
            ...oldData,
            categories: oldData.categories.map((category) => ({
              ...category,
              matchmakerInsight:
                category.matchmakerInsight?.id === data.insightId
                  ? {
                      ...category.matchmakerInsight,
                      status: data.interactionStatus,
                    }
                  : category.matchmakerInsight,
            })),
          };
        }
      );
    },
    onSuccess: (data, variables, context) => {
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

export default useInsightFeedbackMutation;
