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
      const insightTypes: ('ALL' | 'NOT_REACTED')[] = ['ALL', 'NOT_REACTED'];
      insightTypes.forEach((type) => {
        queryClient.setQueryData<MemeInsightQueryData>(
          QueryKeyGenerator.MemeInsightsData(type),
          (prev) => {
            if (!prev) return prev;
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
            return {
              ...prev,
              pages: prev.pages.map((page) => ({
                ...page,
                insights: {
                  all:
                    type === 'ALL'
                      ? updateStatus(page.insights.all)
                      : page.insights.all,
                  relatable: page.insights.relatable,
                  notReacted:
                    type === 'NOT_REACTED'
                      ? updateStatus(page.insights.notReacted)
                      : page.insights.notReacted,
                },
              })),
            };
          }
        );
      });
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
