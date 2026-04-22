import {
  Logger,
  QueryKeyGenerator,
  retryCondition,
  retryDelayCondition,
} from '@utils';
import { UseMutationOptions, useMutation } from '@tanstack/react-query';
import { addtToProfileInsight } from '@api';
import { useAuth } from '@hooks/auth';
import { useQueryClient } from '@providers';
import { MyProfileMemeInsightsQueryData } from './useFetchMyProfileMemeInsightsQuery';

type InsightFeedbackApi = typeof addtToProfileInsight;
type ApiParams = Parameters<InsightFeedbackApi>[0];
type ApiReturnType = ReturnType<InsightFeedbackApi>;

type MutationArgs = Omit<ApiParams, 'authToken'>;

type Options = Omit<
  UseMutationOptions<Awaited<ApiReturnType>, unknown, MutationArgs>,
  'mutationFn'
>;
const useInsightAddtToProfileMutation = ({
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
    mutationFn: async ({ myInsights }) => {
      return await addtToProfileInsight({
        myInsights,
      });
    },
    onMutate: (data) => {
      queryClient.setQueryData<MyProfileMemeInsightsQueryData>(
        QueryKeyGenerator.MyProfileMemeInsights(),
        (prev) => {
          return {
            ...(prev || { insights: [] }),
            insights: data.myInsights,
          };
        }
      );
    },
    onSuccess: (data, variables, context) => {
      queryClient.invalidateQueries({
        queryKey: QueryKeyGenerator.MyProfileMemeInsights(),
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

export default useInsightAddtToProfileMutation;
