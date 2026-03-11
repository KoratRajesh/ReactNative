import { useMutation, UseMutationOptions } from '@tanstack/react-query';
import { fetchLivenessResults } from '@api';
import {
  Logger,
  QueryKeyGenerator,
  retryCondition,
  retryDelayCondition,
} from '@utils';
import { useAuth } from '../auth';
import { useQueryClient } from '@providers';
import { UserProfile } from '@types';

type LocationApi = typeof fetchLivenessResults;
type ApiParams = Parameters<LocationApi>[0];
type ApiReturnType = ReturnType<LocationApi>;

type MutationArgs = Omit<ApiParams, 'authToken'>;

type Options = Omit<
  UseMutationOptions<Awaited<ApiReturnType>, unknown, MutationArgs>,
  'mutationFn'
>;
const useRekogResultsMutation = ({
  onSuccess,
  onError,
  ...options
}: Options) => {
  const authToken = useAuth((auth) => auth.token);
  const queryClient = useQueryClient();
  if (!authToken) {
    throw Error('not auth');
  }
  const mutation = useMutation({
    mutationFn: async ({ errorText, sessionId }) => {
      return await fetchLivenessResults({
        authToken,
        errorText,
        sessionId,
      });
    },
    onError(error, variables, context) {
      if (onError) {
        onError(error, variables, context);
      }
      Logger.error({ error: error as Error });
    },
    onSuccess(data, variables, context) {
      queryClient.setQueryData(
        QueryKeyGenerator.SelfUser(),
        (profile: UserProfile) => {
          return {
            ...profile,
            profileCompletionPercentage:
              data.profile_completion_percentage ??
              profile.profileCompletionPercentage,
            verificationState: data.profile_verification_state,
            poseChallengeLog: {
              poseChallengeState: data.pose_challenge_log.pose_challenge_state,
              url: data.pose_challenge_log.url,
            },
          };
        }
      );
      if (onSuccess) {
        onSuccess(data, variables, context);
      }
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

export default useRekogResultsMutation;
