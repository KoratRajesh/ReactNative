import {
  Logger,
  QueryKeyGenerator,
  retryCondition,
  retryDelayCondition,
} from '@utils';
import { UseMutationOptions, useMutation } from '@tanstack/react-query';

import { MemeInsightQueryData } from './useFetchMemeInsightsQuery';
import { insightFeedback } from '@api';
import { useAuth } from '@hooks/auth';
import { useQueryClient } from '@providers';
import { MemeInsight } from '@api/v2/meme-insights/types';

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
      queryClient.setQueryData<MemeInsightQueryData>(
        QueryKeyGenerator.MemeInsights(),
        (prev) => {
          if (!prev) return prev;
          const updateStatus = (list: MemeInsight[]) =>
            list.map((i) => {
              if (data.insightId === i.id) {
                return {
                  ...i,
                  status: data.interactionStatus,
                };
              }
              return i;
            });
          return {
            ...prev,
            insights: {
              all: updateStatus(prev.insights.all),
              relatable: updateStatus(prev.insights.relatable),
              notReacted: updateStatus(prev.insights.notReacted),
            },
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
